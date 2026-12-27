/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FDFCF9',
          100: '#F7F4EC',
          200: '#EDE6D6',
          300: '#DFD4BC',
        },
        charcoal: {
          950: '#0B241E',
          900: '#103129',
          800: '#164036',
          700: '#1E5245',
        },
        emerald: {
          950: '#081D18',
          900: '#0D2E25',
          800: '#134236',
          700: '#195747',
          600: '#1F6E5A',
          500: '#10B981',
        },
        gold: {
          300: '#F2DC91',
          400: '#E5C158',
          500: '#C99E2C',
          600: '#A67E1A',
          700: '#826012',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #F2DC91 0%, #D4AF37 50%, #B08D26 100%)',
        'emerald-radial': 'radial-gradient(circle at top right, rgba(13, 59, 46, 0.45), transparent 60%)',
      },
    },
  },
  plugins: [],
};
