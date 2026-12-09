import { describe, expect, it } from "vitest";

import { formatBytes, groupStyles, pickPrimaryFile, weightName } from "./utils";

const f = (id: string, weight: number, italic: boolean, style: string, format = "ttf") => ({ id, weight, italic, style, format });

describe("groupStyles", () => {
  it("treats the same style in several formats as one style", () => {
    const groups = groupStyles([
      f("ttf", 300, false, "Light", "ttf"),
      f("woff2", 300, false, "Light", "woff2"),
      f("otf", 300, false, "Light", "otf"),
      f("bold", 700, false, "Bold", "woff")
    ]);
    expect(groups).toHaveLength(2);
    expect(groups[0].preview.id).toBe("woff2"); // lightest for previews
    expect(groups[0].files.map((x) => x.id)).toEqual(["otf", "ttf", "woff2"]); // desktop first
  });

  it("previews a family with its lightest Regular file", () => {
    expect(pickPrimaryFile([f("r-ttf", 400, false, "Regular"), f("r-woff2", 400, false, "Regular", "woff2")])?.id).toBe("r-woff2");
  });
});

describe("pickPrimaryFile", () => {
  it("prefers the upright style closest to Regular", () => {
    const files = [
      f("bold", 700, false, "Bold"),
      f("italic", 400, true, "Italic"),
      f("regular", 400, false, "Regular"),
      f("light", 300, false, "Light")
    ];
    expect(pickPrimaryFile(files)?.id).toBe("regular");
  });

  it("falls back to italics when that's all there is", () => {
    expect(pickPrimaryFile([f("i", 400, true, "Italic")])?.id).toBe("i");
    expect(pickPrimaryFile([])).toBeUndefined();
  });
});

describe("formatting", () => {
  it("names weights", () => {
    expect(weightName(400)).toBe("Regular");
    expect(weightName(650)).toBe("Bold");
    expect(weightName(950)).toBe("950");
  });

  it("formats sizes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatBytes(3.5 * 1024 * 1024)).toBe("3.5 MB");
  });
});
