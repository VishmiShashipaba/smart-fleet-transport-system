/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkteal: {
          950: '#091519',
          900: '#0d2026', // Main sidebar background
          850: '#112830',
          800: '#16313b', // Sidebar hover / border
          700: '#1c3d4a', // Sidebar active item background
          600: '#234c5c',
          500: '#2d5e72',
        },
        navybtn: {
          DEFAULT: '#0f2b35',
          hover: '#091c23',
        },
        brandamber: {
          50: '#fffbeb',
          100: '#fef3c7',
          400: '#fbbf24',
          500: '#f59e0b', // The orange/amber from logo and avatar
          600: '#d97706',
        }
      }
    },
  },
  plugins: [],
}
