export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#050816",
        panel: "#0c1222",
        line: "#263148",
        brand: "#7c5cff",
        mint: "#3ddc97",
        coral: "#ff6b6b"
      },
      boxShadow: {
        glow: "0 24px 80px rgba(124,92,255,.24)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};
