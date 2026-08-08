/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        snap: {
          DEFAULT: "#FF6D2E", // Beautiful premium flame orange
          400: "#FF8F5A",     // Softer, lighter orange
          500: "#FF6D2E",
          600: "#E55315",     // Rich darker orange
          50: "#FFF5F0",
          100: "#FFE6D9",
          200: "#FFC8B3",
        },
      },
      fontFamily: {
        sans: ["Geist", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        "snap-glow": "0 0 20px rgba(255, 109, 46, 0.35)",
        "snap-glow-sm": "0 0 12px rgba(255, 109, 46, 0.25)",
        "premium-sm": "0 2px 8px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)",
        "premium-md": "0 10px 30px rgba(0, 0, 0, 0.06), 0 2px 10px rgba(0, 0, 0, 0.03)",
        "premium-lg": "0 20px 50px rgba(0, 0, 0, 0.1), 0 4px 20px rgba(0, 0, 0, 0.05)",
        "premium-dark-md": "0 10px 30px rgba(0, 0, 0, 0.4), 0 2px 10px rgba(0, 0, 0, 0.2)",
        "premium-dark-lg": "0 20px 50px rgba(0, 0, 0, 0.6), 0 4px 20px rgba(0, 0, 0, 0.3)",
      },
      keyframes: {
        "pulse-ring": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.5", transform: "scale(1.4)" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};
