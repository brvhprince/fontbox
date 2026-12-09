export const SWATCHES = ["clay", "sage", "butter", "plum", "sky", "rose", "moss", "cocoa"] as const;
export type Swatch = (typeof SWATCHES)[number];

export const isSwatch = (v: string): v is Swatch => (SWATCHES as readonly string[]).includes(v);

/** Inline style vars so any element can be tinted by a swatch (see globals.css) */
export const swatchVars = (name: string) =>
  ({
    "--sw": `var(--sw-${isSwatch(name) ? name : "clay"})`
  }) as React.CSSProperties;

export const DEFAULT_CATEGORIES: { name: string; color: Swatch }[] = [
  { name: "Sans Serif", color: "sage" },
  { name: "Serif", color: "clay" },
  { name: "Display", color: "plum" },
  { name: "Script", color: "butter" },
  { name: "Monospace", color: "sky" }
];
