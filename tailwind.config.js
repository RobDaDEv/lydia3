/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        matrix: {
          green: '#00ff9c',
          dark: '#0d1117',
          darker: '#010409',
        },
      },
      animation: {
        'matrix-rain': 'matrix-rain 20s linear infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite alternate',
        'blink': 'blink 0.15s ease-in-out',
      },
      keyframes: {
        'matrix-rain': {
          '0%': { transform: 'translateY(-100vh)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'glow-pulse': {
          '0%': { filter: 'drop-shadow(0 0 5px #00ff9c)' },
          '100%': { filter: 'drop-shadow(0 0 20px #00ff9c)' },
        },
        'blink': {
          '0%': { opacity: '1' },
          '50%': { opacity: '0.1' },
          '100%': { opacity: '1' },
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};