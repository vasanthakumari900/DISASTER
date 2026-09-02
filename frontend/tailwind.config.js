/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        graphite: {
          950: '#06090e',
          900: '#0a0f16',
          850: '#0f1722',
          800: '#15202e',
          700: '#1f2e42',
          600: '#2e435e',
        },
        pralaya: {
          cyan: '#00f0ff',
          emerald: '#10b981',
          amber: '#f59e0b',
          orange: '#f97316',
          crimson: '#ef4444',
          purple: '#a855f7'
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Menlo', 'Courier New', 'monospace'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
