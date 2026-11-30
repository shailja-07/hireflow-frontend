
/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",

  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {
      colors: {
        primary: "#2563EB",
        "primary-hover": "#1D4ED8",
        "primary-container": "#DBE1FF",
        "on-primary": "#FFFFFF",

        sidebar: "#111827",
        "on-sidebar": "#F8FAFC",
        "sidebar-muted": "#94A3B8",
        "sidebar-hover": "#1F2937",

        background: "#F8FAFC",
        "on-background": "#0F172A",

        surface: "#FFFFFF",
        "on-surface": "#0F172A",
        "surface-subtle": "#F1F5F9",
        "on-surface-subtle": "#475569",

        "secondary-text": "#64748B",
        border: "#E2E8F0",

        accent: "#7C3AED",
        "accent-container": "#F7EDFF",

        success: "#16A34A",
        "success-container": "#DCFCE7",
        "on-success-container": "#14532D",

        warning: "#D97706",
        "warning-container": "#FEF3C7",
        "on-warning-container": "#78350F",

        danger: "#DC2626",
        "danger-container": "#FEE2E2",
        "on-danger-container": "#7F1D1D",
      },

      fontFamily: {
        display: ["Inter", "sans-serif"],
        headline: ["Inter", "sans-serif"],
        title: ["Inter", "sans-serif"],
        body: ["Inter", "sans-serif"],
        label: ["Inter", "sans-serif"],
        mono: ["Source Code Pro", "monospace"],
      },

      fontSize: {
        "display-md": [
          "30px",
          {
            lineHeight: "36px",
            letterSpacing: "-0.5px",
            fontWeight: "700",
          },
        ],

        "headline-lg": [
          "24px",
          {
            lineHeight: "32px",
            letterSpacing: "-0.4px",
            fontWeight: "600",
          },
        ],

        "headline-md": [
          "18px",
          {
            lineHeight: "26px",
            letterSpacing: "-0.2px",
            fontWeight: "600",
          },
        ],

        "title-md": [
          "15px",
          {
            lineHeight: "22px",
            fontWeight: "600",
          },
        ],

        "body-md": ["14px", { lineHeight: "20px" }],
        "body-sm": ["13px", { lineHeight: "18px" }],
        "label-lg": ["14px", { lineHeight: "20px", fontWeight: "500" }],
        "label-md": ["12px", { lineHeight: "16px", fontWeight: "500" }],
        "label-sm": ["11px", { lineHeight: "14px", fontWeight: "600" }],
      },

      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
      },

      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "32px",
        "page-margin": "24px",
      },

      boxShadow: {
        card: "0 1px 3px rgba(15, 23, 42, 0.06)",
        elevated: "0 8px 24px rgba(15, 23, 42, 0.08)",
      },

      transitionDuration: {
        "state-change": "120ms",
        "surface-enter": "220ms",
        "surface-exit": "150ms",
      },
    },
  },

  plugins: [],
};
