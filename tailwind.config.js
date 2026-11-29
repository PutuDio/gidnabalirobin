/**
 * Tailwind design tokens for Bali Rus Tour.
 */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './app/**/*.{js,ts,jsx,tsx}',
    './pages/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#AEEA00',
        'primary-hover': '#D7F57A',
        'primary-tint': '#F3FBD0',
        ink: '#000000',
        muted: '#6B6B6B',
        border: '#D9D9D9',
        surface: '#FFFFFF',
        neutral: '#F5F5F5',
        error: '#D92D20',
      },
      borderRadius: {
        xl: '1.5rem',
      },
      boxShadow: {
        soft: '0 4px 12px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
