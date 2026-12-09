"use client";

import { Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useOptimistic, useRef, useState, useTransition } from "react";

import { useLibrary } from "@/components/shell/library-context";
import { setFamilyTags } from "@/lib/actions/library";

export function TagEditor({ familyId, tags }: { familyId: string; tags: string[] }) {
  const lib = useLibrary();
  const [optimistic, setOptimistic] = useOptimistic(tags);
  const [, start] = useTransition();
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const save = (next: string[]) =>
    start(async () => {
      setOptimistic(next);
      await setFamilyTags(familyId, next);
    });

  const add = (raw: string) => {
    const name = raw.trim().replace(/^#/, "");
    setValue("");
    if (!name || optimistic.some((t) => t.toLowerCase() === name.toLowerCase())) return;
    save([...optimistic, name]);
  };

  const suggestions = lib.tags
    .map((t) => t.name)
    .filter((n) => !optimistic.some((t) => t.toLowerCase() === n.toLowerCase()))
    .filter((n) => n.toLowerCase().includes(value.toLowerCase()))
    .slice(0, 8);

  return (
    <div className="relative">
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-card p-1.5 transition focus-within:border-accent/60 focus-within:ring-4 focus-within:ring-accent/10"
      >
        <AnimatePresence initial={false}>
          {optimistic.map((t) => (
            <motion.span
              key={t}
              layout
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              className="inline-flex h-7 items-center gap-1 rounded-full bg-accent-soft pr-1 pl-2.5 text-xs font-medium text-accent-strong"
            >
              #{t}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  save(optimistic.filter((x) => x !== t));
                }}
                className="grid size-5 place-items-center rounded-full transition hover:bg-accent/15"
                aria-label={`Remove ${t}`}
              >
                <X className="size-3" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value.replace(",", ""))}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(value);
            } else if (e.key === "Backspace" && !value && optimistic.length) {
              save(optimistic.slice(0, -1));
            }
          }}
          placeholder={optimistic.length ? "" : "cozy, wedding, techy…"}
          className="h-7 min-w-24 flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-muted/70"
        />
      </div>
      <AnimatePresence>
        {focused && (value || suggestions.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute inset-x-0 top-full z-20 mt-1.5 rounded-2xl border border-line bg-card p-1.5 shadow-pop"
          >
            {value && !suggestions.some((s) => s.toLowerCase() === value.toLowerCase()) && (
              <button onMouseDown={() => add(value)} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-hover">
                <Plus className="size-3.5 text-accent" /> Create <strong>#{value}</strong>
              </button>
            )}
            {suggestions.map((s) => (
              <button key={s} onMouseDown={() => add(s)} className="block w-full rounded-xl px-3 py-2 text-left text-sm text-ink-soft hover:bg-hover hover:text-ink">
                #{s}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
