/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'neon-cyan': '#00f5ff',
        'neon-purple': '#a78bfa',
        'dark-bg': '#0f0f1a',
        'dark-card': '#1a1a2e',
      },
    },
  },
  plugins: [],
}