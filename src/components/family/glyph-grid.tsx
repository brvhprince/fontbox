"use client";

import { Check } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

import { loadFontFile } from "@/components/fonts/specimen";
import { fontFamilyFor } from "@/lib/utils";

export function GlyphGrid({ fileId, variation }: { fileId: string; variation?: string }) {
  const [data, setData] = useState<{ codepoints: number[]; total: number } | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    setData(null);
    loadFontFile(fileId);
    fetch(`/api/files/${fileId}/glyphs`)
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setData(d);
        setActive(d.codepoints.find((c: number) => c === 0x61) ?? d.codepoints[0] ?? null);
      });
    return () => {
      alive = false;
    };
  }, [fileId]);

  if (!data)
    return (
      <div className="grid gap-2 [grid-template-columns:repeat(auto-fill,minmax(64px,1fr))]">
        {Array.from({ length: 48 }).map((_, i) => (
          <div key={i} className="skeleton aspect-square rounded-2xl" />
        ))}
      </div>
    );

  const style = { fontFamily: fontFamilyFor(fileId), fontVariationSettings: variation };
  const copy = (cp: number) => {
    navigator.clipboard?.writeText(String.fromCodePoint(cp));
    setCopied(cp);
    setTimeout(() => setCopied((c) => (c === cp ? null : c)), 1200);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div>
        <p className="mb-3 text-sm text-muted">
          {data.total.toLocaleString()} characters{data.codepoints.length >= 2000 && ` · showing the first ${data.codepoints.length}`} · click to copy
        </p>
        <div className="grid gap-1.5 [grid-template-columns:repeat(auto-fill,minmax(60px,1fr))]">
          {data.codepoints.map((cp) => (
            <button
              key={cp}
              onMouseEnter={() => setActive(cp)}
              onFocus={() => setActive(cp)}
              onClick={() => copy(cp)}
              className="relative grid aspect-square place-items-center rounded-2xl border border-transparent bg-sunken/50 text-2xl transition duration-200 hover:z-10 hover:scale-110 hover:border-line hover:bg-card hover:shadow-lift"
              style={style}
              title={`U+${cp.toString(16).toUpperCase().padStart(4, "0")}`}
            >
              {String.fromCodePoint(cp)}
              <AnimatePresence>
                {copied === cp && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 grid place-items-center rounded-2xl bg-accent text-accent-ink"
                  >
                    <Check className="size-5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>
      </div>
      {active !== null && (
        <div className="sticky top-6 hidden h-fit rounded-3xl border border-line bg-card p-5 shadow-soft lg:block">
          <motion.div key={active} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="grid aspect-square place-items-center rounded-2xl bg-sunken/50 text-[140px] leading-none" style={style}>
            {String.fromCodePoint(active)}
          </motion.div>
          <p className="mt-4 font-mono text-sm text-ink-soft">U+{active.toString(16).toUpperCase().padStart(4, "0")}</p>
          <p className="text-xs text-muted">Decimal {active}</p>
        </div>
      )}
    </div>
  );
}
