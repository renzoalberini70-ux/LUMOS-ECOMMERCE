/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#EDE6DC',
        ivory: '#F7F3EE',
        // Fondos claros por sección
        linen: '#FBF8F3',
        shell: '#F3ECE3',
        sand: '#E8DED1',
        beige: '#F1E9DE',
        choco: { DEFAULT: '#3B2A22', soft: '#5A463C' },
        ink: '#111111',
        gold: '#B8935A',
        sky: '#5BC0DE',
        bordo: '#3A0A0C',
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        logo: ['"Bodoni Moda"', '"Cormorant Garamond"', 'serif'],
      },
      letterSpacing: { widest2: '0.32em' },
    },
  },
  plugins: [],
};
