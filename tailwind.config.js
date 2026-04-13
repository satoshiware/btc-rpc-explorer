/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        glow: '0 0 0 1px rgba(110, 231, 255, 0.18), 0 0 40px rgba(110, 231, 255, 0.08)',
      },
    },
  },
  plugins: [],
}

