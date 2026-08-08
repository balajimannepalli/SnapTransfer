import { motion } from "framer-motion";
import {
  FileText,
  Image as ImageIcon,
  Film,
  Music,
  FileArchive,
  Code2,
  File as FileIcon,
  CheckCircle2,
  Download,
  AlertCircle,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { formatBytes, formatSpeed, fileKind } from "../lib/format.js";

const KIND_ICON = {
  pdf: FileText,
  image: ImageIcon,
  video: Film,
  audio: Music,
  archive: FileArchive,
  code: Code2,
  file: FileIcon,
};

const KIND_TINT = {
  pdf: "text-rose-500 dark:text-rose-400",
  image: "text-emerald-500 dark:text-emerald-400",
  video: "text-violet-500 dark:text-violet-400",
  audio: "text-amber-500 dark:text-amber-400",
  archive: "text-snap-500",
  code: "text-sky-500 dark:text-sky-400",
  file: "text-zinc-500 dark:text-zinc-400",
};

export default function FileCard({ file }) {
  const Icon = KIND_ICON[fileKind(file.mime, file.name)];
  const tint = KIND_TINT[fileKind(file.mime, file.name)];
  const pct = Math.round(file.progress * 100);
  const isDone = file.status === "done";
  const isFailed = file.status === "failed";
  const DirectionIcon = file.direction === "out" ? ArrowUp : ArrowDown;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-zinc-200/80 bg-white/70 dark:border-zinc-800/80 dark:bg-zinc-900/60 p-4 shadow-premium-sm dark:shadow-none backdrop-blur-md transition-all duration-200 hover:border-zinc-300 dark:hover:border-zinc-700"
    >
      <div className="flex items-start gap-3">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-850 dark:border-zinc-800 dark:bg-zinc-950/60 ${tint}`}>
          <Icon size={18} strokeWidth={1.75} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold text-zinc-800 dark:text-zinc-100" title={file.name}>
              {file.name}
            </p>
            <span className={`shrink-0 ${file.direction === "out" ? "text-zinc-400 dark:text-zinc-500" : "text-snap-500"}`}>
              <DirectionIcon size={12} strokeWidth={2} />
            </span>
          </div>
          <p className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
            {formatBytes(file.size)}
            {!isDone && file.speedMBps > 0 ? <span className="ml-2 text-zinc-450 text-zinc-700 dark:text-zinc-300">{formatSpeed(file.speedMBps)}</span> : null}
          </p>
        </div>

        {isDone ? (
          <span className={`grid h-6 w-6 shrink-0 place-items-center self-center ${file.direction === "in" ? "text-snap-500" : "text-emerald-500 dark:text-emerald-400"}`}>
            {file.direction === "in" ? <Download size={16} strokeWidth={2.25} /> : <CheckCircle2 size={16} strokeWidth={2.25} />}
          </span>
        ) : isFailed ? (
          <span className="grid h-6 w-6 shrink-0 place-items-center self-center text-rose-500 dark:text-rose-400">
            <AlertCircle size={16} strokeWidth={2.25} />
          </span>
        ) : (
          <span className="shrink-0 self-center font-mono text-xs font-semibold text-zinc-650 text-zinc-600 dark:text-zinc-305 dark:text-zinc-300">{pct}%</span>
        )}
      </div>

      {/* Progress track. Glow only while actively transferring (motivated motion). */}
      <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
        <motion.div
          className={`h-full rounded-full ${
            isDone
              ? file.direction === "in"
                ? "bg-snap-500"
                : "bg-emerald-500 dark:bg-emerald-400"
              : isFailed
                ? "bg-rose-500"
                : "bg-snap-500 shadow-[0_0_10px_rgba(255,109,46,0.6)]"
          }`}
          initial={false}
          animate={{ width: `${isFailed ? 100 : pct}%` }}
          transition={{ ease: "linear", duration: 0.2 }}
        />
      </div>
    </motion.div>
  );
}
