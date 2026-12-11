/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        coal: {
          DEFAULT: "#1a1210",
          soft: "#2a1d18",
          light: "#3b2a22",
        },
        beige: {
          DEFAULT: "#e8d9c0",
          dark: "#d4bf9c",
        },
        cream: "#faf4e8",
        gold: {
          DEFAULT: "#c9a24b",
          light: "#e2c27a",
          dark: "#9c7a2e",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        gold: "0 10px 40px -10px rgba(201,162,75,0.45)",
        card: "0 12px 40px -12px rgba(26,18,16,0.35)",
      },
    },
  },
  plugins: [],
};
