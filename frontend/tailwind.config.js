/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Material Design inspired genealogy theme - muted, archival colors
        primary: {
          50: '#f5f3f0',
          100: '#e8e3dc',
          200: '#d4c9bb',
          300: '#b8a894',
          400: '#9d8b72',
          500: '#8b7759', // Main primary - sepia brown
          600: '#6d5d47',
          700: '#574a3a',
          800: '#4a3f32',
          900: '#3f362b',
        },
        secondary: {
          50: '#f4f6f8',
          100: '#e3e8ed',
          200: '#c8d2db',
          300: '#a1b2c2',
          400: '#748a9f',
          500: '#5a6f85', // Main secondary - muted blue-gray
          600: '#4a5a6d',
          700: '#3f4b5a',
          800: '#38414d',
          900: '#323842',
        },
        accent: {
          50: '#fef9f0',
          100: '#fef0d6',
          200: '#fcdfad',
          300: '#f9c879',
          400: '#f5a93e', // Muted gold/amber
          500: '#d48e2a',
          600: '#b8751f',
          700: '#995a1c',
          800: '#7d481c',
          900: '#683c1a',
        },
        surface: {
          DEFAULT: '#faf8f5', // Warm off-white
          variant: '#f5f2ed', // Slightly darker variant
        },
        background: {
          DEFAULT: '#fefcf9', // Cream background
        },
      },
      fontFamily: {
        sans: ['Roboto', 'system-ui', 'sans-serif'],
        serif: ['Merriweather', 'Georgia', 'serif'],
      },
      boxShadow: {
        'md-elevation': '0px 2px 4px -1px rgba(0, 0, 0, 0.2), 0px 4px 5px 0px rgba(0, 0, 0, 0.14), 0px 1px 10px 0px rgba(0, 0, 0, 0.12)',
        'lg-elevation': '0px 3px 5px -1px rgba(0, 0, 0, 0.2), 0px 6px 10px 0px rgba(0, 0, 0, 0.14), 0px 1px 18px 0px rgba(0, 0, 0, 0.12)',
        'xl-elevation': '0px 5px 5px -3px rgba(0, 0, 0, 0.2), 0px 8px 10px 1px rgba(0, 0, 0, 0.14), 0px 3px 14px 2px rgba(0, 0, 0, 0.12)',
      },
      borderRadius: {
        'md': '4px',
        'lg': '8px',
      },
    },
  },
  plugins: [],
}
