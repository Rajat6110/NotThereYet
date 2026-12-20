import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./features/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ── Public site: "alpine night". Warm light means lived (Been),
        // cool lichen means still open (Next) — colour carries meaning.
        night: {
          DEFAULT: "#0B1422",
          deep: "#070D17",
          raised: "#111D30",
          line: "#22324A",
        },
        snow: { DEFAULT: "#E8EDF2", dim: "#BAC6D3" },
        mist: "#8396AB",
        amber: { DEFAULT: "#F2A541", soft: "#F6C27A", deep: "#B9741A" },
        lichen: { DEFAULT: "#7FB7A4", soft: "#A9D3C4" },
        // ── Studio (admin) palette, unchanged.
        // Paper, warm and faintly textured. Never pure white.
        paper: {
          DEFAULT: "#F1EEE6",
          b: "#EAE6DC",
          c: "#E7E2D7",
          line: "#D9D1C0",
        },
        // Body ink, soft charcoal.
        ink: "#252522",
        // Deep forest / charcoal. The weight-bearer, not a nav accent.
        forest: {
          DEFAULT: "#17221D",
          deep: "#101813",
          soft: "#1B2520",
          line: "#2C3A32",
          mist: "#8C9B8F",
        },
        // Burnt-earth ochre. Used like a map pin or old leather — rare.
        ochre: {
          DEFAULT: "#B56E3A",
          deep: "#914E27",
          bright: "#C07A43",
        },
        // Quiet moss/olive, even rarer.
        moss: { DEFAULT: "#66705A", b: "#747B61" },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        display: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        shout: ["var(--font-shout)", "Arial Narrow", "Impact", "sans-serif"],
      },
      letterSpacing: {
        meta: "0.18em",
        hair: "0.08em",
      },
      fontSize: {
        // Editorial display scale, Cormorant. Bigger than before — the archive
        // speaks in headlines, not footnotes.
        display: ["clamp(2.9rem, 6.5vw, 5.6rem)", { lineHeight: "1", letterSpacing: "0.005em" }],
        chapter: ["clamp(2rem, 3.6vw, 3.1rem)", { lineHeight: "1.05", letterSpacing: "0.005em" }],
        pull: ["clamp(1.35rem, 2vw, 1.75rem)", { lineHeight: "1.32" }],
        lead: ["1.0625rem", { lineHeight: "1.7" }],
        body: ["1rem", { lineHeight: "1.75" }],
        "meta-sm": ["0.6875rem", { lineHeight: "1.4", letterSpacing: "0.14em" }],
        meta: ["0.75rem", { lineHeight: "1.5", letterSpacing: "0.12em" }],
      },
      maxWidth: {
        measure: "38rem", // reading measure for body copy
        page: "72rem",
        wide: "88rem",
      },
      spacing: {
        // generous, editorial rhythm
      },
      boxShadow: {
        lift: "0 1px 2px rgba(23,34,29,0.06), 0 8px 24px -12px rgba(23,34,29,0.18)",
        deep: "0 20px 50px -24px rgba(16,24,19,0.55)",
        insethair: "inset 0 0 0 1px rgba(23,34,29,0.12)",
      },
      transitionTimingFunction: {
        drift: "cubic-bezier(0.22, 0.61, 0.24, 1)", // slow arrival, no bounce
        swoosh: "cubic-bezier(0.65, 0, 0.15, 1)",
      },
      keyframes: {
        "slow-bloom": {
          "0%": { opacity: "0", transform: "scale(1.06)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "hint-drop": {
          "0%, 100%": { transform: "translateY(0)", opacity: "0.9" },
          "50%": { transform: "translateY(7px)", opacity: "0.45" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(0.6em)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fade: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "slow-bloom": "slow-bloom 1.6s cubic-bezier(0.22,0.61,0.24,1) both",
        "fade-up": "fade-up 0.9s cubic-bezier(0.22,0.61,0.24,1) both",
        "hint-drop": "hint-drop 2.2s ease-in-out infinite",
        float: "float 5s ease-in-out infinite",
        "rise": "rise 1.1s cubic-bezier(0.2,0.7,0.1,1) both",
        "fade": "fade 1.4s ease both",
      },
    },
  },
  plugins: [],
};

export default config;