import { useEffect, useMemo, useRef, useState } from "react";

// SnapTransfer signaling + transfer hook.
//
// Scope: 2 peers per room. The server (Server/src/main/java/.../SignalingHandler)
// relays {type,payload} verbatim and only broadcasts a peer COUNT, never a peer
// identity. So role negotiation (who creates the offer) is settled client-side
// by exchanging a "hello" with a timestamp + random id: lowest ts offers.
//
// Full mesh (3+ peers) is intentionally out of scope.
//
// Wire envelope reuses the server's {type,payload}: offer | answer | candidate.
// "hello" rides the same envelope; the server relays it blindly.

const SIGNAL_BASE =
  import.meta.env.VITE_SIGNAL_URL || "ws://localhost:8080";

const ICE_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];

const CHUNK_SIZE = 64 * 1024; // 64 KB binary chunks, per protocol
const LOW_WATER = 1024 * 1024; // resume sending below this bufferedAmount (1 MB)
const HIGH_WATER = 2 * 1024 * 1024; // pause sending above this bufferedAmount (2 MB)

export function shortId() {
  return Math.random().toString(36).slice(2, 10);
}

function triggerDownload(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function useWebRTC(activeRoomId) {
  const roomId = activeRoomId;

  const shareUrl = useMemo(() => {
    if (!roomId) return "";
    const { origin, pathname } = window.location;
    return `${origin}${pathname}#${roomId}`;
  }, [roomId]);

  const myId = useMemo(() => shortId(), []);

  const [wsStatus, setWsStatus] = useState(() => activeRoomId ? "connecting" : "disconnected");
  const [peerCount, setPeerCount] = useState(0);
  const [rtcStatus, setRtcStatus] = useState("idle"); // idle | connecting | connected | failed
  const [files, setFiles] = useState([]); // [{id,name,size,mime,direction,progress,speedMBps,status}]

  // Mutable connection state. No re-renders for these.
  const wsRef = useRef(null);
  const pcRef = useRef(null);
  const channelRef = useRef(null);
  const myHelloRef = useRef(null);
  const remoteHelloRef = useRef(null);
  const negStartedRef = useRef(false);
  const sendQueueRef = useRef([]);
  const sendingRef = useRef(false);
  const incomingRef = useRef(null); // {meta, chunks, received, lastTs, lastBytes, speedMBps, progress, status}
  const metricsRef = useRef(new Map()); // id -> live metrics for the 200ms flush

  const sendRaw = (obj) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(obj));
  };

  // --- Live-metrics flush: 5fps progress/speed, avoids per-chunk re-renders. ---
  useEffect(() => {
    const t = setInterval(() => {
      if (metricsRef.current.size === 0) return;
      setFiles((prev) =>
        prev.map((f) => {
          const m = metricsRef.current.get(f.id);
          return m
            ? { ...f, progress: m.progress, speedMBps: m.speedMBps, status: m.status }
            : f;
        })
      );
    }, 200);
    return () => clearInterval(t);
  }, []);

  // URL hash sync is handled in App.jsx now to allow landing page support.

  const teardown = (status = "idle") => {
    if (channelRef.current) {
      try {
        channelRef.current.close();
      } catch {
        /* already closed */
      }
      channelRef.current = null;
    }
    if (pcRef.current) {
      try {
        pcRef.current.close();
      } catch {
        /* already closed */
      }
      pcRef.current = null;
    }
    negStartedRef.current = false;
    remoteHelloRef.current = null;
    incomingRef.current = null;
    sendQueueRef.current = [];
    sendingRef.current = false;
    metricsRef.current.clear();
    // Mark anything still in-flight as errored so it doesn't hang on "transferring".
    setFiles((prev) =>
      prev.map((f) => (f.status === "transferring" || f.status === "pending" ? { ...f, status: "failed", speedMBps: 0 } : f))
    );
    setRtcStatus(status);
  };

  const waitForBuffer = (ch) => {
    if (ch.readyState !== "open") {
      return Promise.reject(new Error("Data channel is not open"));
    }
    if (ch.bufferedAmount < HIGH_WATER) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const cleanup = () => {
        ch.removeEventListener("bufferedamountlow", lowHandler);
        ch.removeEventListener("close", closeHandler);
        ch.removeEventListener("error", errorHandler);
      };
      const lowHandler = () => {
        cleanup();
        resolve();
      };
      const closeHandler = () => {
        cleanup();
        reject(new Error("Data channel closed while waiting for buffer"));
      };
      const errorHandler = (err) => {
        cleanup();
        reject(err || new Error("Data channel error while waiting for buffer"));
      };
      ch.addEventListener("bufferedamountlow", lowHandler);
      ch.addEventListener("close", closeHandler);
      ch.addEventListener("error", errorHandler);
    });
  };

  // --- Sending: one file at a time (queue), so receiver can demux chunks
  // without an id in every binary frame. ---
  const transmit = async (id, file) => {
    const ch = channelRef.current;
    if (!ch || ch.readyState !== "open") {
      throw new Error("Data channel is not open");
    }

    ch.send(JSON.stringify({ kind: "file-meta", id, name: file.name, size: file.size, mime: file.type }));
    const rec = { received: 0, lastTs: performance.now(), lastBytes: 0, speedMBps: 0, progress: 0, status: "transferring" };
    metricsRef.current.set(id, rec);
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: "transferring" } : f)));

    const total = file.size;
    let offset = 0;
    try {
      while (offset < total) {
        if (ch.readyState !== "open") {
          throw new Error("Data channel closed during transfer");
        }
        const buf = await file.slice(offset, offset + CHUNK_SIZE).arrayBuffer();
        await waitForBuffer(ch);
        ch.send(buf);
        offset += buf.byteLength;
        rec.received = offset;
        const now = performance.now();
        const dt = (now - rec.lastTs) / 1000;
        if (dt >= 0.25) {
          rec.speedMBps = (offset - rec.lastBytes) / dt / (1024 * 1024);
          rec.lastTs = now;
          rec.lastBytes = offset;
        }
        rec.progress = total > 0 ? offset / total : 1;
      }

      ch.send(JSON.stringify({ kind: "file-end", id }));
      rec.progress = 1;
      rec.status = "done";
      rec.speedMBps = 0;
      metricsRef.current.delete(id);
      setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, progress: 1, status: "done", speedMBps: 0 } : f)));
    } catch (err) {
      metricsRef.current.delete(id);
      setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: "failed", speedMBps: 0 } : f)));
      throw err;
    }
  };

  const pumpQueue = async () => {
    if (sendingRef.current) return;
    const next = sendQueueRef.current.shift();
    if (!next) return;
    sendingRef.current = true;
    try {
      await transmit(next.id, next.file);
    } catch (err) {
      console.error("Transmission failed:", err);
    } finally {
      sendingRef.current = false;
      if (sendQueueRef.current.length) pumpQueue();
    }
  };

  const sendFile = (file) => {
    if (!channelRef.current || channelRef.current.readyState !== "open") return false;
    const id = shortId();
    setFiles((prev) => [
      ...prev,
      { id, name: file.name, size: file.size, mime: file.type, direction: "out", progress: 0, speedMBps: 0, status: "pending" },
    ]);
    sendQueueRef.current.push({ id, file });
    pumpQueue();
    return true;
  };

  // --- Receiving: meta -> chunks -> end, demuxed by message type. ---
  const onChannelMessage = (ev) => {
    if (typeof ev.data === "string") {
      let ctrl;
      try {
        ctrl = JSON.parse(ev.data);
      } catch {
        return;
      }
      if (ctrl.kind === "file-meta") {
        const rec = {
          meta: ctrl,
          chunks: [],
          received: 0,
          lastTs: performance.now(),
          lastBytes: 0,
          speedMBps: 0,
          progress: 0,
          status: "transferring",
        };
        incomingRef.current = rec;
        metricsRef.current.set(ctrl.id, rec);
        setFiles((prev) => [
          ...prev,
          { id: ctrl.id, name: ctrl.name, size: ctrl.size, mime: ctrl.mime, direction: "in", progress: 0, speedMBps: 0, status: "transferring" },
        ]);
      } else if (ctrl.kind === "file-end") {
        const rec = incomingRef.current;
        if (!rec) return;
        const blob = new Blob(rec.chunks, { type: rec.meta.mime || "application/octet-stream" });
        triggerDownload(blob, rec.meta.name);
        rec.progress = 1;
        rec.status = "done";
        rec.speedMBps = 0;
        incomingRef.current = null;
        setFiles((prev) => prev.map((f) => (f.id === rec.meta.id ? { ...f, progress: 1, status: "done", speedMBps: 0 } : f)));
      }
      return;
    }
    // ArrayBuffer chunk for the current incoming file.
    const rec = incomingRef.current;
    if (!rec) return;
    rec.chunks.push(ev.data);
    rec.received += ev.data.byteLength;
    const now = performance.now();
    const dt = (now - rec.lastTs) / 1000;
    if (dt >= 0.25) {
      rec.speedMBps = (rec.received - rec.lastBytes) / dt / (1024 * 1024);
      rec.lastTs = now;
      rec.lastBytes = rec.received;
    }
    rec.progress = rec.meta.size > 0 ? rec.received / rec.meta.size : 1;
  };

  const attachChannel = (ch) => {
    channelRef.current = ch;
    ch.binaryType = "arraybuffer";
    ch.bufferedAmountLowThreshold = LOW_WATER;
    ch.onopen = () => setRtcStatus("connected");
    ch.onclose = () => teardown();
    ch.onerror = (err) => {
      console.error("Data channel error:", err);
      teardown();
    };
    ch.onmessage = onChannelMessage;
  };

  const attachIce = (pc) => {
    pc.onicecandidate = (e) => {
      if (e.candidate) sendRaw({ type: "candidate", payload: e.candidate.toJSON() });
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "failed") {
        teardown("failed");
      }
    };
  };

  const determineRoles = () => {
    if (negStartedRef.current) return;
    const me = myHelloRef.current;
    const them = remoteHelloRef.current;
    if (!me || !them) return;
    const iAmOfferer = me.ts < them.ts || (me.ts === them.ts && me.id < them.id);
    negStartedRef.current = true;
    setRtcStatus("connecting");
    if (!iAmOfferer) return; // answerer waits for the offer + ondatachannel
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pcRef.current = pc;
    attachChannel(pc.createDataChannel("file", { ordered: true }));
    attachIce(pc);
    pc.createOffer()
      .then((o) => pc.setLocalDescription(o))
      .then(() => sendRaw({ type: "offer", payload: pc.localDescription }))
      .catch(() => setRtcStatus("failed"));
  };

  const onOffer = (sdp) => {
    let pc = pcRef.current;
    if (!pc) {
      pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      pcRef.current = pc;
      pc.ondatachannel = (e) => attachChannel(e.channel);
      attachIce(pc);
      setRtcStatus("connecting");
    }
    pc.setRemoteDescription(sdp)
      .then(() => pc.createAnswer())
      .then((a) => pc.setLocalDescription(a))
      .then(() => sendRaw({ type: "answer", payload: pc.localDescription }))
      .catch(() => setRtcStatus("failed"));
  };

  const onAnswer = (sdp) => {
    pcRef.current?.setRemoteDescription(sdp).catch(() => setRtcStatus("failed"));
  };

  const onCandidate = (c) => {
    pcRef.current?.addIceCandidate(c).catch(() => {
      /* late/stale candidate */
    });
  };

  // --- Connection lifecycle. ---
  useEffect(() => {
    if (!roomId) {
      setWsStatus("disconnected");
      setPeerCount(0);
      setRtcStatus("idle");
      return;
    }

    setWsStatus("connecting");
    const ws = new WebSocket(`${SIGNAL_BASE}/signal/${roomId}`);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsStatus("open");
      myHelloRef.current = { ts: Date.now(), id: myId };
      sendRaw({ type: "hello", payload: myHelloRef.current });
    };

    ws.onmessage = (ev) => {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }
      switch (msg.type) {
        case "peer-count": {
          const n = Number(msg.payload) || 0;
          setPeerCount(n);
          // (Re)introduce ourselves on population change so a newcomer learns our ts.
          if (n >= 2 && myHelloRef.current) sendRaw({ type: "hello", payload: myHelloRef.current });
          if (n < 2) teardown();
          break;
        }
        case "hello":
          if (negStartedRef.current) break;
          remoteHelloRef.current = msg.payload;
          if (myHelloRef.current) sendRaw({ type: "hello", payload: myHelloRef.current });
          determineRoles();
          break;
        case "offer":
          onOffer(msg.payload);
          break;
        case "answer":
          onAnswer(msg.payload);
          break;
        case "candidate":
          onCandidate(msg.payload);
          break;
        default:
          break;
      }
    };

    ws.onclose = () => setWsStatus("closed");
    ws.onerror = () => setWsStatus("closed");

    return () => {
      ws.close();
      teardown();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, myId]);

  return { roomId, shareUrl, wsStatus, peerCount, rtcStatus, files, sendFile };
}

export default useWebRTC;
