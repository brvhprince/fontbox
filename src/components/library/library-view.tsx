"use client";

import { ArrowDownAZ, Clock, Grid2x2, Layers, List, Search, Shuffle, Sparkles, Type, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { usePreview } from "@/components/fonts/specimen";
import { useLibrary } from "@/components/shell/library-context";
import { useNavigate } from "@/components/shell/nav-progress";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { Chip, SwatchDot } from "@/components/ui/misc";
import { Slider } from "@/components/ui/slider";
import { UploadDropCard } from "@/components/upload/upload-manager";
import { cn, plural } from "@/lib/utils";

import { FamilyCard } from "./family-card";
import { WelcomeEmpty } from "./welcome";

const SAMPLES = [
  "The quick brown fox jumps over the lazy dog",
  "Hamburgefonstiv",
  "Sphinx of black quartz, judge my vow",
  "Aa Bb Cc 0123456789",
  "Good things take time ☕"
];

const SORTS = {
  newest: { label: "Newest first", icon: Clock },
  name: { label: "A → Z", icon: ArrowDownAZ },
  styles: { label: "Most styles", icon: Layers }
} as const;
type SortKey = keyof typeof SORTS;

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? "Up late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

export function LibraryView() {
  const lib = useLibrary();
  const params = useSearchParams();
  const navigate = useNavigate();
  const preview = usePreview();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [hello, setHello] = useState("Hello");
  useEffect(() => setHello(greeting()), []);

  const categoryId = params.get("category");
  const tagId = params.get("tag");
  const mode = params.get("view");

  const category = lib.categories.find((c) => c.id === categoryId);
  const tag = lib.tags.find((t) => t.id === tagId);
  const tagNames = useMemo(() => new Map(lib.tags.map((t) => [t.id, t.name.toLowerCase()])), [lib.tags]);

  const families = useMemo(() => {
    let list = lib.families;
    if (categoryId) list = list.filter((f) => f.categoryId === categoryId);
    if (tagId) list = list.filter((f) => f.tagIds.includes(tagId));
    if (mode === "favorites") list = list.filter((f) => f.favorite);
    if (mode === "recent") list = list.filter((f) => f.lastViewedAt);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.designer?.toLowerCase().includes(q) ||
          f.tagIds.some((t) => tagNames.get(t)?.includes(q))
      );
    }
    const sorted = [...list];
    if (mode === "recent") sorted.sort((a, b) => (b.lastViewedAt ?? "").localeCompare(a.lastViewedAt ?? ""));
    else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === "styles") sorted.sort((a, b) => b.styleCount - a.styleCount);
    return sorted;
  }, [lib.families, categoryId, tagId, mode, query, sort, tagNames]);

  if (lib.families.length === 0) return <WelcomeEmpty />;

  const title = category?.name ?? (tag ? `#${tag.name}` : mode === "favorites" ? "Favorites" : mode === "recent" ? "Recently viewed" : null);
  const firstName = lib.user.name?.split(" ")[0];
  const SortIcon = SORTS[sort].icon;

  const surprise = () => {
    const pick = lib.families[Math.floor(Math.random() * lib.families.length)];
    navigate(`/families/${pick.id}`);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-8 pb-24 sm:px-8 lg:pt-10">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          {title ? (
            <>
              <Link href="/" className="text-sm text-muted transition hover:text-ink">
                ← All fonts
              </Link>
              <h1 className="mt-1 flex items-center gap-3 font-display-soft text-4xl font-medium tracking-tight sm:text-5xl">
                {category && <SwatchDot color={category.color} className="size-4" />}
                {title}
              </h1>
            </>
          ) : (
            <>
              <p className="text-sm text-muted">
                {hello}
                {firstName ? `, ${firstName}` : ""} ✿
              </p>
              <h1 className="mt-1 font-display-soft text-4xl font-medium tracking-tight sm:text-5xl">Your type library</h1>
            </>
          )}
          <p className="mt-2 text-sm text-muted">
            {plural(families.length, "family", "families")}
            {!title && ` · ${lib.families.reduce((n, f) => n + f.styleCount, 0)} styles · ${plural(lib.projects.length, "project")}`}
          </p>
        </div>
        <button
          onClick={surprise}
          className="group flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm text-ink-soft shadow-soft transition hover:text-ink"
        >
          <Shuffle className="size-4 text-accent transition-transform duration-500 ease-spring group-hover:rotate-180" />
          Rediscover a font
        </button>
      </header>

      {/* toolbar */}
      <div className="sticky top-[57px] z-30 -mx-2 mb-6 rounded-[1.75rem] border border-line bg-card/85 p-2 shadow-soft backdrop-blur-xl lg:top-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-11 min-w-48 flex-1 items-center gap-2.5 rounded-full bg-sunken/70 px-4 focus-within:ring-2 focus-within:ring-accent/25">
            <Search className="size-4 shrink-0 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by name, designer or tag"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Clear">
                <X className="size-4 text-muted" />
              </button>
            )}
          </label>
          <label className="flex h-11 min-w-48 flex-[1.4] items-center gap-2.5 rounded-full bg-sunken/70 px-4 focus-within:ring-2 focus-within:ring-accent/25">
            <Type className="size-4 shrink-0 text-muted" />
            <input
              value={preview.text}
              onChange={(e) => preview.set({ text: e.target.value })}
              placeholder="Type something to preview…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            />
            <Menu>
              <MenuTrigger asChild>
                <button className="shrink-0 rounded-full p-1 text-muted transition hover:text-accent" aria-label="Sample phrases">
                  <Sparkles className="size-4" />
                </button>
              </MenuTrigger>
              <MenuContent className="w-72">
                {SAMPLES.map((s) => (
                  <MenuItem key={s} onSelect={() => preview.set({ text: s })}>
                    {s}
                  </MenuItem>
                ))}
                <MenuItem onSelect={() => preview.set({ text: "" })}>Show family names</MenuItem>
              </MenuContent>
            </Menu>
          </label>
          <div className="flex h-11 w-40 items-center gap-3 rounded-full bg-sunken/70 px-4">
            <span className="text-xs text-muted tabular-nums">{preview.size}px</span>
            <Slider value={preview.size} onValueChange={(size) => preview.set({ size })} min={14} max={120} label="Preview size" />
          </div>
          <Menu>
            <MenuTrigger asChild>
              <button className="flex h-11 items-center gap-2 rounded-full bg-sunken/70 px-4 text-sm text-ink-soft transition hover:text-ink">
                <SortIcon className="size-4" />
                <span className="hidden sm:inline">{SORTS[sort].label}</span>
              </button>
            </MenuTrigger>
            <MenuContent>
              {(Object.keys(SORTS) as SortKey[]).map((k) => {
                const Icon = SORTS[k].icon;
                return (
                  <MenuItem key={k} onSelect={() => setSort(k)}>
                    <Icon /> {SORTS[k].label}
                  </MenuItem>
                );
              })}
            </MenuContent>
          </Menu>
          <div className="flex h-11 items-center rounded-full bg-sunken/70 p-1">
            {(["grid", "list"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn("relative grid size-9 place-items-center rounded-full transition", view === v ? "text-ink" : "text-muted hover:text-ink")}
                aria-label={`${v} view`}
              >
                {view === v && <motion.span layoutId="view-pill" className="absolute inset-0 rounded-full bg-card shadow-soft" />}
                <span className="relative">{v === "grid" ? <Grid2x2 className="size-4" /> : <List className="size-4" />}</span>
              </button>
            ))}
          </div>
        </div>
        {!title && lib.categories.length > 0 && (
          <div className="mt-2 flex gap-1.5 overflow-x-auto px-1 pb-0.5 scrollbar-thin">
            {lib.categories.map((c) => (
              <Link key={c.id} href={`/?category=${c.id}`}>
                <Chip color={c.color} className="h-7 cursor-pointer px-3 transition hover:brightness-95">
                  {c.name}
                </Chip>
              </Link>
            ))}
          </div>
        )}
      </div>

      {families.length === 0 ? (
        <EmptyFilter query={query} mode={mode} />
      ) : (
        <motion.div
          layout
          className={cn(view === "grid" ? "grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))]" : "flex flex-col gap-1")}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {families.map((f, i) => (
              <motion.div
                key={f.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: Math.min(i, 12) * 0.03 } }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
              >
                <FamilyCard family={f} previewText={preview.text} size={view === "grid" ? preview.size : Math.min(preview.size, 56)} view={view} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {!title && !query && <UploadDropCard className="mt-10" />}
    </div>
  );
}

function EmptyFilter({ query, mode }: { query: string; mode: string | null }) {
  return (
    <div className="grid place-items-center rounded-3xl border border-dashed border-line-strong px-6 py-20 text-center">
      <p className="font-display-soft text-2xl">
        {query ? `No “${query}” here` : mode === "favorites" ? "No favorites yet" : mode === "recent" ? "Nothing viewed yet" : "Nothing here yet"}
      </p>
      <p className="mt-2 max-w-sm text-sm text-muted">
        {query
          ? "If you don't see it, you probably don't have it — drop the file in when you download it."
          : mode === "favorites"
            ? "Tap the little heart on any font you love and it'll live here."
            : "Fonts you open will show up here, so you can find your way back."}
      </p>
    </div>
  );
}
