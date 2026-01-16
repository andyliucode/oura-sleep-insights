/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        sleep: {
          good: '#22c55e',
          okay: '#eab308',
          poor: '#ef4444',
        }
      }
    },
  },
  plugins: [],
}
