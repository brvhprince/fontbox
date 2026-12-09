import { describe, expect, it } from "vitest";

import { detectFormat, FontParseError, parseFont, suggestCategory } from "./parse";

const bytes = (...b: number[]) => Buffer.from([...b, 0, 0, 0, 0]);
const ascii = (s: string) => Buffer.concat([Buffer.from(s, "latin1"), Buffer.alloc(4)]);

describe("detectFormat", () => {
  it("recognises font signatures", () => {
    expect(detectFormat(bytes(0, 1, 0, 0))?.format).toBe("ttf");
    expect(detectFormat(ascii("OTTO"))?.format).toBe("otf");
    expect(detectFormat(ascii("wOFF"))?.format).toBe("woff");
    expect(detectFormat(ascii("wOF2"))?.format).toBe("woff2");
    expect(detectFormat(ascii("ttcf"))?.format).toBe("ttc");
  });

  it("rejects things that aren't fonts", () => {
    expect(detectFormat(ascii("%PDF"))).toBeUndefined();
    expect(detectFormat(ascii("PK\u0003\u0004"))).toBeUndefined();
  });
});

describe("parseFont", () => {
  it("explains unsupported files", () => {
    expect(() => parseFont(ascii("GIF8"))).toThrow(FontParseError);
    expect(() => parseFont(ascii("ttcf"))).toThrow(/collections/i);
  });
});

describe("suggestCategory", () => {
  const font = (extra: Record<string, unknown> = {}) => ({ "OS/2": {}, post: {}, ...extra }) as never;

  it("uses the name when it's obvious", () => {
    expect(suggestCategory(font(), "JetBrains Mono Regular")).toBe("Monospace");
    expect(suggestCategory(font(), "Dancing Script Bold")).toBe("Script");
    expect(suggestCategory(font(), "Work Sans Medium")).toBe("Sans Serif");
    expect(suggestCategory(font(), "Roboto Slab")).toBe("Serif");
  });

  it("falls back to the font's own classification", () => {
    expect(suggestCategory(font({ post: { isFixedPitch: 1 } }), "Whatever")).toBe("Monospace");
    expect(suggestCategory(font({ "OS/2": { panose: [2, 11] } }), "Mystery")).toBe("Sans Serif");
    expect(suggestCategory(font({ "OS/2": { panose: [2, 4] } }), "Mystery")).toBe("Serif");
    expect(suggestCategory(font({ "OS/2": { sFamilyClass: 10 << 8 } }), "Mystery")).toBe("Script");
    expect(suggestCategory(font(), "Mystery")).toBeNull();
  });
});
