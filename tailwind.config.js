/** @type {import('tailwindcss').Config} */

// Every color here resolves to a semantic CSS custom property defined in
// src/ui/styles.css. Components must never reference primitive ramp values
// (brand-600, neutral-200, ...) directly -- that is what makes theming possible.
const semantic = {
  canvas: 'var(--ds-bg-canvas)',
  surface: {
    DEFAULT: 'var(--ds-bg-surface)',
    subtle: 'var(--ds-bg-subtle)',
    muted: 'var(--ds-bg-muted)',
  },
  inverse: {
    DEFAULT: 'var(--ds-bg-inverse)',
    subtle: 'var(--ds-bg-inverse-subtle)',
  },
  fg: {
    DEFAULT: 'var(--ds-fg-default)',
    strong: 'var(--ds-fg-strong)',
    muted: 'var(--ds-fg-muted)',
    subtle: 'var(--ds-fg-subtle)',
    'on-accent': 'var(--ds-fg-on-accent)',
    inverse: 'var(--ds-fg-inverse)',
  },
  line: {
    DEFAULT: 'var(--ds-border-default)',
    subtle: 'var(--ds-border-subtle)',
    strong: 'var(--ds-border-strong)',
    inverse: 'var(--ds-border-inverse)',
  },
  accent: {
    DEFAULT: 'var(--ds-accent)',
    hover: 'var(--ds-accent-hover)',
    active: 'var(--ds-accent-active)',
    subtle: 'var(--ds-accent-subtle)',
    border: 'var(--ds-accent-border)',
    fg: 'var(--ds-accent-fg)',
    'on-subtle': 'var(--ds-accent-on-subtle)',
  },
  success: {
    DEFAULT: 'var(--ds-success)',
    hover: 'var(--ds-success-hover)',
    subtle: 'var(--ds-success-subtle)',
    border: 'var(--ds-success-border)',
    fg: 'var(--ds-success-fg)',
    'on-subtle': 'var(--ds-success-on-subtle)',
  },
  danger: {
    DEFAULT: 'var(--ds-danger)',
    hover: 'var(--ds-danger-hover)',
    subtle: 'var(--ds-danger-subtle)',
    border: 'var(--ds-danger-border)',
    fg: 'var(--ds-danger-fg)',
    'on-subtle': 'var(--ds-danger-on-subtle)',
  },
  warning: {
    DEFAULT: 'var(--ds-warning)',
    hover: 'var(--ds-warning-hover)',
    subtle: 'var(--ds-warning-subtle)',
    border: 'var(--ds-warning-border)',
    fg: 'var(--ds-warning-fg)',
    'on-subtle': 'var(--ds-warning-on-subtle)',
  },
  info: {
    DEFAULT: 'var(--ds-info)',
    hover: 'var(--ds-info-hover)',
    subtle: 'var(--ds-info-subtle)',
    border: 'var(--ds-info-border)',
    fg: 'var(--ds-info-fg)',
    'on-subtle': 'var(--ds-info-on-subtle)',
  },

  /* -- Theme-independent families (see styles.css) ----------------------------
     Deliberately do not flip with data-ds-theme.                         */
  dark: {
    DEFAULT: 'var(--ds-bg-on-dark)',
    muted: 'var(--ds-bg-on-dark-muted)',
    track: 'var(--ds-bg-on-dark-track)',
  },
  'on-dark': {
    DEFAULT: 'var(--ds-fg-on-dark)',
    muted: 'var(--ds-fg-on-dark-muted)',
    subtle: 'var(--ds-fg-on-dark-subtle)',
  },
  'line-dark': {
    DEFAULT: 'var(--ds-border-on-dark)',
    accent: 'var(--ds-accent-on-dark-border)',
  },
  'accent-dark': {
    DEFAULT: 'var(--ds-accent-on-dark)',
    hover: 'var(--ds-accent-on-dark-hover)',
    surface: 'var(--ds-accent-on-dark-surface)',
    fg: 'var(--ds-accent-on-dark-fg)',
    border: 'var(--ds-accent-on-dark-border)',
  },
  'success-dark': 'var(--ds-success-on-dark)',
  'info-dark': 'var(--ds-info-on-dark)',
  accentAlt: 'var(--ds-accent-alt)',

  /* Translucent overlays -- Tailwind v3 cannot do opacity modifiers on var() */
  overlay: {
    accent: 'var(--ds-overlay-accent)',
    inset: 'var(--ds-overlay-inset)',
    track: 'var(--ds-overlay-track)',
  },
};

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: semantic,
      fontFamily: {
        sans: 'var(--ds-font-sans)',
        mono: 'var(--ds-font-mono)',
      },
      fontSize: {
        '2xs': ['var(--ds-text-2xs)', { lineHeight: '1rem' }],
        xs: ['var(--ds-text-xs)', { lineHeight: '1rem' }],
        sm: ['var(--ds-text-sm)', { lineHeight: '1.25rem' }],
        base: ['var(--ds-text-base)', { lineHeight: '1.5rem' }],
        lg: ['var(--ds-text-lg)', { lineHeight: '1.75rem' }],
        xl: ['var(--ds-text-xl)', { lineHeight: '1.75rem' }],
        '2xl': ['var(--ds-text-2xl)', { lineHeight: '2rem' }],
      },
      borderRadius: {
        none: 'var(--ds-radius-none)',
        sm: 'var(--ds-radius-sm)',
        DEFAULT: 'var(--ds-radius-sm)',
        md: 'var(--ds-radius-md)',
        lg: 'var(--ds-radius-lg)',
        xl: 'var(--ds-radius-xl)',
        '2xl': 'var(--ds-radius-2xl)',
        '3xl': 'var(--ds-radius-3xl)',
        full: 'var(--ds-radius-full)',
      },
      boxShadow: {
        xs: 'var(--ds-shadow-xs)',
        sm: 'var(--ds-shadow-sm)',
        DEFAULT: 'var(--ds-shadow-md)',
        md: 'var(--ds-shadow-md)',
        lg: 'var(--ds-shadow-lg)',
        panel: 'var(--ds-shadow-panel)',
      },
      spacing: {
        1: 'var(--ds-space-1)',
        2: 'var(--ds-space-2)',
        3: 'var(--ds-space-3)',
        4: 'var(--ds-space-4)',
        5: 'var(--ds-space-5)',
        6: 'var(--ds-space-6)',
        8: 'var(--ds-space-8)',
      },
    },
  },
  plugins: [],
}
