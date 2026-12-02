import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b1118",
        panel: "#111a23",
        line: "#202d38",
        mint: "#21d6a1",
        muted: "#8797a5",
      },
      fontFamily: {
        sans: ["Arial", "Tahoma", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
