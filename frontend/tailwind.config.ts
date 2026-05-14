import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}", "./lib/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        page: "#eef3f9",
        ink: "#10213b",
        muted: "#667085",
        line: "#d4dfec",
        primary: "#1f63ff",
        success: "#06a66b",
        danger: "#ff3045",
        warning: "#f59e0b"
      },
      boxShadow: {
        soft: "0 1px 3px rgba(16, 33, 59, 0.10)",
        card: "0 8px 22px rgba(16, 33, 59, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
