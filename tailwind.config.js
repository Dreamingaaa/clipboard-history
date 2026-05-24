/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/renderer/**/*.{html,tsx,ts}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4A9EFF',
          light: '#7AB8FF',
          dark: '#3A7ECC',
          50: '#F0F7FF',
          100: '#E0EFFF',
          200: '#B8D8FF',
          300: '#8FC1FF',
          400: '#6DADFF',
          500: '#4A9EFF',
          600: '#3A7ECC',
          700: '#2B5F99',
          800: '#1D3F66',
          900: '#0E2033'
        }
      }
    }
  },
  plugins: []
}
