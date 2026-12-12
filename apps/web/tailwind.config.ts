import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { ivory: "#FBF8F3", ink: "#120C24", orange: "#FAB014", purple: "#7D40D8", violet: "#17102b", deep: "#231433", soft: "#cdb8ff", glow: "#a875ff" },
      },
      fontFamily: { sans: ["var(--font-outfit)", "system-ui", "sans-serif"], display: ["var(--font-fraunces)", "Georgia", "serif"] },
      boxShadow: { glow: "0 10px 50px -12px rgba(125,64,216,.55)", card: "0 1px 2px rgba(23,16,43,.04), 0 12px 32px -16px rgba(23,16,43,.22)", lift: "0 24px 48px -20px rgba(23,16,43,.35)" },
      keyframes: { float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-12px)" } } },
      animation: { float: "float 6s ease-in-out infinite" },
    },
  },
  plugins: [],
} satisfies Config;
