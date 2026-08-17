import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#1B4332",
          light: "#2D6A4F",
          dark: "#12301F",
        },
        gold: {
          DEFAULT: "#D4A017",
          light: "#F1C40F",
          dark: "#B8860B",
        },
      },
      backgroundImage: {
        "forest-gradient": "linear-gradient(135deg, #1B4332 0%, #2D6A4F 100%)",
        "gold-gradient": "linear-gradient(135deg, #D4A017 0%, #F1C40F 100%)",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
