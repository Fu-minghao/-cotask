import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#5E6AD2',
          50: '#EEF0FB',
          100: '#D4D7F4',
          500: '#5E6AD2',
          600: '#4E5AC2',
          700: '#3F4AB0',
        },
        surface: {
          DEFAULT: '#FAFAFA',
          card: '#FFFFFF',
          hover: '#F5F5F7',
        },
        border: {
          DEFAULT: '#E5E5EA',
          strong: '#D4D4D8',
        },
        text: {
          primary: '#1D1D1F',
          secondary: '#86868B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'PingFang SC', 'Microsoft YaHei', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
        badge: '9999px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(0,0,0,0.05)',
        md: '0 4px 12px rgba(0,0,0,0.08)',
        lg: '0 8px 25px rgba(94,106,210,0.1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
