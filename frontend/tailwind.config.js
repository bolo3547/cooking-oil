/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Zambian Heritage Colors
        'zambia-green': '#198754',
        'zambia-red': '#DC3545',
        'zambia-black': '#000000',

        // Tech Innovation Colors (Tesla/SpaceX/Neuralink Inspired)
        'tesla-blue': '#3B82F6',
        'spacex-red': '#E53E3E',
        'neuralink-purple': '#805AD5',
        'ai-cyan': '#00D4FF',
        'quantum-purple': '#A855F7',
        'neural-orange': '#ED8936',

        // Energy & Sustainability Colors
        'solar-yellow': '#F6E05E',
        'wind-teal': '#319795',
        'hydro-blue': '#3182CE',
        'nuclear-purple': '#9F7AEA',

        // SpaceX Dark Theme Colors
        'space-black': '#0F0F0F',
        'starfield-dark': '#1A1A1A',
        'metallic-gray': '#4A5568',

        // Clean Interface Colors
        'pure-white': '#FFFFFF',
        'off-white': '#F7FAFC',
        'cloud-white': '#EDF2F7',

        // Status Colors
        'success': '#38A169',
        'warning': '#D69E2E',
        'error': '#E53E3E',
        'info': '#3182CE',

        // Chart & Data Colors
        'chart-primary': '#3B82F6',
        'chart-secondary': '#805AD5',
        'chart-tertiary': '#00D4FF',
        'chart-quaternary': '#198754',
        'oil-level': '#3B82F6',
        'temperature': '#DC3545',
        'flow-rate': '#198754',
        'efficiency': '#805AD5',
        'predictions': '#00D4FF',
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #198754 0%, #3B82F6 50%, #805AD5 100%)',
        'energy-gradient': 'linear-gradient(135deg, #F6E05E 0%, #319795 50%, #3182CE 100%)',
        'ai-gradient': 'linear-gradient(135deg, #00D4FF 0%, #A855F7 50%, #ED8936 100%)',
        'card-gradient': 'linear-gradient(145deg, #FFFFFF 0%, #F7FAFC 100%)',
        'dark-gradient': 'linear-gradient(145deg, #1A1A1A 0%, #0F0F0F 100%)',
        'zambian-flag': 'linear-gradient(to bottom, #198754 33%, #000000 33%, #000000 66%, #DC3545 66%)',
      },
      boxShadow: {
        'zambian': '0 10px 25px -3px rgba(25, 135, 84, 0.1), 0 4px 6px -2px rgba(25, 135, 84, 0.05)',
        'tesla': '0 10px 25px -3px rgba(59, 130, 246, 0.1), 0 4px 6px -2px rgba(59, 130, 246, 0.05)',
        'spacex': '0 10px 25px -3px rgba(229, 62, 62, 0.1), 0 4px 6px -2px rgba(229, 62, 62, 0.05)',
        'neuralink': '0 10px 25px -3px rgba(128, 90, 213, 0.1), 0 4px 6px -2px rgba(128, 90, 213, 0.05)',
      },
    },
  },
  plugins: [],
}