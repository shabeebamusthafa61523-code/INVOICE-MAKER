/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        destin: {
          bg: '#FFFFFF',
          card: '#FFFFFF',
          secondaryBg: '#F8F9FA',
          textPrimary: '#222222',
          textSecondary: '#666666',
          border: '#E5E5E5',
          inputBg: '#FFFFFF',
          btnBg: '#FFFFFF',
          btnText: '#222222',
          hover: '#F5F5F5',
          divider: '#EEEEEE',
          primary: '#222222',
          secondary: '#666666',
          muted: '#666666',
          accent: '#222222',
          success: '#168653',
          warning: '#D99519',
          danger: '#D94343'
        }
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Inter"', 'sans-serif'],
        mono: ['"Arial"', '"Helvetica"', 'sans-serif']
      }
    },
  },
  plugins: [],
}
