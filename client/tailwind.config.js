/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans:    ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
        display: ['Syne', 'system-ui', 'sans-serif'],
      },
      colors: {
        meta:    { blue: '#0866FF', 'blue-dark': '#0559D9' },
        surface: { 0: '#0A0A0F', 1: '#12121A', 2: '#1A1A26', 3: '#222233', 4: '#2A2A40' },
        accent:  { cyan: '#00D4FF', violet: '#7C3AED', emerald: '#10B981', amber: '#F59E0B', rose: '#F43F5E' },
      },
    },
  },
  plugins: [],
};
