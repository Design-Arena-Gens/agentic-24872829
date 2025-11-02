import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        surface: '#0D0F1A',
        accent: '#6366F1'
      },
      backgroundImage: {
        mesh: 'radial-gradient(circle at 20% 20%, rgba(99,102,241,0.25), transparent 40%), radial-gradient(circle at 80% 30%, rgba(236,72,153,0.15), transparent 40%), radial-gradient(circle at 50% 80%, rgba(20,184,166,0.15), transparent 45%)'
      }
    }
  },
  plugins: []
};

export default config;
