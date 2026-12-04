/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--color-primary)",
          light: "var(--color-primary-light)",
          dark: "var(--color-primary-dark)",
        },
        secondary: {
          DEFAULT: "var(--color-secondary)",
          light: "var(--color-secondary-light)",
        },
        accent: {
          DEFAULT: "var(--color-accent)",
          light: "var(--color-accent-light)",
        },
        surface: {
          DEFAULT: "var(--color-surface)",
          dark: "var(--color-surface-dark)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "float-slow": "float 10s ease-in-out infinite",
        "float-delayed": "float 8s ease-in-out 1.5s infinite",
        twinkle: "twinkle 3s ease-in-out infinite",
        "spin-slow": "spin 8s linear infinite",
        "pulse-glow": "pulseGlow 2.5s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
        "fade-in": "fadeIn 0.8s ease-out forwards",
        "fade-in-up": "fadeInUp 0.9s ease-out forwards",
        "scale-in": "scaleIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        wiggle: "wiggle 0.6s ease-in-out",
        "candle-flicker": "candleFlicker 0.45s ease-in-out infinite alternate",
        "lantern-rise": "lanternRise 9s ease-in forwards",
        "balloon-rise": "balloonRise 0.6s ease-out forwards",
        "pop-out": "popOut 0.4s ease-out forwards",
        marquee: "marquee 22s linear infinite",
        "gradient-shift": "gradientShift 4s linear infinite",
        "music-bounce": "musicBounce 0.8s ease-in-out infinite alternate",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0) translateX(0) rotate(0deg)" },
          "33%": { transform: "translateY(-22px) translateX(10px) rotate(3deg)" },
          "66%": { transform: "translateY(10px) translateX(-10px) rotate(-3deg)" },
        },
        twinkle: {
          "0%, 100%": { opacity: 0.2, transform: "scale(0.8)" },
          "50%": { opacity: 1, transform: "scale(1.2)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 20px 0px var(--color-primary)" },
          "50%": { boxShadow: "0 0 48px 12px var(--color-primary)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        fadeInUp: {
          "0%": { opacity: 0, transform: "translateY(40px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: 0, transform: "scale(0.85)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "25%": { transform: "rotate(-8deg)" },
          "75%": { transform: "rotate(8deg)" },
        },
        candleFlicker: {
          "0%": { transform: "translateX(-50%) scale(1) rotate(-2deg)", opacity: 0.95 },
          "100%": { transform: "translateX(-50%) scale(1.15) rotate(2deg)", opacity: 1 },
        },
        lanternRise: {
          "0%": { transform: "translateY(0) translateX(0)", opacity: 0 },
          "10%": { opacity: 1 },
          "100%": { transform: "translateY(-130vh) translateX(45px)", opacity: 0 },
        },
        balloonRise: {
          "0%": { transform: "translateY(40px) scale(0.6)", opacity: 0 },
          "100%": { transform: "translateY(0) scale(1)", opacity: 1 },
        },
        popOut: {
          "0%": { transform: "scale(1)", opacity: 1 },
          "60%": { transform: "scale(1.4)", opacity: 0.6 },
          "100%": { transform: "scale(2.2)", opacity: 0 },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        gradientShift: {
          "0%":   { backgroundPosition: "0% center" },
          "100%": { backgroundPosition: "300% center" },
        },
        musicBounce: {
          from: { transform: "scaleY(0.3)", opacity: 0.5 },
          to:   { transform: "scaleY(1)",   opacity: 1 },
        },
      },
      backdropBlur: { xs: "2px" },
    },
  },
  plugins: [],
};
