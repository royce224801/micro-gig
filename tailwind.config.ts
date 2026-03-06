import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      // Stormy Morning Color Palette
      colors: {
        primary: {
          DEFAULT: "#6A89A7", // Muted Steel Blue
          50: "#E8EEF3",
          100: "#D1DDE7",
          200: "#A3BBCF",
          300: "#7599B7",
          400: "#6A89A7",
          500: "#5A7691",
          600: "#4A637B",
          700: "#3A5065",
          800: "#2A3D4F",
          900: "#1A2A39",
        },
        secondary: {
          DEFAULT: "#BDDDFC", // Light Ice Blue
          50: "#FFFFFF",
          100: "#F5FAFF",
          200: "#E6F2FE",
          300: "#D6EAFD",
          400: "#BDDDFC",
          500: "#9FCBFA",
          600: "#81B9F8",
          700: "#63A7F6",
          800: "#4595F4",
          900: "#2783F2",
        },
        accent: {
          DEFAULT: "#88BDF2", // Vibrant Sky Blue
          50: "#FFFFFF",
          100: "#F0F7FD",
          200: "#D8ECFB",
          300: "#C0E0F8",
          400: "#A8D4F5",
          500: "#88BDF2",
          600: "#5CA3ED",
          700: "#3089E8",
          800: "#1B6EC4",
          900: "#145494",
        },
        "background-dark": {
          DEFAULT: "#384959", // Deep Slate
          50: "#8FA3B5",
          100: "#8198AC",
          200: "#6A8399",
          300: "#5A7082",
          400: "#495C6D",
          500: "#384959",
          600: "#2D3B48",
          700: "#222D37",
          800: "#171F26",
          900: "#0C1115",
        },
        // Semantic colors mapped to theme
        glass: {
          DEFAULT: "rgba(106, 137, 167, 0.15)",
          border: "rgba(189, 221, 252, 0.2)",
          highlight: "rgba(136, 189, 242, 0.3)",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "glass-gradient":
          "linear-gradient(135deg, rgba(106, 137, 167, 0.2) 0%, rgba(56, 73, 89, 0.1) 100%)",
        "aurora-gradient":
          "linear-gradient(135deg, #384959 0%, #6A89A7 25%, #384959 50%, #88BDF2 75%, #384959 100%)",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(56, 73, 89, 0.37)",
        "glass-inset": "inset 0 0 0 1px rgba(189, 221, 252, 0.1)",
        glow: "0 0 20px rgba(136, 189, 242, 0.4)",
        "glow-strong": "0 0 40px rgba(136, 189, 242, 0.6)",
      },
      backdropBlur: {
        glass: "10px",
      },
      animation: {
        "aurora": "aurora 15s ease infinite",
        "float": "float 6s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "slide-up": "slide-up 0.5s ease-out",
        "fade-in": "fade-in 0.5s ease-out",
      },
      keyframes: {
        aurora: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(136, 189, 242, 0.4)" },
          "50%": { boxShadow: "0 0 40px rgba(136, 189, 242, 0.8)" },
        },
        "slide-up": {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
