"use client";

import {
  AlignCenter,
  AlignLeft,
  ArrowLeft,
  Download,
  ExternalLink,
  FolderPlus,
  MoreHorizontal,
  RotateCcw,
  Trash2
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { Specimen, useFontFile, usePreview } from "@/components/fonts/specimen";
import { AddToProjectMenu, FavoriteButton } from "@/components/library/family-card";
import { Button, buttonClass } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { Chip } from "@/components/ui/misc";
import { Slider } from "@/components/ui/slider";
import { Tooltip } from "@/components/ui/tooltip";
import { deleteFamily, deleteFontFiles, markViewed } from "@/lib/actions/library";
import type { FamilyDetail } from "@/lib/queries";
import { cn, fontFamilyFor, formatBytes, groupStyles, pickPrimaryFile, type StyleGroup, weightName } from "@/lib/utils";

import { GlyphGrid } from "./glyph-grid";
import { OrganizePanel } from "./organize-panel";
import { Pairing } from "./pairing";

const MOODS = {
  paper: { label: "Paper", bg: "var(--card)", fg: "var(--ink)" },
  ink: { label: "Ink", bg: "#2a211c", fg: "#f6efe5" },
  clay: { label: "Clay", bg: "#c96a43", fg: "#fff6ee" },
  sage: { label: "Sage", bg: "#dde6d5", fg: "#2c3828" },
  butter: { label: "Butter", bg: "#f5e6b6", fg: "#3d3013" },
  sky: { label: "Sky", bg: "#d8e6f1", fg: "#1f3245" }
} as const;
type Mood = keyof typeof MOODS;

const TABS = ["Specimen", "Glyphs", "Styles", "Pairings", "About"] as const;
type Tab = (typeof TABS)[number];

const WATERFALL = [12, 16, 20, 28, 36, 48, 64, 80];

export function FamilyView({ family }: { family: FamilyDetail }) {
  const preview = usePreview();
  const groups = useMemo(() => groupStyles(family.files), [family.files]);
  const primary = pickPrimaryFile(family.files)!;
  // the selected style is tracked by its preview file (lightest format of that style)
  const [fileId, setFileId] = useState(primary.id);
  const file = family.files.find((f) => f.id === fileId) ?? primary;
  const [text, setText] = useState(preview.text || "The five boxing wizards jump quickly");
  const [size, setSize] = useState(88);
  const [mood, setMood] = useState<Mood>("paper");
  const [align, setAlign] = useState<"left" | "center">("left");
  const [tab, setTab] = useState<Tab>("Specimen");
  const [axes, setAxes] = useState<Record<string, number>>({});
  const fontState = useFontFile(file.id);

  useEffect(() => {
    markViewed(family.id);
  }, [family.id]);

  // reset axis positions when switching style
  useEffect(() => {
    setAxes(Object.fromEntries(file.axes.map((a) => [a.tag, a.default])));
  }, [file.id, file.axes]);

  const variation = useMemo(
    () => (file.axes.length ? Object.entries(axes).map(([t, v]) => `"${t}" ${v}`).join(", ") : undefined),
    [axes, file.axes.length]
  );

  const formats = [...new Set(family.files.map((f) => f.format.toUpperCase()))];
  const primaryFileId = primary.id;

  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-6 pb-24 sm:px-8 lg:pt-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link href="/" className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-sm text-muted transition hover:text-ink">
          <ArrowLeft className="size-4" /> Library
        </Link>
        <div className="flex items-center gap-1.5">
          <FavoriteButton familyId={family.id} favorite={family.favorite} className="size-10" />
          <AddToProjectMenu
            familyId={family.id}
            inProjects={family.projects.map((p) => p.id)}
            trigger={
              <button className={buttonClass("outline", "md")}>
                <FolderPlus /> <span className="hidden sm:inline">Add to project</span>
              </button>
            }
          />
          <a href={`/api/families/${family.id}/download`} className={buttonClass("primary", "md")}>
            <Download /> <span className="hidden sm:inline">Download</span>
          </a>
          <DangerMenu familyId={family.id} name={family.name} />
        </div>
      </div>

      {/* hero */}
      <header className="mb-8">
        <Specimen fileId={primaryFileId} eager as="h1" className="text-5xl leading-[1.02] tracking-tight break-words sm:text-7xl">
          {family.name}
        </Specimen>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          {family.designer && <span>by {family.designer}</span>}
          {family.foundry && family.foundry !== family.designer && <span className="text-muted">· {family.foundry}</span>}
          <span className="text-muted">·</span>
          <span className="text-muted">
            {groups.length} style{groups.length === 1 ? "" : "s"}
          </span>
          {formats.map((f) => (
            <Chip key={f}>{f}</Chip>
          ))}
          {family.files.some((f) => f.axes.length) && <Chip color="plum">Variable</Chip>}
        </div>
      </header>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          {/* stage */}
          <section
            className="relative overflow-hidden rounded-[2rem] border border-line shadow-soft transition-colors duration-500"
            style={{ background: MOODS[mood].bg, color: MOODS[mood].fg }}
          >
            <div className="flex flex-wrap items-center gap-2 border-b border-current/10 px-4 py-3 sm:px-6">
              <StylePicker groups={groups} value={file.id} onChange={setFileId} />
              <div className="ml-auto flex flex-wrap items-center gap-3">
                <div className="flex w-36 items-center gap-2.5">
                  <span className="w-9 text-xs tabular-nums opacity-60">{size}px</span>
                  <Slider value={size} onValueChange={setSize} min={16} max={220} label="Size" tone="current" />
                </div>
                <div className="flex rounded-full bg-current/[0.06] p-0.5">
                  {(["left", "center"] as const).map((a) => (
                    <button
                      key={a}
                      onClick={() => setAlign(a)}
                      className={cn("grid size-8 place-items-center rounded-full transition", align === a ? "bg-current/10" : "opacity-50 hover:opacity-100")}
                      aria-label={`Align ${a}`}
                    >
                      {a === "left" ? <AlignLeft className="size-4" /> : <AlignCenter className="size-4" />}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  {(Object.keys(MOODS) as Mood[]).map((m) => (
                    <Tooltip key={m} content={MOODS[m].label}>
                      <button
                        onClick={() => setMood(m)}
                        className={cn(
                          "size-6 rounded-full border border-black/10 transition-transform duration-200 ease-spring hover:scale-115",
                          mood === m && "scale-115 ring-2 ring-current/40 ring-offset-2 ring-offset-transparent"
                        )}
                        style={{ background: MOODS[m].bg }}
                        aria-label={`${MOODS[m].label} background`}
                      />
                    </Tooltip>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-5 py-10 sm:px-10 sm:py-14">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                spellCheck={false}
                data-ready={fontState !== "idle"}
                className="specimen block min-h-[1.3em] w-full resize-none bg-transparent leading-[1.1] outline-none [field-sizing:content] placeholder:opacity-40"
                style={{
                  fontFamily: fontState === "ready" ? fontFamilyFor(file.id) : undefined,
                  fontSize: size,
                  textAlign: align,
                  fontVariationSettings: variation,
                  color: "inherit"
                }}
                placeholder="Type anything…"
                aria-label="Specimen text"
              />
            </div>

            {file.axes.length > 0 && (
              <div className="grid gap-x-6 gap-y-3 border-t border-current/10 px-5 py-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
                {file.axes.map((a) => (
                  <div key={a.tag} className="flex items-center gap-3 text-xs">
                    <span className="w-24 truncate opacity-70">{a.name}</span>
                    <Slider
                      value={axes[a.tag] ?? a.default}
                      onValueChange={(v) => setAxes((s) => ({ ...s, [a.tag]: v }))}
                      min={a.min}
                      max={a.max}
                      step={(a.max - a.min) / 200}
                      label={a.name}
                      tone="current"
                    />
                    <span className="w-10 text-right tabular-nums opacity-60">{Math.round(axes[a.tag] ?? a.default)}</span>
                  </div>
                ))}
                <button
                  onClick={() => setAxes(Object.fromEntries(file.axes.map((a) => [a.tag, a.default])))}
                  className="flex items-center gap-1.5 justify-self-start text-xs opacity-60 transition hover:opacity-100"
                >
                  <RotateCcw className="size-3" /> Reset axes
                </button>
              </div>
            )}
          </section>

          {/* tabs */}
          <nav className="mt-8 mb-6 flex gap-1 overflow-x-auto border-b border-line scrollbar-thin">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn("relative px-4 pt-2 pb-3 text-sm font-medium whitespace-nowrap transition", tab === t ? "text-ink" : "text-muted hover:text-ink-soft")}
              >
                {t}
                {t === "Styles" && <span className="ml-1.5 text-xs text-muted">{groups.length}</span>}
                {tab === t && <motion.span layoutId="family-tab" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent" />}
              </button>
            ))}
          </nav>

          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
              {tab === "Specimen" && <SpecimenSheet fileId={file.id} variation={variation} text={text} />}
              {tab === "Glyphs" && <GlyphGrid fileId={file.id} variation={variation} />}
              {tab === "Styles" && <StylesList groups={groups} activeId={file.id} onSelect={(id) => setFileId(id)} />}
              {tab === "Pairings" && (
                <Pairing family={{ id: family.id, name: family.name, categoryId: family.categoryId, primaryFileId }} />
              )}
              {tab === "About" && <About family={family} />}
            </motion.div>
          </AnimatePresence>
        </div>

        <aside className="xl:sticky xl:top-6 xl:h-fit">
          <div className="rounded-[1.75rem] border border-line bg-card/60 p-5">
            <OrganizePanel family={family} />
          </div>
        </aside>
      </div>
    </div>
  );
}

type FileRow = FamilyDetail["files"][number];

function StylePicker({ groups, value, onChange }: { groups: StyleGroup<FileRow>[]; value: string; onChange: (id: string) => void }) {
  if (groups.length === 1) return <span className="text-sm font-medium opacity-80">{groups[0].style}</span>;
  return (
    <Menu>
      <MenuTrigger asChild>
        <button className="flex h-9 items-center gap-2 rounded-full bg-current/[0.06] px-4 text-sm font-medium transition hover:bg-current/10">
          {groups.find((g) => g.preview.id === value)?.style}
          <span className="opacity-50">▾</span>
        </button>
      </MenuTrigger>
      <MenuContent align="start" className="max-h-80 overflow-y-auto scrollbar-thin">
        {groups.map((g) => (
          <MenuItem key={g.key} onSelect={() => onChange(g.preview.id)} className={cn(g.preview.id === value && "bg-hover text-ink")}>
            <Specimen fileId={g.preview.id} className="flex-1 text-base">
              {g.style}
            </Specimen>
            <span className="text-xs text-muted">{g.weight}</span>
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}

function SpecimenSheet({ fileId, variation, text }: { fileId: string; variation?: string; text: string }) {
  const sample = text.trim() || "The five boxing wizards jump quickly";
  return (
    <div className="space-y-10">
      <div className="rounded-[1.75rem] border border-line bg-card p-6 sm:p-8">
        <p className="mb-4 text-xs font-semibold tracking-[0.14em] text-muted uppercase">Waterfall</p>
        <div className="divide-y divide-line/70">
          {WATERFALL.map((s) => (
            <div key={s} className="flex items-baseline gap-5 py-3">
              <span className="w-10 shrink-0 text-xs text-muted tabular-nums">{s}</span>
              <Specimen fileId={fileId} variation={variation} className="min-w-0 truncate leading-tight" style={{ fontSize: s }}>
                {sample}
              </Specimen>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[1.75rem] border border-line bg-card p-6 sm:p-8">
          <p className="mb-4 text-xs font-semibold tracking-[0.14em] text-muted uppercase">Characters</p>
          <Specimen fileId={fileId} variation={variation} className="space-y-3 text-3xl leading-snug break-all">
            <p>ABCDEFGHIJKLMNOPQRSTUVWXYZ</p>
            <p>abcdefghijklmnopqrstuvwxyz</p>
            <p>0123456789 &amp;@#%?!</p>
            <p className="text-ink-soft">“ ” ‘ ’ ( ) [ ] {"{ }"} € £ $ ¥</p>
          </Specimen>
        </div>
        <div className="rounded-[1.75rem] border border-line bg-card p-6 sm:p-8">
          <p className="mb-4 text-xs font-semibold tracking-[0.14em] text-muted uppercase">Reading</p>
          <Specimen fileId={fileId} variation={variation} className="space-y-4 text-[17px] leading-relaxed text-ink-soft">
            <p className="text-2xl leading-snug text-ink">A typeface is a voice. Some whisper, some sing, some simply get out of the way.</p>
            <p>
              Set a few paragraphs and see how it feels to read. Watch the texture of the page, the rhythm of the line,
              the little details in the ampersands &amp; numerals — 1, 2, 3 — and whether it still feels like itself
              when things get small.
            </p>
          </Specimen>
        </div>
      </div>
    </div>
  );
}

function StylesList({ groups, activeId, onSelect }: { groups: StyleGroup<FileRow>[]; activeId: string; onSelect: (id: string) => void }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <ul className="flex flex-col gap-2">
      {groups.map((g) => (
        <li
          key={g.key}
          className={cn(
            "group flex flex-wrap items-center gap-x-6 gap-y-3 rounded-3xl border bg-card px-5 py-4 transition",
            g.preview.id === activeId ? "border-accent/40 ring-4 ring-accent/8" : "border-line hover:border-line-strong"
          )}
        >
          <button onClick={() => onSelect(g.preview.id)} className="min-w-0 flex-1 text-left">
            <Specimen fileId={g.preview.id} className="truncate text-3xl leading-tight">
              {g.style}
            </Specimen>
            <p className="mt-1 text-xs text-muted">
              {weightName(g.weight)} {g.weight}
              {g.italic && " · Italic"}
              {g.preview.axes.length > 0 && ` · axes: ${g.preview.axes.map((a) => a.tag).join(", ")}`}
            </p>
          </button>
          <div className="flex flex-wrap items-center gap-1.5">
            {g.files.map((f) => (
              <Tooltip key={f.id} content={`${f.originalName} · ${formatBytes(f.size)}`}>
                <a
                  href={`/api/files/${f.id}?download`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-medium text-ink-soft transition hover:border-accent/50 hover:text-accent"
                >
                  <Download className="size-3.5" /> {f.format.toUpperCase()}
                </a>
              </Tooltip>
            ))}
            {confirm === g.key ? (
              <Button
                size="sm"
                variant="danger"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    const res = await deleteFontFiles(g.files.map((f) => f.id));
                    setConfirm(null);
                    toast(`Removed ${g.style}`);
                    if (res?.familyDeleted) router.push("/");
                  })
                }
              >
                Delete style?
              </Button>
            ) : (
              <Tooltip content={g.files.length > 1 ? "Remove this style (all formats)" : "Remove this style"}>
                <button onClick={() => setConfirm(g.key)} className={buttonClass("ghost", "icon")} aria-label="Remove style">
                  <Trash2 />
                </button>
              </Tooltip>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function About({ family }: { family: FamilyDetail }) {
  const files = family.files;
  const rows: [string, React.ReactNode][] = [
    ["Designer", family.designer && (family.designerUrl ? <ExtLink href={family.designerUrl}>{family.designer}</ExtLink> : family.designer)],
    ["Foundry", family.foundry && (family.vendorUrl ? <ExtLink href={family.vendorUrl}>{family.foundry}</ExtLink> : family.foundry)],
    ["Version", files[0]?.version],
    ["Glyphs", `${Math.max(...files.map((f) => f.glyphCount)).toLocaleString()} glyphs · ${Math.max(...files.map((f) => f.charCount)).toLocaleString()} characters`],
    ["Weights", [...new Set(files.map((f) => f.weight))].sort((a, b) => a - b).map((w) => `${weightName(w)} (${w})`).join(", ")],
    ["Licence", family.license || family.licenseUrl ? (
      <div className="space-y-1">
        {family.license && <p className="line-clamp-6 whitespace-pre-line">{family.license}</p>}
        {family.licenseUrl && <ExtLink href={family.licenseUrl}>Licence details</ExtLink>}
      </div>
    ) : null],
    ["Copyright", family.copyright],
    ["Description", family.description]
  ];
  return (
    <dl className="divide-y divide-line rounded-[1.75rem] border border-line bg-card px-6">
      {rows
        .filter(([, v]) => v)
        .map(([k, v]) => (
          <div key={k} className="grid gap-1 py-4 text-sm sm:grid-cols-[140px_1fr] sm:gap-6">
            <dt className="text-muted">{k}</dt>
            <dd className="text-ink-soft">{v}</dd>
          </div>
        ))}
    </dl>
  );
}

function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  const safe = /^https?:\/\//i.test(href) ? href : `https://${href}`;
  return (
    <a href={safe} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
      {children} <ExternalLink className="size-3" />
    </a>
  );
}

function DangerMenu({ familyId, name }: { familyId: string; name: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  return (
    <>
      <Menu>
        <MenuTrigger asChild>
          <button className={buttonClass("ghost", "icon")} aria-label="More">
            <MoreHorizontal />
          </button>
        </MenuTrigger>
        <MenuContent>
          <MenuItem danger onSelect={() => setOpen(true)}>
            <Trash2 /> Delete family
          </MenuItem>
        </MenuContent>
      </Menu>
      <Dialog open={open} onOpenChange={setOpen} title={`Delete ${name}?`} description="This removes every style file in the family from your box. It can't be undone.">
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Keep it
          </Button>
          <Button
            variant="danger"
            disabled={pending}
            onClick={() =>
              start(async () => {
                await deleteFamily(familyId);
                toast(`Deleted ${name}`);
                router.push("/");
              })
            }
          >
            Delete forever
          </Button>
        </div>
      </Dialog>
    </>
  );
}
