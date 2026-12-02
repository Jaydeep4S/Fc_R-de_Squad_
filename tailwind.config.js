/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        coal: {
          DEFAULT: "#0E0E0F",
          900: "#0E0E0F",
          800: "#151517",
          700: "#1C1C1F",
          600: "#26262A",
          500: "#3A3A40",
        },
        bone: {
          DEFAULT: "#F2EFE9",
          dim: "#B9B5AD",
          mute: "#7D7A74",
        },
        volt: {
          DEFAULT: "#FF5B1F",
          hot: "#FF7A3D",
          deep: "#D9400A",
        },
      },
      fontFamily: {
        display: ['"Anton"', "Impact", "sans-serif"],
        sans: ['"Inter Tight"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      fontSize: {
        mega: ["clamp(3.6rem, 13vw, 13.5rem)", { lineHeight: "0.86", letterSpacing: "-0.01em" }],
        giant: ["clamp(2.8rem, 8.5vw, 8.5rem)", { lineHeight: "0.9", letterSpacing: "-0.005em" }],
      },
      transitionTimingFunction: {
        expo: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};
