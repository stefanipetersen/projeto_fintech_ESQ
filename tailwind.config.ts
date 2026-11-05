import type { Config } from 'tailwindcss'

// As cores vêm de variáveis CSS (src/app/globals.css) para o tema claro e o escuro usarem os mesmos nomes
const cor = (variavel: string) => `rgb(var(--c-${variavel}) / <alpha-value>)`

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: cor('primary'),
        primaryDark: cor('primary-dark'),
        soft: cor('soft'),
        success: cor('success'),
        warning: cor('warning'),
        error: cor('error'),
        info: cor('info'),
        secondary: cor('violet'),
        background: cor('bg'),
        card: cor('card'),
        cardBorder: cor('border'),
        textPrimary: cor('text'),
        textSecondary: cor('muted'),
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
