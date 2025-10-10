import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#7c3aed",
          dark: "#6d28d9",
        },
        secondary: "#10b981",
        accent: "#f59e0b",
        background: "#0a0a0a",
        surface: "#1a1a1a",
        "surface-hover": "#262626",
        border: "#333333",
        text: {
          DEFAULT: "#ededed",
          muted: "#a3a3a3",
        },
      },
    },
  },
  plugins: [],
};

export default config;
