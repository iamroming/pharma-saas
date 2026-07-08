/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Space Grotesk', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      colors: {
        brand: {
          DEFAULT: '#0B6E4F',
          dark: '#085A40',
          tint: '#E4F3EC',
        },
        amber: {
          DEFAULT: '#C77D0A',
          tint: '#FBF0DD',
        },
        danger: {
          DEFAULT: '#B3261E',
          tint: '#FBEAE9',
        },
        surface: '#FFFFFF',
        bg: '#F6F9F7',
        ink: {
          DEFAULT: '#10241F',
          muted: '#5C6E68',
        },
        border: '#E1E8E4',
        saas: {
          primary: '#0B6E4F',
          secondary: '#085A40',
        },
      },
      borderRadius: {
        '9px': '9px',
      },
    },
  },
  plugins: [],
}
