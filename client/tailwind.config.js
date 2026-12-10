// tailwind.config.js - Spaghetti Bytes design tokens
//
// The visual world is a building-block set drawn from the logo
// (client/public/logo.png): a putty baseplate, ink outlines, flat lacquered
// fills and a hard isometric extrusion. Colour roles are fixed:
//   - red is reserved for actions (links, buttons, the one thing to press);
//   - yellow, blue and green carry topics (see src/utils/topics.js);
//   - everything else is ink on putty (light) or chalk on charcoal (dark).
// Contrast pairs were checked against WCAG AA; notes next to each value.

const block = {
  red: '#D8494B',    // logo red: decoration only, white text on it is 4.2:1
  yellow: '#EAB73A', // ink text 9.1:1
  blue: '#3E94AD',   // ink text 4.8:1 (white would be 3.5:1: never use it)
  green: '#64A552',  // ink text 5.6:1
};

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  // dark: utilities follow the site's theme toggle (data-theme on <html>),
  // not the operating system's colour scheme
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        ink: '#1E1E16',
        putty: '#DFD9CB',
        chalk: '#E9E4D6',
        block,
      },
      fontFamily: {
        // Headings and labels: Archivo at its wide widths, like the lettering
        // on a toy box. Reading: Atkinson Hyperlegible Next. Code only: mono.
        display: ['"Archivo Variable"', 'Archivo', 'system-ui', 'sans-serif'],
        sans: ['"Atkinson Hyperlegible Next Variable"', '"Atkinson Hyperlegible Next"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        // The block extrusion: hard, no blur, down-right like the logo.
        // Its colour comes from --sb-extrude so dark mode can shade it.
        'block-sm': '2px 2px 0 0 var(--sb-extrude)',
        'block': '4px 4px 0 0 var(--sb-extrude)',
        'block-lg': '6px 6px 0 0 var(--sb-extrude)',
        // Legacy soft shadows, still used by pages not yet redesigned
        'soft': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'soft-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'soft-hover': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      },
      borderRadius: {
        // Blocks have the logo's slightly softened corners
        'block': '0.375rem',
        'soft': '0.5rem',
      },
      borderWidth: {
        // The outline weight of every block
        'block': '2px',
      },
      transitionTimingFunction: {
        // Exponential ease-out: a block settling onto the baseplate
        'snap': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      maxWidth: {
        // Reading measure for article bodies: ~65-70 characters at 18px.
        // (68ch would be ~95 characters: ch is the width of "0", which is
        // much wider than an average letter in Atkinson.)
        'measure': '38rem',
      },
    },
  },
  daisyui: {
    themes: [
      {
        light: {
          "primary": "#C94143",         // action fill; white text 4.9:1
          "primary-content": "#FFFFFF",
          "secondary": block.blue,
          "secondary-content": "#1E1E16",
          "accent": block.yellow,
          "accent-content": "#1E1E16",
          "neutral": "#1E1E16",
          "neutral-content": "#DFD9CB",
          "base-100": "#DFD9CB",        // putty baseplate; ink text 11.9:1
          "base-200": "#D3CCBC",        // ink 10.5:1, muted 5.7:1
          "base-300": "#C4BCAA",
          "base-content": "#1E1E16",
          "info": block.blue,
          "info-content": "#1E1E16",
          "success": block.green,
          "success-content": "#1E1E16",
          "warning": block.yellow,
          "warning-content": "#1E1E16",
          "error": "#B83230",           // white text 5.9:1
          "error-content": "#FFFFFF",
          "--rounded-box": "0.5rem",
          "--rounded-btn": "0.375rem",
          "--rounded-badge": "0.375rem",
          "--border-btn": "2px",
          "--animation-btn": "0.14s",
          "--btn-focus-scale": "1",
        },
      },
      {
        dark: {
          "primary": "#C94143",
          "primary-content": "#FFFFFF",
          "secondary": block.blue,
          "secondary-content": "#1E1E16",
          "accent": block.yellow,
          "accent-content": "#1E1E16",
          "neutral": "#0F0F0B",
          "neutral-content": "#E9E4D6",
          "base-100": "#1C1B16",        // charcoal baseplate; chalk text 13.6:1
          "base-200": "#24231C",        // chalk 12.4:1, muted 7.1:1
          "base-300": "#302E25",
          "base-content": "#E9E4D6",
          "info": block.blue,
          "info-content": "#1E1E16",
          "success": block.green,
          "success-content": "#1E1E16",
          "warning": block.yellow,
          "warning-content": "#1E1E16",
          "error": "#E06A66",
          "error-content": "#1E1E16",
          "--rounded-box": "0.5rem",
          "--rounded-btn": "0.375rem",
          "--rounded-badge": "0.375rem",
          "--border-btn": "2px",
          "--animation-btn": "0.14s",
          "--btn-focus-scale": "1",
        },
      },
    ],
  },
  plugins: [require("daisyui"), require("@tailwindcss/typography")],
};
