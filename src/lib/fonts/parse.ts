import * as fontkit from "fontkit";

import type { VariationAxis } from "@/db/schema";

export class FontParseError extends Error {}

const FORMATS = [
  { magic: [0x00, 0x01, 0x00, 0x00], format: "ttf", mime: "font/ttf" },
  { magic: "true", format: "ttf", mime: "font/ttf" },
  { magic: "OTTO", format: "otf", mime: "font/otf" },
  { magic: "wOFF", format: "woff", mime: "font/woff" },
  { magic: "wOF2", format: "woff2", mime: "font/woff2" },
  { magic: "ttcf", format: "ttc", mime: "font/collection" }
] as const;

export const detectFormat = (buf: Buffer) =>
  FORMATS.find((f) =>
    typeof f.magic === "string"
      ? buf.subarray(0, 4).toString("latin1") === f.magic
      : f.magic.every((b, i) => buf[i] === b)
  );

export interface ParsedFont {
  family: string;
  style: string;
  fullName: string | null;
  postscriptName: string | null;
  weight: number;
  italic: boolean;
  format: string;
  mimeType: string;
  version: string | null;
  glyphCount: number;
  charCount: number;
  axes: VariationAxis[];
  designer: string | null;
  foundry: string | null;
  description: string | null;
  license: string | null;
  licenseUrl: string | null;
  designerUrl: string | null;
  vendorUrl: string | null;
  copyright: string | null;
  suggestedCategory: string | null;
}

// fontkit's typings are incomplete; we only touch well-known tables
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFont = fontkit.Font & Record<string, any>;

const clean = (v: unknown) => {
  if (typeof v !== "string") return null;
  const s = v.replace(/\0/g, "").trim();
  return s.length ? s : null;
};

const name = (font: AnyFont, key: string) => {
  try {
    return clean(font.getName(key, "en"));
  } catch {
    return null;
  }
};

export function parseFont(buffer: Buffer, fileName = ""): ParsedFont {
  const detected = detectFormat(buffer);
  if (!detected) throw new FontParseError("Not a font file we recognise (use TTF, OTF, WOFF or WOFF2).");
  if (detected.format === "ttc")
    throw new FontParseError("Font collections (.ttc) aren't supported — export the individual styles instead.");

  let font: AnyFont;
  try {
    font = fontkit.create(buffer) as AnyFont;
  } catch {
    throw new FontParseError("This font file looks damaged and couldn't be read.");
  }
  if (!font || "fonts" in font) throw new FontParseError("Font collections aren't supported.");

  const fallbackName = fileName.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
  const family = name(font, "preferredFamily") ?? clean(font.familyName) ?? clean(fallbackName) ?? "Untitled";
  const style = name(font, "preferredSubfamily") ?? clean(font.subfamilyName) ?? "Regular";

  const os2 = font["OS/2"] ?? {};
  let weight = Number(os2.usWeightClass) || 400;
  if (weight < 10) weight *= 100; // some old fonts use a 1–9 scale
  weight = Math.min(1000, Math.max(1, weight));

  const italic =
    Boolean(os2.fsSelection?.italic || os2.fsSelection?.oblique) ||
    (Number(font.italicAngle) || 0) !== 0 ||
    /italic|oblique/i.test(style);

  const rawAxes = (font.variationAxes ?? {}) as Record<string, { name?: string; min: number; max: number; default: number }>;
  const axes: VariationAxis[] = Object.entries(rawAxes).map(([tag, a]) => ({
    tag,
    name: clean(a.name) ?? tag,
    min: Number(a.min),
    max: Number(a.max),
    default: Number(a.default)
  }));

  let charCount = 0;
  try {
    charCount = font.characterSet?.length ?? 0;
  } catch {
    /* some fonts have broken cmaps */
  }

  return {
    family,
    style,
    fullName: clean(font.fullName),
    postscriptName: clean(font.postscriptName),
    weight,
    italic,
    format: detected.format,
    mimeType: detected.mime,
    version: clean(font.version),
    glyphCount: Number(font.numGlyphs) || 0,
    charCount,
    axes,
    designer: name(font, "designer"),
    foundry: name(font, "manufacturer"),
    description: name(font, "description"),
    license: name(font, "license"),
    licenseUrl: name(font, "licenseURL"),
    designerUrl: name(font, "designerURL"),
    vendorUrl: name(font, "vendorURL"),
    copyright: name(font, "copyright"),
    suggestedCategory: suggestCategory(font, `${family} ${style}`)
  };
}

/** Best-effort classification from the font's own metadata + its name */
export function suggestCategory(font: AnyFont, label: string): string | null {
  const n = label.toLowerCase();
  if (font.post?.isFixedPitch || /\b(mono|code|console|typewriter)\b/.test(n)) return "Monospace";
  if (/\b(script|hand|brush|marker|signature|calligraph)/.test(n)) return "Script";
  if (/\b(display|poster|deco|stencil|headline)\b/.test(n)) return "Display";
  if (/\b(sans|grotesk|grotesque|gothic)\b/.test(n)) return "Sans Serif";
  if (/\b(serif|slab|antiqua|garamond|roman)\b/.test(n)) return "Serif";

  const os2 = font["OS/2"] ?? {};
  const panose: number[] = os2.panose ?? [];
  if (panose[0] === 3) return "Script";
  if (panose[0] === 4) return "Display";
  if (panose[0] === 2) {
    if (panose[1] >= 11 && panose[1] <= 13) return "Sans Serif";
    if (panose[1] >= 2 && panose[1] <= 10) return "Serif";
  }

  const cls = (Number(os2.sFamilyClass) || 0) >> 8;
  if ([1, 2, 3, 4, 5, 7].includes(cls)) return "Serif";
  if (cls === 8) return "Sans Serif";
  if (cls === 9) return "Display";
  if (cls === 10) return "Script";
  return null;
}

/** Unicode code points the font actually covers (for the glyph browser) */
export function listCodepoints(buffer: Buffer, limit = 2000): number[] {
  const font = fontkit.create(buffer) as AnyFont;
  const set: number[] = [...(font.characterSet ?? [])]
    .filter((cp) => cp > 32 && !(cp >= 0x7f && cp <= 0xa0) && !(cp >= 0xe000 && cp <= 0xf8ff))
    .sort((a, b) => a - b);
  return set.slice(0, limit);
}
