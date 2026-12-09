"use client";

import { ArrowLeftRight, ChevronDown, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

import { Specimen } from "@/components/fonts/specimen";
import { useLibrary } from "@/components/shell/library-context";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/** Try this family against anything else in the library, heading + body */
export function Pairing({ family }: { family: { id: string; name: string; categoryId: string | null; primaryFileId: string | null } }) {
  const lib = useLibrary();
  const others = lib.families.filter((f) => f.id !== family.id);

  // Opposites attract: suggest families from a different category first
  const suggested = useMemo(
    () => [...others].sort((a, b) => Number(a.categoryId === family.categoryId) - Number(b.categoryId === family.categoryId)),
    [others, family.categoryId]
  );
  const [partnerId, setPartnerId] = useState<string | null>(suggested[0]?.id ?? null);
  const [swapped, setSwapped] = useState(false);
  const partner = others.find((f) => f.id === partnerId);

  if (!others.length)
    return (
      <div className="rounded-3xl border border-dashed border-line-strong px-6 py-16 text-center text-muted">
        Add a few more fonts and you can try pairings here.
      </div>
    );

  const self = { id: family.id, name: family.name, fileId: family.primaryFileId };
  const other = { id: partner?.id, name: partner?.name ?? "", fileId: partner?.primaryFileId ?? null };
  const [heading, body] = swapped ? [other, self] : [self, other];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Pair with</span>
        <PartnerPicker value={partnerId} onChange={setPartnerId} options={suggested} />
        <button
          onClick={() => setSwapped((s) => !s)}
          className="flex h-10 items-center gap-2 rounded-full border border-line bg-card px-4 text-ink-soft transition hover:text-ink"
        >
          <ArrowLeftRight className="size-4" /> Swap roles
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.article
          key={`${heading.id}-${body.id}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          className="grid gap-10 rounded-[2rem] border border-line bg-card p-8 shadow-soft sm:p-12 lg:grid-cols-[1.1fr_1fr]"
        >
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-muted uppercase">{heading.name} · heading</p>
            <Specimen fileId={heading.fileId} eager className="text-5xl leading-[1.02] sm:text-6xl">
              Small studio, big ideas
            </Specimen>
            <Specimen fileId={body.fileId} eager className="mt-6 text-lg text-ink-soft">
              Crafted slowly, with care.
            </Specimen>
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-muted uppercase">{body.name} · body</p>
            <Specimen fileId={body.fileId} eager className="space-y-4 text-[17px] leading-relaxed text-ink-soft">
              <p>
                Good typography is invisible until it isn&apos;t. The right pairing gives a page its rhythm — one voice to
                call out, another to settle in and tell the story.
              </p>
              <p>
                Try a few. Notice which combinations feel like a conversation, and which feel like two people talking over
                each other.
              </p>
            </Specimen>
          </div>
        </motion.article>
      </AnimatePresence>
    </div>
  );
}

function PartnerPicker({
  value,
  onChange,
  options
}: {
  value: string | null;
  onChange: (id: string) => void;
  options: { id: string; name: string; primaryFileId: string | null }[];
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const current = options.find((o) => o.id === value);
  const filtered = options.filter((o) => o.name.toLowerCase().includes(q.toLowerCase())).slice(0, 40);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="flex h-10 items-center gap-2 rounded-full border border-line bg-card px-4 font-medium transition hover:border-line-strong">
          {current?.name ?? "Choose a font"} <ChevronDown className="size-4 text-muted" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-2">
        <label className="mb-1 flex items-center gap-2 rounded-xl bg-sunken px-3">
          <Search className="size-4 text-muted" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="h-9 w-full bg-transparent text-sm outline-none" />
        </label>
        <div className="max-h-72 overflow-y-auto scrollbar-thin">
          {filtered.map((o) => (
            <button
              key={o.id}
              onClick={() => {
                onChange(o.id);
                setOpen(false);
              }}
              className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-hover", o.id === value && "bg-hover")}
            >
              <Specimen fileId={o.primaryFileId} className="w-10 text-xl">
                Aa
              </Specimen>
              <span className="truncate text-sm">{o.name}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
