/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        soc: {
          bg: "#070A11",          // Deep cyber black
          bgAlt: "#0B0F19",       // Dark navy secondary
          panel: "#101726",       // 3D panel background
          panelHeader: "#172033", // Panel header
          panelHover: "#1E2A42",  // Hover state
          border: "#1E2C4A",      // Beveled border
          borderLight: "#2E4168", // Highlighted edge
          accent: "#00F0FF",      // Electric cyan primary
          accentHover: "#00D8E6",
          aiPurple: "#A855F7",    // AI violet accent
          aiPurpleDark: "#6B21A8",
          critical: "#EF4444",    // Crimson threat
          high: "#F97316",        // Orange
          medium: "#F59E0B",      // Amber
          low: "#10B981",         // Emerald
          info: "#38BDF8",        // Sky blue
          textPrimary: "#F8FAFC",
          textSecondary: "#94A3B8",
          textMuted: "#64748B",
        }
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        '3d-panel': '0 10px 30px -10px rgba(0, 0, 0, 0.8), inset 0 1px 1px 0 rgba(255, 255, 255, 0.08), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.6)',
        '3d-panel-cyan': '0 10px 30px -10px rgba(0, 240, 255, 0.15), inset 0 1px 1px 0 rgba(0, 240, 255, 0.25), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.8)',
        '3d-panel-purple': '0 10px 30px -10px rgba(168, 85, 247, 0.15), inset 0 1px 1px 0 rgba(168, 85, 247, 0.25), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.8)',
        '3d-button': '0 4px 14px 0 rgba(0, 240, 255, 0.39), inset 0 1px 0 0 rgba(255, 255, 255, 0.4)',
        'hologram': '0 0 20px rgba(0, 240, 255, 0.25), inset 0 0 15px rgba(0, 240, 255, 0.15)',
      }
    },
  },
  plugins: [],
}
