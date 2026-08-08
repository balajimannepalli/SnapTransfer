import { motion } from "framer-motion";
import { Zap, Users, Share2, Sun, Moon } from "lucide-react";

const WS_DOT = {
  open: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]",
  connecting: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]",
  closed: "bg-zinc-400 dark:bg-zinc-600",
};

const RTC_LABEL = {
  idle: "No peer linked",
  connecting: "Linking",
  connected: "Peer linked",
  failed: "Link failed",
};

export default function Navbar({ roomId, wsStatus, peerCount, rtcStatus, onShare, theme, toggleTheme }) {
  const ringColor =
    rtcStatus === "connected"
      ? "bg-emerald-400"
      : rtcStatus === "connecting"
        ? "bg-snap-500"
        : "bg-zinc-300 dark:bg-zinc-700";

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/80 dark:border-zinc-800/80 dark:bg-zinc-950/80 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-flame text-white shadow-snap-glow">
            <Zap size={18} strokeWidth={2.25} fill="currentColor" />
          </span>
          <div className="leading-none">
            <span className="text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Snap<span className="text-snap-500">Transfer</span>
            </span>
            {roomId && (
              <span className="mt-1 block font-mono text-[10px] tracking-wider text-zinc-400 dark:text-zinc-500">
                room {roomId}
              </span>
            )}
          </div>
        </div>

        {/* Right: connection state + theme + share */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Avatar group with live status rings. */}
          {roomId && (
            <div className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 dark:border-zinc-850 dark:border-zinc-800 dark:bg-zinc-900/60 py-1.5 pl-1.5 pr-3 sm:flex">
              <div className="flex -space-x-1.5">
                <Avatar custom="bg-snap-500" />
                <Avatar pulse={rtcStatus === "connecting"} custom={ringColor} />
              </div>
              <span className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                <Users size={12} strokeWidth={2} className="text-zinc-400 dark:text-zinc-500" />
                <span className="font-semibold text-zinc-855 text-zinc-900 dark:text-zinc-100">{peerCount}</span>
                <span className="text-zinc-500">{peerCount === 1 ? "peer" : "peers"}</span>
              </span>
            </div>
          )}

          {/* WS status pill. */}
          {roomId && (
            <div className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/60 px-3 py-2">
              <span className={`relative inline-block h-2 w-2 rounded-full ${WS_DOT[wsStatus]}`}>
                {wsStatus === "open" && (
                  <span className="absolute inset-0 rounded-full bg-emerald-400 animate-pulse-ring" />
                )}
              </span>
              <span className="hidden text-xs font-semibold text-zinc-500 dark:text-zinc-400 sm:inline">{RTC_LABEL[rtcStatus]}</span>
            </div>
          )}

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-9 w-9 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Share room button */}
          {roomId && (
            <motion.button
              type="button"
              onClick={onShare}
              whileHover={{ y: -1 }}
              whileTap={{ y: 0, scale: 0.98 }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-flame bg-gradient-flame-hover px-4 py-2 text-xs font-bold text-white shadow-snap-glow-sm transition-all"
            >
              <Share2 size={13} strokeWidth={2} />
              <span className="hidden xs:inline">Share Room</span>
              <span className="xs:hidden">Share</span>
            </motion.button>
          )}
        </div>
      </div>
    </header>
  );
}

function Avatar({ pulse = false, custom }) {
  return (
    <span className="relative grid h-7 w-7 place-items-center rounded-full border border-zinc-200 dark:border-zinc-950 bg-zinc-100 dark:bg-zinc-800 ring-2 ring-transparent">
      <span className={`absolute inset-0 rounded-full ${custom || ""} opacity-30 dark:opacity-40`} />
      {pulse && (
        <span className="absolute inset-0 rounded-full bg-snap-500/40 animate-pulse-ring" />
      )}
      <Users size={12} strokeWidth={2} className="relative text-zinc-500 dark:text-zinc-300" />
    </span>
  );
}
