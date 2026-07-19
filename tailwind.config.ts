import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#292824",
        paper: "#eee7d8",
        parchment: "#e5dccb",
        rust: "#8d352e",
        rustDark: "#62221f",
        moss: "#5e6656",
        ash: "#76736a",
      },
      boxShadow: {
        paper: "0 12px 30px rgba(38, 31, 23, 0.12)",
        insetPaper: "inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(53,43,32,0.08)",
      },
      keyframes: {
        sceneFade: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        stamp: {
          "0%": { opacity: "0", transform: "scale(1.35) rotate(-10deg)" },
          "55%": { opacity: "1", transform: "scale(0.94) rotate(-5deg)" },
          "100%": { opacity: "1", transform: "scale(1) rotate(-5deg)" },
        },
        floatIn: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        sceneFade: "sceneFade 500ms ease-out both",
        stamp: "stamp 480ms ease-out both",
        floatIn: "floatIn 300ms ease-out both",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
