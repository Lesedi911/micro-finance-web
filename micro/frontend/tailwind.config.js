/**** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#0f4c4c',
        accent: '#d4af37',
        neutral_dark: '#1f2937',
        neutral_light: '#f7fafc'
      }
    }
  },
  plugins: []
};
