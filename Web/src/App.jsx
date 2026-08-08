import { useMemo, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Share2, Inbox, AlertTriangle } from "lucide-react";
import { useWebRTC, shortId } from "./hooks/useWebRTC.js";
import Navbar from "./components/Navbar.jsx";
import DropZone from "./components/DropZone.jsx";
import FileCard from "./components/FileCard.jsx";
import ShareModal from "./components/ShareModal.jsx";
import LandingPage from "./components/LandingPage.jsx";

export default function App() {
  // Theme state: default to dark, persist in localStorage
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "dark";
  });

  // Active room ID state: sync with URL hash
  const [activeRoomId, setActiveRoomId] = useState(() => {
    return window.location.hash.replace(/^#/, "") || null;
  });

  const [shareOpen, setShareOpen] = useState(false);

  // Sync theme changes with HTML document class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Sync hash changes to activeRoomId state
  useEffect(() => {
    const handleHashChange = () => {
      const h = window.location.hash.replace(/^#/, "");
      setActiveRoomId(h || null);
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // WebRTC communication hook
  const { roomId, shareUrl, wsStatus, peerCount, rtcStatus, files, sendFile } = useWebRTC(activeRoomId);

  const rtcReady = rtcStatus === "connected";
  const dropDisabled = !rtcReady;
  const dropReason =
    rtcStatus === "idle" ? "Waiting for a peer to join" : rtcStatus === "connecting" ? "Linking to peer" : undefined;

  const showError = activeRoomId && (rtcStatus === "failed" || wsStatus === "closed");

  const onFiles = (list) => {
    list.forEach((f) => sendFile(f));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleCreateRoom = () => {
    const newId = shortId();
    window.location.hash = newId;
  };



  return (
    <div className="relative min-h-[100dvh] transition-colors duration-300">
      {/* Grain overlay */}
      <div className="grain-overlay pointer-events-none fixed inset-0 z-[60] opacity-[0.025] dark:opacity-[0.035] mix-blend-soft-light" />

      <Navbar
        roomId={activeRoomId}
        wsStatus={wsStatus}
        peerCount={peerCount}
        rtcStatus={rtcStatus}
        theme={theme}
        toggleTheme={toggleTheme}
        onShare={() => setShareOpen(true)}
      />

      <main>
        <AnimatePresence mode="wait">
          {!activeRoomId ? (
            /* Home / Landing Page — manages its own layout */
            <LandingPage
              onCreateRoom={handleCreateRoom}
              onJoinRoom={(code) => {
                window.location.hash = code;
              }}
            />
          ) : (
            /* Room / Transfers Page */
            <motion.div
              key="room"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8"
            >
              {showError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 flex items-center gap-2.5 overflow-hidden rounded-2xl border border-rose-200 bg-rose-50 dark:border-rose-500/40 dark:bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-800 dark:text-rose-200"
                >
                  <AlertTriangle size={16} strokeWidth={2.25} className="shrink-0 text-rose-500 dark:text-rose-400" />
                  {rtcStatus === "failed"
                    ? "Peer link failed. Reload to retry the handshake."
                    : "Signaling socket closed. Reload to reconnect."}
                </motion.div>
              )}

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                {/* Left: drop zone + share action + status */}
                <section className="flex flex-col gap-5">
                  <DropZone onFiles={onFiles} disabled={dropDisabled} disabledReason={dropReason} />

                  <button
                    type="button"
                    onClick={() => setShareOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-flame bg-gradient-flame-hover px-5 py-3.5 text-sm font-bold text-white shadow-snap-glow transition-all active:translate-y-px"
                  >
                    <Share2 size={16} strokeWidth={2.25} />
                    Share Room Hub
                  </button>

                  {/* Status Panel */}
                  <div className="rounded-2xl border border-zinc-200 bg-white/70 dark:border-zinc-800/80 dark:bg-zinc-900/40 p-5 shadow-premium-sm dark:shadow-none backdrop-blur-md">
                    <p className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Connection Status</p>
                    <dl className="mt-3.5 grid grid-cols-3 gap-4 font-mono text-xs">
                      <Stat label="Signal" value={wsStatus} tone={wsStatus === "open" ? "ok" : "warn"} />
                      <Stat label="Peers" value={String(peerCount)} />
                      <Stat label="Link" value={rtcStatus} tone={rtcStatus === "connected" ? "ok" : rtcStatus === "failed" ? "bad" : "warn"} />
                    </dl>
                  </div>
                </section>

                {/* Right: transfers list */}
                <section className="flex flex-col">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-base font-bold text-zinc-800 dark:text-zinc-200">Transfers</h2>
                    <span className="font-mono text-xs font-semibold text-zinc-400 dark:text-zinc-500">{files.length} total</span>
                  </div>

                  {files.length === 0 ? (
                    <div className="grid flex-1 place-items-center rounded-3xl border border-dashed border-zinc-200 bg-white/30 dark:border-zinc-800 dark:bg-zinc-900/30 px-6 py-16 text-center shadow-premium-sm dark:shadow-none">
                      <div className="grid h-12 w-12 place-items-center rounded-2xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 text-zinc-400">
                        <Inbox size={22} strokeWidth={1.75} />
                      </div>
                      <p className="mt-4 text-base font-bold text-zinc-800 dark:text-zinc-200">No transfers yet</p>
                      <p className="mt-1 max-w-xs text-xs text-zinc-500 dark:text-zinc-400">
                        Pick a file on the left once a peer is linked. Received files download automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <AnimatePresence initial={false}>
                        {files.map((f) => (
                          <FileCard key={f.id} file={f} />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </section>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <ShareModal open={shareOpen} url={shareUrl} roomId={roomId} onClose={() => setShareOpen(false)} />
    </div>
  );
}

function Stat({ label, value, tone }) {
  const toneClass =
    tone === "ok"
      ? "text-emerald-600 dark:text-emerald-400"
      : tone === "warn"
        ? "text-amber-600 dark:text-amber-400"
        : tone === "bad"
          ? "text-rose-600 dark:text-rose-450"
          : "text-zinc-800 dark:text-zinc-200";

  return (
    <div>
      <dt className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">{label}</dt>
      <dd className={`mt-1 font-semibold capitalize ${toneClass}`}>{value}</dd>
    </div>
  );
}
