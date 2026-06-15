/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        ivory: {
          50: '#fdfaf6',
          100: '#faf4ec',
          200: '#f3e9da',
        },
        blush: {
          50: '#fbf3ef',
          100: '#f7e7df',
          200: '#efd3c5',
          300: '#e5b9a5',
          400: '#d99c83',
          500: '#c47e65',
        },
        rose: {
          50: '#fbf2f0',
          100: '#f4dcd6',
          200: '#e8b9af',
          300: '#d99586',
          400: '#c4715f',
          500: '#a85847',
        },
        mauve: {
          50: '#f6f0f1',
          100: '#ead7d9',
          200: '#d5afb3',
          300: '#bf878d',
          400: '#a86a72',
          500: '#8c4f57',
          600: '#6e3d44',
        },
        champagne: {
          50: '#fcf8f1',
          100: '#f7eedc',
          200: '#ecd9b1',
          300: '#dfbf82',
        },
        espresso: {
          50: '#f5f1ed',
          500: '#5a4338',
          600: '#46332a',
          700: '#332420',
          800: '#231915',
          900: '#15100d',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(60, 30, 20, 0.04), 0 8px 24px -8px rgba(60, 30, 20, 0.08)',
        elegant: '0 1px 2px rgba(60, 30, 20, 0.04), 0 20px 50px -20px rgba(60, 30, 20, 0.18)',
        glow: '0 30px 60px -25px rgba(160, 90, 80, 0.35)',
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")",
      },
      animation: {
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fadeIn 0.6s ease-out both',
        'scale-in': 'scaleIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
        'shimmer': 'shimmer 2.4s linear infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
    },
  },
  plugins: [],
};
