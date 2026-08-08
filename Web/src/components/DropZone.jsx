import { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { UploadCloud, FolderUp } from "lucide-react";

export default function DropZone({ onFiles, disabled, disabledReason }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      if (disabled) return;
      const dropped = Array.from(e.dataTransfer.files || []);
      if (dropped.length) onFiles(dropped);
    },
    [onFiles, disabled]
  );

  const handlePick = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length) onFiles(picked);
    e.target.value = "";
  };

  return (
    <motion.div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragging(false);
      }}
      onDrop={handleDrop}
      animate={{ opacity: disabled ? 0.65 : 1 }}
      className={[
        "relative grid place-items-center rounded-3xl border-2 border-dashed px-6 py-14 text-center transition-all duration-200",
        dragging
          ? "border-snap-500 bg-snap-500/5 dark:bg-snap-500/10 shadow-snap-glow"
          : "border-zinc-300 bg-white/50 dark:border-zinc-800 dark:bg-zinc-900/40 hover:border-snap-500/50 dark:hover:border-snap-500/50 hover:bg-zinc-50 dark:hover:bg-zinc-900/60",
      ].join(" ")}
    >
      <input ref={inputRef} type="file" multiple className="hidden" onChange={handlePick} />

      <motion.span
        initial={false}
        animate={{ y: dragging ? -4 : 0, scale: dragging ? 1.05 : 1 }}
        className={[
          "grid h-16 w-16 place-items-center rounded-2xl border transition-colors",
          dragging
            ? "border-snap-500 bg-snap-500/10 text-snap-500"
            : "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400",
        ].join(" ")}
      >
        <UploadCloud size={28} strokeWidth={1.75} />
      </motion.span>

      <p className="mt-5 text-base font-semibold text-zinc-800 dark:text-zinc-250 text-zinc-200">
        {dragging ? "Drop to send" : "Drag files here to transfer"}
      </p>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        {disabled ? disabledReason || "Connect a peer first" : "Peer-to-peer. Bytes never touch a server."}
      </p>

      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-flame bg-gradient-flame-hover px-5 py-2.5 text-sm font-bold text-white shadow-snap-glow-sm transition-all active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
      >
        <FolderUp size={16} strokeWidth={2.25} />
        Browse files
      </button>
    </motion.div>
  );
}
