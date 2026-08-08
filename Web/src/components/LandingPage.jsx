import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Plus, Zap, Shield, Globe, ArrowRight, ChevronDown } from "lucide-react";

// ─── Animation variants ──────────────────────────────────────────────────────

const heroStagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.18, delayChildren: 0.12 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

const scrollReveal = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function LandingPage({ onCreateRoom, onJoinRoom }) {
  const [roomCode, setRoomCode] = useState("");

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (roomCode.trim()) onJoinRoom(roomCode.trim());
  };

  const scrollToCards = () => {
    document.getElementById("sharing-section")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative">
      {/* ── Subtle flame glow behind hero ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[700px] w-full max-w-[1000px] -translate-x-1/2"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,109,46,0.07) 0%, transparent 70%)",
        }}
      />

      {/* ================================================================== */}
      {/*  HERO — occupies the entire first viewport minus the 64px navbar   */}
      {/* ================================================================== */}
      <motion.section
        variants={heroStagger}
        initial="hidden"
        animate="show"
        className="relative flex min-h-[calc(100dvh-64px)] flex-col items-center justify-center px-6 text-center"
      >
        {/* Headline */}
        <motion.h1
          variants={fadeUp}
          className="max-w-3xl text-5xl font-extrabold leading-[1.08] tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-6xl lg:text-[72px]"
        >
          Share Files.
          <br />
          <span className="text-gradient-flame">Instantly. Privately.</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={fadeUp}
          className="mx-auto mt-7 max-w-xl text-balance text-base leading-relaxed text-zinc-500 dark:text-zinc-400 sm:text-lg"
        >
          Transfer files directly between devices using secure peer-to-peer
          WebRTC.
        </motion.p>

        {/* Feature bullets */}
        <motion.ul
          variants={fadeUp}
          className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3"
        >
          {["No uploads", "No accounts", "No cloud storage"].map((item) => (
            <li
              key={item}
              className="flex items-center gap-2.5 text-sm font-semibold text-zinc-600 dark:text-zinc-300 sm:text-[15px]"
            >
              <span
                aria-hidden
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-snap-500"
              />
              {item}
            </li>
          ))}
        </motion.ul>

        {/* Helper text */}
        <motion.p
          variants={fadeUp}
          className="mx-auto mt-6 max-w-[640px] text-sm text-zinc-400 dark:text-zinc-500"
        >
          Your files never touch our servers — ensuring fast, private, and
          secure transfers.
        </motion.p>

        {/* Feature badges */}
        <motion.div
          variants={fadeUp}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          {[
            ["⚡", "Direct P2P"],
            ["🔒", "Privacy First"],
            ["🌍", "Cross Platform"],
          ].map(([icon, label]) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/70 bg-white/50 px-4 py-2 text-xs font-semibold text-zinc-600 backdrop-blur-sm dark:border-zinc-800/70 dark:bg-zinc-950/40 dark:text-zinc-350 sm:text-sm"
            >
              {icon} {label}
            </span>
          ))}
        </motion.div>

        {/* Scroll cue — pinned to the bottom of the viewport slice */}
        <motion.button
          onClick={scrollToCards}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-zinc-400 transition-colors hover:text-snap-500 dark:text-zinc-500 dark:hover:text-snap-400"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
            Scroll to start
          </span>
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            <ChevronDown size={18} strokeWidth={2.5} />
          </motion.span>
        </motion.button>
      </motion.section>

      {/* ================================================================== */}
      {/*  SECOND SECTION — Action cards (revealed on scroll)                */}
      {/* ================================================================== */}
      <div className="mx-auto max-w-[1100px] px-6 pb-28 pt-8">
        <motion.section
          id="sharing-section"
          {...scrollReveal}
          className="scroll-mt-24"
        >
          {/* Section heading */}
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
              Start Sharing
            </h2>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 sm:text-base">
              Choose how you'd like to connect.
            </p>
          </div>

          {/* Two equal cards */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* ── Join Existing Room ── */}
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="flex flex-col justify-between rounded-[20px] border border-zinc-200 bg-white/60 p-7 shadow-premium-md backdrop-blur-md transition-all duration-300 hover:border-snap-500/40 hover:shadow-[0_20px_50px_rgba(255,109,46,0.07)] sm:p-9 dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:shadow-premium-dark-md dark:hover:border-snap-500/30 dark:hover:shadow-[0_20px_50px_rgba(255,109,46,0.05)]"
            >
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200/60 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <Users size={22} className="text-snap-500" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-zinc-900 dark:text-zinc-50">
                  Join Existing Room
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Already have a room code? Enter it below and connect
                  instantly to begin transferring files.
                </p>
              </div>

              <form onSubmit={handleJoinSubmit} className="mt-7 space-y-4">
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value)}
                  placeholder="e.g. X4P8K2"
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/60 px-4 py-3 text-center font-mono text-sm font-semibold tracking-wider text-zinc-900 outline-none transition-all placeholder:text-zinc-400 focus:ring-2 focus:ring-snap-500/40 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-100 dark:placeholder:text-zinc-600"
                />
                <button
                  type="submit"
                  disabled={!roomCode.trim()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-6 py-3.5 text-sm font-bold text-white transition-all hover:bg-zinc-800 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40 dark:bg-zinc-800 dark:hover:bg-zinc-700"
                >
                  Join Room
                  <ArrowRight size={16} strokeWidth={2.5} />
                </button>
                <p className="text-center text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                  Connect securely to an existing transfer room.
                </p>
              </form>
            </motion.div>

            {/* ── Create New Room ── */}
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="flex flex-col justify-between rounded-[20px] border border-zinc-200 bg-white/60 p-7 shadow-premium-md backdrop-blur-md transition-all duration-300 hover:border-snap-500/40 hover:shadow-[0_20px_50px_rgba(255,109,46,0.07)] sm:p-9 dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:shadow-premium-dark-md dark:hover:border-snap-500/30 dark:hover:shadow-[0_20px_50px_rgba(255,109,46,0.05)]"
            >
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-200/60 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <Plus size={22} className="text-snap-500" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-zinc-900 dark:text-zinc-50">
                  Create New Room
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                  Generate a private transfer room in seconds. Share the
                  secure link or room code and start sending files instantly.
                </p>
              </div>

              <div className="mt-7 space-y-4 pt-8">
                <button
                  type="button"
                  onClick={onCreateRoom}
                  className="bg-gradient-flame bg-gradient-flame-hover inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white shadow-snap-glow-sm transition-all active:translate-y-px"
                >
                  Create Room
                </button>
                <p className="text-center text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                  A unique room link and room code will be generated
                  automatically.
                </p>
              </div>
            </motion.div>
          </div>
        </motion.section>

        {/* ================================================================ */}
        {/*  WHY SNAPTRANSFER                                                */}
        {/* ================================================================ */}
        <motion.section
          {...scrollReveal}
          className="mt-32 border-t border-zinc-200/70 pt-16 dark:border-zinc-800/60"
        >
          <div className="text-center">
            <h2 className="text-xs font-bold uppercase tracking-widest text-snap-500">
              Why SnapTransfer
            </h2>
            <p className="mt-2 text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
              Private, Fast, and Lightweight
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-10 text-left md:grid-cols-3">
            <FeatureBlock
              icon={<Zap size={18} strokeWidth={2.25} />}
              title="Direct Peer-to-Peer"
              description="Files transfer directly between devices using WebRTC. Nothing is stored on our servers."
            />
            <FeatureBlock
              icon={<Shield size={18} strokeWidth={2.25} />}
              title="Privacy First"
              description="Your files stay between sender and receiver. No cloud uploads. No third-party storage."
            />
            <FeatureBlock
              icon={<Globe size={18} strokeWidth={2.25} />}
              title="Works Everywhere"
              description="Windows, macOS, Linux, Android, iPhone. If it has a modern browser, it works."
            />
          </div>
        </motion.section>

        {/* ================================================================ */}
        {/*  BOTTOM CTA                                                      */}
        {/* ================================================================ */}
        <motion.section
          {...scrollReveal}
          className="mt-32 border-t border-zinc-200/70 pb-8 pt-16 text-center dark:border-zinc-800/60"
        >
          <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-50">
            Ready to send your first file?
          </h2>
          <div className="mt-7 flex justify-center">
            <button
              onClick={onCreateRoom}
              type="button"
              className="bg-gradient-flame bg-gradient-flame-hover inline-flex items-center justify-center gap-2.5 rounded-xl px-9 py-3.5 text-sm font-bold text-white shadow-snap-glow transition-all active:translate-y-px"
            >
              Create Room
            </button>
          </div>
        </motion.section>
      </div>
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function FeatureBlock({ icon, title, description }) {
  return (
    <div className="space-y-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-snap-500 dark:bg-orange-950/30">
        {icon}
      </div>
      <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">{title}</h3>
      <p className="text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">{description}</p>
    </div>
  );
}
