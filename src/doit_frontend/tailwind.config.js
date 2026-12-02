import colors from 'tailwindcss/colors';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        orange: {
          400: '#5a99dd',
          500: '#3985d6',
          600: '#2b78cb',
          700: '#2565a9',
        },
        black: '#000000',
        emerald: { ...colors.emerald, 50: '#f0f6fc', 100: '#d5e2f0', 200: '#3e5165', 300: '#43576d', 400: '#5a7797', 500: '#587697', 600: '#3a5878', 700: '#223f5d', 800: '#1b334c', 900: '#19293a' },
        green: { ...colors.green, 900: '#14202c' },
        home: {
          canvas: '#ffffff',
          surface: '#f7f9fc',
          raised: '#e8eff7',
          line: '#c1cfdd',
          control: '#788ca1',
          text: '#253342',
          muted: '#516070',
          accent: '#223f5d',
          'accent-hover': '#335477',
          'action-ink': '#f2f7fc',
        },
      },
      fontFamily: {
        sans: ['Source Sans 3', 'system-ui', 'sans-serif'],
        home: ['Source Sans 3', 'system-ui', 'sans-serif'],
        editorial: ['Source Sans 3', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
