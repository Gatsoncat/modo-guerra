import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        iron: {
          950: "#070707",
          900: "#0d0d0f",
          850: "#151519",
          800: "#1c1c21"
        },
        war: {
          gold: "#d8ad55",
          red: "#b84a3a",
          green: "#4f9f78",
          blue: "#5c86c8"
        }
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(216, 173, 85, 0.14), 0 24px 80px rgba(0, 0, 0, 0.45)"
      }
    }
  },
  plugins: []
};

export default config;
