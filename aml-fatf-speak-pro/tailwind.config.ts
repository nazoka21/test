import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
      colors: {
        navy: { 50: "#f2f5fa", 100: "#e1e8f3", 200: "#c4d1e6", 400: "#5f7aa8", 500: "#3d5a8c", 600: "#2a4572", 700: "#1f355b", 800: "#162745", 900: "#0e1a30", 950: "#08101f" },
      },
    },
  },
  plugins: [],
} satisfies Config;
