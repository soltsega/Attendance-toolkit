/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        spiritual: {
          burgundy: '#58111A',
          wine: '#781A28',
          maroon: '#8D1E2D',
          gold: '#C59B27',
          lightGold: '#E8C56A',
          cream: '#FDFBF7',
          paper: '#F8F4EB',
          dark: '#1C1613',
          card: '#FFFFFF',
        }
      },
      fontFamily: {
        amharic: ['"Noto Sans Ethiopic"', 'Nyala', 'Abyssinica SIL', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

