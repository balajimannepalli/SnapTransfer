import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check, QrCode, Link as LinkIcon, Hash } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

export default function ShareModal({ open, url, roomId, onClose }) {
  const [copiedType, setCopiedType] = useState(null);

  // Fallback link if `url` prop isn't fully generated yet
  const shareUrl = url || `${window.location.origin}#${roomId || ""}`;

  const handleCopy = (text, type) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Dark Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-zinc-200 bg-white/95 p-6 shadow-2xl backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/95 sm:p-7"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4">
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                  <QrCode size={18} strokeWidth={2} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                    Share Room Hub
                  </h3>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Invite peers to connect and send files
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-xl text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* QR Code Card */}
            <div className="my-4 flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-5 dark:border-zinc-800/80 dark:bg-zinc-950/50">
              <div className="rounded-xl bg-white p-3 shadow-md dark:bg-white">
                <QRCodeSVG
                  value={shareUrl}
                  size={140}
                  level="H"
                  includeMargin={false}
                />
              </div>
              <p className="mt-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Scan with phone camera to join
              </p>
            </div>

            {/* Room ID Copy Field */}
            <div className="mb-3.5 flex flex-col gap-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                <Hash size={13} />
                Room ID
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={roomId || "Generating..."}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-100/70 px-3.5 py-2.5 font-mono text-xs font-semibold text-zinc-800 outline-none dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-200"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(roomId, "id")}
                  disabled={!roomId}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-zinc-800 active:scale-95 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 disabled:opacity-50"
                >
                  {copiedType === "id" ? (
                    <>
                      <Check size={14} className="text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Room Link Copy Field */}
            <div className="flex flex-col gap-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                <LinkIcon size={13} />
                Share Link
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="w-full truncate rounded-xl border border-zinc-200 bg-zinc-100/70 px-3.5 py-2.5 font-mono text-xs font-semibold text-zinc-800 outline-none dark:border-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-200"
                />
                <button
                  type="button"
                  onClick={() => handleCopy(shareUrl, "link")}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-flame px-4 py-2.5 text-xs font-bold text-white shadow-snap-glow transition-all active:scale-95"
                >
                  {copiedType === "link" ? (
                    <>
                      <Check size={14} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}