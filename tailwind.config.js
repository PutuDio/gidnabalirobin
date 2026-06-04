/**
 * Tailwind CSS configuration
 * Generates a premium, modern aesthetic with navy, light gray, gold, and tropical green tones.
 */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: "#0A1F44", // navy
        secondary: "#F2F2F0", // light gray
        accent: "#D4AF37", // gold accent
        tropical: "#2E8B57" // tropical green
      },
      borderRadius: {
        xl: "1.5rem" // large rounded corners
      },
      boxShadow: {
        soft: "0 4px 12px rgba(0,0,0,0.1)" // subtle shadow
      }
    }
  },
  plugins: [require("@tailwindcss/forms")]
};
