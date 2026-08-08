# SnapTransfer Web

Dark, peer-to-peer file transfer UI for the [SnapTransfer signaling server](../Server/README.md).
Files stream directly browser-to-browser over a WebRTC `RTCDataChannel`; the
server only routes SDP/ICE and reports the peer count.

## Requirements

- Node.js 20.19+ (Vite 7)

## Run

```bash
npm install
npm run dev       # http://localhost:5173
```

The signaling server must be running at `ws://localhost:8080` (the `Server`
module, default Spring port). Override with `VITE_SIGNAL_URL` if it lives
elsewhere:

```bash
VITE_SIGNAL_URL=wss://signaling.example.com npm run dev
```

## Build

```bash
npm run build      # outputs to dist/
npm run preview    # serve the production build locally
```

## How a transfer works

1. Open the app. A room id is generated and written to the URL hash (`#room-xyz`).
2. Click **Share room** and send the link or QR to another device — or enter a
   room code on the landing page to join.
3. When a second peer joins, both clients exchange a `hello` (timestamp + random
   id). The lower timestamp becomes the offerer and creates the `RTCDataChannel`.
4. Offer/answer/ICE candidates relay through the server's `{type, payload}`
   envelope. Bytes never touch the server.
5. Files are sliced into 64 KB chunks; the sender throttles on `bufferedAmount`
   (pauses above 2 MB, resumes below 1 MB) and the receiver reassembles and
   auto-downloads on completion.

## Scope

Two peers per room. The signaling server broadcasts only a peer count (no peer
identity), so full-mesh (3+) is intentionally not supported here.

## Stack

React 18 + Vite, Tailwind CSS v3, `lucide-react`, `qrcode.react`,
`framer-motion`. Dark/light theme, persisted in `localStorage`.
