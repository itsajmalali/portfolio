/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
    "../admin/src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ['"Libre Baskerville"', "Georgia", '"Times New Roman"', "serif"],
        serif: ['"Libre Baskerville"', "Georgia", '"Times New Roman"', "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        canvas: "#F8F7F3",
        paper: "#FFFFFF",
        ink: {
          DEFAULT: "#202C3B",
          secondary: "#526071",
          muted: "#6B7785",
        },
        brand: {
          DEFAULT: "#294F78",
          hover: "#1F3E60",
          soft: "#E8EEF5",
        },
        tint: {
          blue: "#E8EEF5",
          sage: "#E9EFE9",
          lilac: "#F2EAF2",
        },
        hairline: "#E3E0D7",
      },
      boxShadow: {
        editorial: "0 1px 2px rgba(32, 44, 59, 0.04), 0 8px 24px -12px rgba(32, 44, 59, 0.08)",
        "editorial-hover": "0 2px 6px rgba(32, 44, 59, 0.05), 0 18px 36px -18px rgba(41, 79, 120, 0.16)",
        subtle: "0 1px 2px rgba(32, 44, 59, 0.04)",
      },
      backgroundImage: {
        "editorial-grid":
          "linear-gradient(to right, rgba(32, 44, 59, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(32, 44, 59, 0.04) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};
