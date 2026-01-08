/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // This ensures it sees your TypeScript files
  ],
  theme: {
    extend: {
      aspectRatio: true,
      colors: {
        // MultiCardioX Brand Colors
        "brand-blue": "#005f87",
        "brand-cream": "#FFFDD0",
      },
    },
  },
  plugins: [],
};
