/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.mdx",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      margin: {
        "70%": "70%",
      },
      // Semantic pair, defined in globals.css. Use white/black only inside a dark .plate.
      colors: {
        ink: "rgb(var(--ink) / <alpha-value>)",
        paper: "rgb(var(--paper) / <alpha-value>)",
      },
      fontFamily: {
        mono: ["var(--font-ibm-mono)", "monospace"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      textColor: {
        danger: "#e3342f",
        hyperlink: "#C175FF",
        info: "#007FFF",
      },
      borderColor: {
        quote: "#C175FF",
        info: "#007FFF",
      },
      keyframes: {
        blur: {
          "0%": { filter: "blur(0px)" },
          "100%": { filter: "blur(5px)" },
        },
        "fade-in-up": {
          "0%": { opacity: 0, transform: "translateY(16px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "underline-left-right": {
          "0%": { transform: "scaleX(0)", transformOrigin: "left" },
          "100%": { transform: "scaleX(1)", transformOrigin: "left" },
        },
      },
      animation: {
        blur: "blur 2s linear infinite",
        "fade-in-up": "fade-in-up 0.6s ease-out both",
        "underline-left-right": "underline-left-right 0.25s ease-out forwards",
      },
      fontSize: {
        body: [
          "clamp(0.9375rem, 0.9rem + 0.2vw, 1rem)",
          { lineHeight: "1.6" },
        ],
        "section-heading": [
          "0.75rem",
          { lineHeight: "1.5" },
        ],
        nav: [
          "clamp(0.8rem, 0.75rem + 0.2vw, 0.9rem)",
          // ~12.8px → fluid → 14.4px
        ],
        "name-heading": [
          "clamp(1.5625rem, 1.25rem + 1.5vw, 1.875rem)",
          // 25px → fluid → 30px
        ],
        "blog-title": [
          "16px"
        ]
      },
      letterSpacing: {
        nav: "0.04em",            
        "section-label": "0.12em", 
        meta: "0.04em",                 
      }
    }
  },
  plugins: [require('@tailwindcss/typography')],
};
