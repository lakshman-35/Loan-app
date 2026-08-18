/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Fintech Primary Palette
        brand: {
          50: '#F0F5FA',
          100: '#EAF2FB',
          200: '#C7DDF3',
          300: '#94BEE8',
          400: '#5296D8',
          500: '#2A76C2',
          600: '#1B5BA2',
          700: '#123B6D', // Primary Navy
          800: '#0E2E55',
          900: '#0B2748', // Primary Dark
          950: '#06162B',
        },
        // Fintech Accent Teal
        teal: {
          50: '#F0FDFA',
          100: '#E6F7F5',
          200: '#B2EBE4',
          300: '#70D7CB',
          400: '#2DBDAE',
          500: '#14A092',
          600: '#0F766E', // Secondary Teal
          700: '#115E59',
          800: '#134E48',
          900: '#13413D',
        },
        // Fintech Slate / Neutrals
        fintech: {
          bg: '#F7F9FC',
          card: '#FFFFFF',
          border: '#E4E7EC',
          borderHover: '#D0D5DD',
          textPrimary: '#172033',
          textSecondary: '#667085',
          textMuted: '#98A2B3',
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"IBM Plex Mono"', 'ui-monospace', 'monospace'],
        display: ['"Inter"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        'xs': '0 1px 2px 0 rgba(16, 24, 40, 0.05)',
        'sm': '0 1px 3px 0 rgba(16, 24, 40, 0.1), 0 1px 2px -1px rgba(16, 24, 40, 0.1)',
        'md': '0 4px 8px -2px rgba(16, 24, 40, 0.08), 0 2px 4px -2px rgba(16, 24, 40, 0.04)',
        'lg': '0 12px 16px -4px rgba(16, 24, 40, 0.08), 0 4px 6px -2px rgba(16, 24, 40, 0.03)',
      },
      borderRadius: {
        'sm': '4px',
        'md': '6px',
        'lg': '8px',
        'xl': '12px',
        '2xl': '16px',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 12s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      }
    },
  },
  plugins: [],
}
