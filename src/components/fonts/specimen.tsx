"use client";

import { useInView } from "motion/react";
import { createContext, useContext, useEffect, useRef, useState } from "react";

import { cn, fontFamilyFor } from "@/lib/utils";

/* ------------------------------------------------------------------ *
 * Fonts are registered lazily with the FontFace API the first time a
 * specimen scrolls into view, so a library of hundreds of families
 * only downloads what you're actually looking at.
 * ------------------------------------------------------------------ */

const registry = new Map<string, Promise<boolean>>();

export function loadFontFile(fileId: string): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  let pending = registry.get(fileId);
  if (!pending) {
    const face = new FontFace(`fb-${fileId}`, `url(/api/files/${fileId})`, { display: "swap" });
    pending = face
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
        return true;
      })
      .catch(() => false);
    registry.set(fileId, pending);
  }
  return pending;
}

export function useFontFile(fileId: string | null | undefined, enabled = true) {
  const [state, setState] = useState<"idle" | "ready" | "error">("idle");
  useEffect(() => {
    if (!fileId || !enabled) return;
    let alive = true;
    loadFontFile(fileId).then((ok) => alive && setState(ok ? "ready" : "error"));
    return () => {
      alive = false;
    };
  }, [fileId, enabled]);
  return state;
}

type SpecimenProps = React.HTMLAttributes<HTMLElement> & {
  fileId: string | null | undefined;
  as?: React.ElementType;
  /** load immediately rather than when scrolled into view */
  eager?: boolean;
  variation?: string;
};

/** Text rendered in one of the user's fonts, fading in when the font is ready */
export function Specimen({ fileId, as: Tag = "div", eager, variation, className, style, children, ...rest }: SpecimenProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "200px" });
  const state = useFontFile(fileId, eager || inView);
  return (
    <Tag
      ref={ref}
      data-ready={!fileId || state !== "idle"}
      className={cn("specimen", className)}
      style={{
        ...style,
        fontFamily: fileId && state === "ready" ? fontFamilyFor(fileId) : undefined,
        fontVariationSettings: variation
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* ---------------- shared preview settings ---------------- */

type PreviewSettings = { text: string; size: number };
type PreviewCtx = PreviewSettings & { set: (patch: Partial<PreviewSettings>) => void };

const PreviewContext = createContext<PreviewCtx>({ text: "", size: 44, set: () => {} });

export function PreviewProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<PreviewSettings>({ text: "", size: 44 });
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("fontbox:preview") ?? "null");
      if (saved) setSettings((s) => ({ ...s, ...saved }));
    } catch {}
  }, []);
  const set = (patch: Partial<PreviewSettings>) =>
    setSettings((s) => {
      const next = { ...s, ...patch };
      localStorage.setItem("fontbox:preview", JSON.stringify(next));
      return next;
    });
  return <PreviewContext.Provider value={{ ...settings, set }}>{children}</PreviewContext.Provider>;
}

export const usePreview = () => useContext(PreviewContext);
