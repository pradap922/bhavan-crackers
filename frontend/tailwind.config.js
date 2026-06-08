/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./sections/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: 'rgb(var(--background-rgb))',
          card: 'rgb(var(--card-rgb))',
          navbar: 'rgba(var(--background-rgb), 0.75)',
          admin: 'rgb(var(--background-rgb))'
        },
        brand: {
          orange: '#ff6200',
          gold: '#d4af37',
          purple: '#8b5cf6',
          cyan: '#06b6d4'
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Poppins', 'sans-serif'],
        display: ['Poppins', 'Outfit', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 12s linear infinite',
        'bounce-slow': 'bounce 3s infinite',
      },
      boxShadow: {
        'glow-orange': '0 0 15px rgba(255, 98, 0, 0.4)',
        'glow-gold': '0 0 15px rgba(212, 175, 55, 0.4)',
        'glow-purple': '0 0 15px rgba(139, 92, 246, 0.4)',
      }
    },
  },
  plugins: [],
}
