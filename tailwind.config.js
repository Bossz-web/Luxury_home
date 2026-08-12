/**
 * PLUMB design system.
 *
 * The brand's premise is that a garment is defined by its measurements, not by
 * a gendered label. So the visual language is borrowed from the place those
 * measurements come from: the pattern-cutting table. Technical flats, dimension
 * lines, seam allowances, spec sheets.
 *
 * Colours are CSS custom properties (raw HSL channels, so Tailwind's
 * `<alpha-value>` syntax can apply opacity) defined in `app/globals.css`.
 *
 * PALETTE — cool, not warm. Pattern paper and drafting film are grey-blue;
 * the warm-cream-and-terracotta register belongs to a different kind of brand
 * and would fight the technical premise.
 *
 *   paper  #EDEEEC  the ground — pattern paper, faintly green-grey
 *   card   #F6F7F5  raised surfaces, one step up from the ground
 *   ink    #151719  type and flat outlines, near-black with a cool cast
 *   slate  #596169  secondary type, dimension lines, annotations
 *   rule   #C9CDC8  hairlines and the drafting grid
 *   chalk  #2F708E  the single accent — tailor's chalk blue, used only for
 *                   measurement data and interactive affordances
 *   thread #A24C34  reserved strictly for the "your size" marker and errors, so
 *                   the one warm value on the site always means exactly one
 *                   thing. Its lightness is set by contrast, not by taste — see
 *                   the note in `app/globals.css`.
 *
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./content/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.25rem",
        sm: "1.75rem",
        lg: "3rem",
      },
      screens: {
        "2xl": "1360px",
      },
    },
    extend: {
      colors: {
        paper: "hsl(var(--paper) / <alpha-value>)",
        card: "hsl(var(--card) / <alpha-value>)",
        ink: "hsl(var(--ink) / <alpha-value>)",
        slate: "hsl(var(--slate) / <alpha-value>)",
        rule: "hsl(var(--rule) / <alpha-value>)",
        chalk: "hsl(var(--chalk) / <alpha-value>)",
        thread: "hsl(var(--thread) / <alpha-value>)",
      },
      fontFamily: {
        /* Archivo — a grotesque with real width variation. Set very tight and
         * very large it reads as industrial signage rather than fashion. */
        display: ["var(--font-display)", "Helvetica Neue", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        /* Every measurement on the site is monospaced, so numbers align in a
         * column and read as data the way a spec sheet does. */
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        /* Display scale — tight leading, negative tracking, meant to be set
         * in uppercase at large sizes. */
        "display-sm": ["clamp(1.5rem, 1.2rem + 1.4vw, 2.125rem)", { lineHeight: "1.08", letterSpacing: "-0.02em" }],
        "display-md": ["clamp(2rem, 1.5rem + 2.4vw, 3.25rem)", { lineHeight: "1.02", letterSpacing: "-0.028em" }],
        "display-lg": ["clamp(2.75rem, 1.8rem + 4.6vw, 5.5rem)", { lineHeight: "0.94", letterSpacing: "-0.034em" }],
        "display-xl": ["clamp(3.5rem, 2rem + 7vw, 8rem)", { lineHeight: "0.9", letterSpacing: "-0.04em" }],
        /* Tracked caps for eyebrows and spec labels. */
        label: ["0.6875rem", { lineHeight: "1.3", letterSpacing: "0.16em" }],
        "label-lg": ["0.8125rem", { lineHeight: "1.3", letterSpacing: "0.12em" }],
        /* Tabular figures for measurement tables. */
        spec: ["0.8125rem", { lineHeight: "1.5", letterSpacing: "0.01em" }],
      },
      maxWidth: {
        prose: "64ch",
      },
      borderRadius: {
        /* Near-zero radius throughout: a pattern piece has corners, not
         * rounded tabs. 2px keeps it from looking like an unstyled default. */
        xs: "2px",
      },
      transitionTimingFunction: {
        draft: "cubic-bezier(0.2, 0.6, 0.1, 1)",
      },
      keyframes: {
        "rise-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-in": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        /* The dimension line on a technical flat draws itself in — the one
         * piece of motion that is actually about the subject. */
        "draw-line": {
          from: { transform: "scaleX(0)" },
          to: { transform: "scaleX(1)" },
        },
        "toast-in": {
          from: { opacity: "0", transform: "translateY(0.5rem)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "rise-in": "rise-in 0.5s cubic-bezier(0.2, 0.6, 0.1, 1) both",
        "fade-in": "fade-in 0.28s ease-out both",
        "slide-in": "slide-in 0.32s cubic-bezier(0.2, 0.6, 0.1, 1) both",
        "draw-line": "draw-line 0.6s cubic-bezier(0.2, 0.6, 0.1, 1) both",
        "toast-in": "toast-in 0.24s cubic-bezier(0.2, 0.6, 0.1, 1) both",
      },
    },
  },
  plugins: [],
};
