/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './projects/demo-app/src/**/*.{html,ts}',
    './projects/ui-lib/src/**/*.{html,ts}',
  ],
  theme: {
    extend: {
      colors: {
        portal: {
          DEFAULT: '#97ce4c',
          bright: '#b7f55a',
          glow: '#44f57a',
          dark: '#5b8a23',
        },
        space: {
          950: '#070b14',
          900: '#0d1526',
          800: '#152036',
          700: '#1f2f4d',
          600: '#2d4166',
        },
        citadel: {
          cyan: '#00b5cc',
          aqua: '#38d9e8',
          purple: '#8e44ad',
          amber: '#f5b942',
          crimson: '#ef4444',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        portal: '0 0 24px rgba(151, 206, 76, 0.25)',
        'portal-strong': '0 0 32px rgba(68, 245, 122, 0.4)',
        cyan: '0 0 20px rgba(0, 181, 204, 0.25)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'portal-pulse': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        'fade-in': 'fade-in 220ms ease-out',
        'portal-pulse': 'portal-pulse 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

