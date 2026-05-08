/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0A0A0A",
        surface: "#111111",
        border: "#1e1e1e",
        "border-light": "#2a2a2a",
        accent: "#E8FF00",
        "accent-dim": "#c9e000",
        muted: "#555555",
        fg: "#F0F0F0",
        "fg-dim": "#888888",
      },
      fontFamily: {
        display: ["'Bebas Neue'", "sans-serif"],
        serif: ["'DM Serif Display'", "serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
        body: ["'DM Sans'", "sans-serif"],
      },
      animation: {
        "slide-in": "slide-in 0.4s ease forwards",
        "fade-up": "fade-up 0.5s ease forwards",
        "scale-in": "scale-in 0.3s ease forwards",
        "pulse-accent": "pulse-accent 2s ease-in-out infinite",
      },
      keyframes: {
        "slide-in": {
          from: { opacity: "0", transform: "translateX(-20px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.9)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "pulse-accent": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(232, 255, 0, 0)" },
          "50%": { boxShadow: "0 0 20px 4px rgba(232, 255, 0, 0.2)" },
        },
      },
    },
  },
  plugins: [],
};
