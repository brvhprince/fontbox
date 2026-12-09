import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

export const plural = (n: number, word: string, pluralWord = `${word}s`) =>
  `${n} ${n === 1 ? word : pluralWord}`;

export const WEIGHT_NAMES: Record<number, string> = {
  100: "Thin",
  200: "Extra Light",
  300: "Light",
  400: "Regular",
  500: "Medium",
  600: "Semibold",
  700: "Bold",
  800: "Extra Bold",
  900: "Black"
};

export const weightName = (w: number) => WEIGHT_NAMES[Math.round(w / 100) * 100] ?? String(w);

/** CSS font-family for a stored font file (see <FontFaces />) */
export const fontFamilyFor = (fileId: string) => `"fb-${fileId}", system-ui, sans-serif`;

type StyleFile = { weight: number; italic: boolean; style: string; format: string; axes?: unknown[] };

/** Files with the same style in different formats (TTF + WOFF2…) are one style to a human */
export const styleKey = (f: { style: string; weight: number; italic: boolean }) =>
  `${f.style.toLowerCase()}|${f.weight}|${f.italic ? 1 : 0}`;

// Smallest first for on-screen previews; desktop formats first for "the file you'd install"
const PREVIEW_ORDER = ["woff2", "woff", "otf", "ttf"];
const INSTALL_ORDER = ["otf", "ttf", "woff2", "woff"];
const rank = (order: string[], format: string) => {
  const i = order.indexOf(format);
  return i === -1 ? order.length : i;
};

export type StyleGroup<T extends StyleFile> = {
  key: string;
  style: string;
  weight: number;
  italic: boolean;
  /** every format we have for this style, desktop formats first */
  files: T[];
  /** the lightest file, used to render previews */
  preview: T;
};

export function groupStyles<T extends StyleFile>(files: T[]): StyleGroup<T>[] {
  const groups = new Map<string, T[]>();
  for (const f of files) {
    const k = styleKey(f);
    groups.set(k, [...(groups.get(k) ?? []), f]);
  }
  return [...groups.entries()]
    .map(([key, list]) => ({
      key,
      style: list[0].style,
      weight: list[0].weight,
      italic: list[0].italic,
      files: [...list].sort((a, b) => rank(INSTALL_ORDER, a.format) - rank(INSTALL_ORDER, b.format)),
      preview: [...list].sort((a, b) => rank(PREVIEW_ORDER, a.format) - rank(PREVIEW_ORDER, b.format))[0]
    }))
    .sort((a, b) => Number(a.italic) - Number(b.italic) || a.weight - b.weight);
}

/** The file that best represents a family: upright, closest to Regular, lightest format */
export const pickPrimaryFile = <T extends StyleFile>(files: T[]): T | undefined =>
  groupStyles(files).sort((a, b) => score(a.preview) - score(b.preview))[0]?.preview;

const score = (f: StyleFile) => (f.italic ? 1000 : 0) + Math.abs(f.weight - 400) - (f.axes?.length ? 50 : 0);

export const relativeTime = (date: Date | string) => {
  const d = typeof date === "string" ? new Date(date) : date;
  const diff = (Date.now() - d.getTime()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60]
  ];
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  for (const [unit, secs] of units) {
    if (diff >= secs) return rtf.format(-Math.floor(diff / secs), unit);
  }
  return "just now";
};
