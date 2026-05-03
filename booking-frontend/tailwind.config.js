// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
// tailwind.config.js
theme: {
    extend: {
      colors: {
        primary: { // Giữ nguyên nếu muốn
         50: '#eff6ff',
         100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        spa: {
          cream: '#f5efe6',
          sage: '#8a9b7e',
          brown: '#8b6b4d',
          taupe: '#b7a99a',
        }
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'serif': ['Cormorant Garamond', 'serif'], // Thêm font serif sang trọng
      },
    },
  },
  plugins: [],
}