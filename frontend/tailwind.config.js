/** @type {import('tailwindcss').Config} */

// Colours come from CSS variables (see src/index.css) so the app can switch
// between the Lime, Dark and Light themes at runtime. Components are written
// against Tailwind's slate / sky / amber / emerald / rose scales:
//   slate -> neutrals (inverted in Light mode)
//   sky   -> the single accent colour
//   amber -> streaks and XP
const STOPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
const themed = (name) =>
  Object.fromEntries(STOPS.map((stop) => [stop, `rgb(var(--c-${name}-${stop}) / <alpha-value>)`]));
const single = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        slate: themed('slate'),
        sky: themed('sky'),
        amber: themed('amber'),
        emerald: themed('emerald'),
        rose: themed('rose'),
        brand: themed('sky'),
        // "white" is the high-contrast foreground: white in Lime/Dark, near-black in Light
        white: single('white'),
        ink: single('ink'),
        panel: single('panel'),
        glow: single('glow'),
        surface: {
          base: single('ink'),
          card: single('panel'),
          elevated: single('slate-900'),
          border: single('slate-800'),
        },
        // Legacy aliases still used by the Admin page
        cyber: {
          bg: single('ink'),
          darkCard: single('panel'),
          cyan: single('sky-400'),
          magenta: single('amber-400'),
          purple: single('sky-400'),
          yellow: single('amber-400'),
          neonGreen: single('emerald-400'),
        },
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
        '2xl': '1rem',
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(0, 0, 0, 0.4)',
        card: '0 1px 0 0 rgb(var(--c-white) / 0.03) inset, 0 12px 32px -16px rgba(0, 0, 0, 0.8)',
        elevated: '0 24px 64px -24px rgba(0, 0, 0, 0.9)',
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.6)',
        signal: '0 0 0 1px rgb(var(--c-glow) / 0.35), 0 8px 28px -10px rgb(var(--c-glow) / 0.45)',
      },
      backdropBlur: {
        xs: '2px',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'none' },
        },
        scan: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(300%)' },
        },
        blink: {
          '0%, 49%': { opacity: '1' },
          '50%, 100%': { opacity: '0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out both',
        scan: 'scan 1.4s cubic-bezier(0.65, 0, 0.35, 1) infinite',
        blink: 'blink 1s steps(1) infinite',
      },
    },
  },
  plugins: [],
};
