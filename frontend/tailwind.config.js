export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1B6B3A",
        secondary: "#F4A124",
        accent: "#00C897",
        dark: "#0F1A12",
        surface: "#F8FAF8"
      },
      fontFamily: {
        heading: ["Clash Display", "DM Sans", "sans-serif"],
        body: ["DM Sans", "sans-serif"]
      },
      boxShadow: {
        soft: "0 18px 50px rgba(15, 26, 18, 0.12)"
      }
    }
  },
  plugins: []
};
