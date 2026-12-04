/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        emerald: {
          DEFAULT: "#10b981",
          dark: "#059669",
        },
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
    },
  },
  // Added: @tailwindcss/typography powers the `prose` classes used to
  // render markdown AI responses in ChatMessageBubble.tsx.
  // Run `npm install -D @tailwindcss/typography` (also added to package.json below).
  plugins: [require("@tailwindcss/typography")],
};
