import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#00F0FF',
        secondary: '#B026FF',
        success: '#00FF41',
        warning: '#FFDD00',
        error: '#FF003C',
        background: '#050505',
        card: 'rgba(15, 15, 20, 0.6)',
        cardBorder: 'rgba(255, 255, 255, 0.05)',
        textPrimary: '#FFFFFF',
        textSecondary: '#8B949E',
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
