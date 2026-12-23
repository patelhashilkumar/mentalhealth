import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { night: '#2b0f2e', gold: '#ffb11f', coral: '#ff8573', mint: '#86e5b4', sky: '#86cbff', lilac: '#d3b0ff' },
      fontFamily: { sans: ['var(--font-text)', 'sans-serif'], loud: ['var(--font-loud)', 'sans-serif'] },
    },
  },
} satisfies Config;
