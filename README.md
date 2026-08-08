# SnapTransfer

Snap files straight between two browsers over WebRTC — no upload, no server-side
storage, no backend-imposed size limits. A tiny Spring Boot signaling server only
introduces peers and relays the SDP/ICE handshake; the file bytes themselves
stream peer-to-peer over an encrypted `RTCDataChannel`.

## Repo layout

| Path      | What it is                                                  |
| --------- | ----------------------------------------------------------- |
| `Server/` | Spring Boot WebSocket signaling server (Java 17, Maven)     |
| `Web/`    | React + Vite client (dark UI, share links + QR, drag-and-drop) |

Each module has its own README: [`Server/README.md`](Server/README.md) and
[`Web/README.md`](Web/README.md).

## Quick start

Requirements: Java 17+ with Maven, Node.js 20.19+ (Vite 7).

Terminal 1 — signaling server on `http://localhost:8080`:

```bash
cd Server
mvn spring-boot:run
```

Terminal 2 — web client on `http://localhost:5173`:

```bash
cd Web
npm install
npm run dev
```

Open http://localhost:5173, create a room, and share the link or QR code. The
client connects to `ws://localhost:8080` by default; point it at another server
with `VITE_SIGNAL_URL`.

## How a transfer works

1. Opening the app generates a room id, stored in the URL hash (`#room-xyz`).
2. A second peer joins via the shared link or a room code.
3. Both peers exchange a `hello` (timestamp + random id); the lower timestamp
   becomes the offerer and creates the `RTCDataChannel`.
4. Offers, answers, and ICE candidates relay through the server as
   `{"type", "payload"}` messages. File bytes never touch the server.
5. Files are sliced into 64 KB chunks; the sender throttles on `bufferedAmount`
   and the receiver reassembles and auto-downloads.

## Scope & limitations

- **Two peers per room.** The server broadcasts only a *count* of peers, never
  an identity, so full-mesh rooms (3+) are intentionally unsupported.
- **In-memory rooms.** The server keeps rooms in a `ConcurrentHashMap`; scaling
  to multiple instances requires swapping in Redis Pub/Sub (flagged in the code).
- **STUN only.** The client uses Google's public STUN server for NAT traversal;
  no TURN server is configured, so a few restrictive networks may fail to link.

## Stack

- **Server:** Spring Boot 3.5 (WebSocket), Java 17, Maven.
- **Web:** React 18 + Vite 7, Tailwind CSS v3, `lucide-react`, `qrcode.react`,
  `framer-motion`.
