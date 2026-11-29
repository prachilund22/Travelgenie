export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      boxShadow: {
        soft: '0 25px 60px rgba(15, 23, 42, 0.12)',
      },
      backgroundImage: {
        'hero-pattern': "linear-gradient(180deg, rgba(14,165,233,0.45), rgba(6,182,212,0.12))",
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
