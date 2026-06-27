/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7f0',
          100: '#dcebdc',
          500: '#2f7d32',
          600: '#256628',
          700: '#1c4e1e',
        },
      },
    },
  },
  plugins: [],
}
