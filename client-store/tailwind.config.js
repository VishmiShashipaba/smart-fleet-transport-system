/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0F9FA',
          100: '#D5F0F5',
          200: '#AEE1EC',
          300: '#76CADB',
          400: '#3CAEC4',
          500: '#2392A7',
          600: '#1D7587',
          700: '#1B5F6E',
          800: '#16383D',
          900: '#0F2B34',
          950: '#07181D',
        },
      },
    },
  },
  plugins: [],
};

