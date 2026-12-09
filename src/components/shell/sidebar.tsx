"use client";

import {
  Clock,
  FolderHeart,
  Heart,
  Library,
  LogOut,
  Moon,
  MoreHorizontal,
  Palette,
  Pencil,
  Plus,
  Search,
  Sun,
  Trash2,
  Upload
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger } from "@/components/ui/menu";
import { Kbd, SectionTitle, SwatchDot } from "@/components/ui/misc";
import { useUpload } from "@/components/upload/upload-manager";
import { logout } from "@/lib/actions/auth";
import { createCategory, deleteCategory, updateCategory } from "@/lib/actions/library";
import { SWATCHES } from "@/lib/palette";
import { cn } from "@/lib/utils";

import { useLibrary } from "./library-context";

export function Sidebar({ onOpenSearch, onNavigate }: { onOpenSearch: () => void; onNavigate?: () => void }) {
  const lib = useLibrary();
  const pathname = usePathname();
  const params = useSearchParams();
  const { openPicker } = useUpload();

  const counts = useMemo(() => {
    const byCat = new Map<string, number>();
    const byTag = new Map<string, number>();
    for (const f of lib.families) {
      if (f.categoryId) byCat.set(f.categoryId, (byCat.get(f.categoryId) ?? 0) + 1);
      for (const t of f.tagIds) byTag.set(t, (byTag.get(t) ?? 0) + 1);
    }
    return { byCat, byTag, fav: lib.families.filter((f) => f.favorite).length };
  }, [lib.families]);

  const onLibrary = pathname === "/";
  const activeKey = onLibrary
    ? params.get("category")
      ? `cat:${params.get("category")}`
      : params.get("tag")
        ? `tag:${params.get("tag")}`
        : params.get("view")
          ? `view:${params.get("view")}`
          : "all"
    : pathname.startsWith("/projects")
      ? "projects"
      : null;

  const topTags = [...lib.tags].sort((a, b) => (counts.byTag.get(b.id) ?? 0) - (counts.byTag.get(a.id) ?? 0)).slice(0, 14);

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto px-3 py-5 scrollbar-thin" onClick={(e) => (e.target as HTMLElement).closest("a") && onNavigate?.()}>
      <Link href="/" className="group flex items-center gap-2.5 px-2">
        <span className="grid size-9 place-items-center rounded-[14px] bg-accent font-display-soft text-lg font-semibold text-accent-ink shadow-soft transition-transform duration-300 ease-spring group-hover:rotate-[-8deg] group-hover:scale-105">
          Aa
        </span>
        <span className="font-display-soft text-[22px] font-medium tracking-tight">fontbox</span>
      </Link>

      <div className="flex flex-col gap-2 px-1">
        <button
          onClick={onOpenSearch}
          className="flex h-10 items-center gap-2.5 rounded-full border border-line bg-card px-3.5 text-sm text-muted shadow-soft transition hover:border-line-strong hover:text-ink-soft"
        >
          <Search className="size-4" />
          <span className="flex-1 text-left">Find a font…</span>
          <Kbd>⌘K</Kbd>
        </button>
        <Button onClick={openPicker} className="w-full">
          <Upload /> Add fonts
        </Button>
      </div>

      <nav className="flex flex-col gap-0.5">
        <NavItem href="/" active={activeKey === "all"} icon={<Library />} count={lib.families.length}>
          Library
        </NavItem>
        <NavItem href="/?view=favorites" active={activeKey === "view:favorites"} icon={<Heart />} count={counts.fav}>
          Favorites
        </NavItem>
        <NavItem href="/?view=recent" active={activeKey === "view:recent"} icon={<Clock />}>
          Recently viewed
        </NavItem>
        <NavItem href="/projects" active={activeKey === "projects"} icon={<FolderHeart />} count={lib.projects.length}>
          Projects
        </NavItem>
      </nav>

      <Categories activeKey={activeKey} counts={counts.byCat} />

      {topTags.length > 0 && (
        <section className="px-2">
          <SectionTitle className="mb-2.5">Tags</SectionTitle>
          <div className="flex flex-wrap gap-1.5">
            {topTags.map((t) => (
              <Link
                key={t.id}
                href={`/?tag=${t.id}`}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs transition",
                  activeKey === `tag:${t.id}`
                    ? "border-accent/40 bg-accent-soft text-accent-strong"
                    : "border-line bg-card/50 text-ink-soft hover:border-line-strong hover:text-ink"
                )}
              >
                #{t.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-auto flex items-center gap-1 px-1 pt-2">
        <AccountMenu />
        <ThemeToggle />
      </div>
    </div>
  );
}

function NavItem({
  href,
  active,
  icon,
  count,
  children,
  dot
}: {
  href: string;
  active: boolean;
  icon?: React.ReactNode;
  count?: number;
  children: React.ReactNode;
  dot?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "relative flex h-9 items-center gap-3 rounded-full px-3 text-sm transition-colors [&_svg]:size-4",
        active ? "font-medium text-ink" : "text-ink-soft hover:bg-hover/70 hover:text-ink"
      )}
    >
      {active && (
        <motion.span
          layoutId="nav-active"
          className="absolute inset-0 rounded-full bg-card shadow-soft ring-1 ring-line"
          transition={{ type: "spring", stiffness: 500, damping: 38 }}
        />
      )}
      <span className={cn("relative z-10", active ? "text-accent" : "text-muted")}>
        {dot ? <SwatchDot color={dot} /> : icon}
      </span>
      <span className="relative z-10 flex-1 truncate">{children}</span>
      {count !== undefined && count > 0 && <span className="relative z-10 text-xs text-muted tabular-nums">{count}</span>}
    </Link>
  );
}

function Categories({ activeKey, counts }: { activeKey: string | null; counts: Map<string, number> }) {
  const { categories } = useLibrary();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [, start] = useTransition();

  return (
    <section>
      <div className="mb-1.5 flex items-center justify-between px-2">
        <SectionTitle>Categories</SectionTitle>
        <button
          onClick={() => setAdding(true)}
          className="grid size-6 place-items-center rounded-full text-muted transition hover:bg-hover hover:text-ink"
          aria-label="New category"
        >
          <Plus className="size-3.5" />
        </button>
      </div>
      <div className="flex flex-col gap-0.5">
        {categories.map((c) =>
          editing === c.id ? (
            <InlineInput
              key={c.id}
              initial={c.name}
              onDone={(name) => {
                setEditing(null);
                if (name && name !== c.name) start(() => updateCategory(c.id, { name }));
              }}
            />
          ) : (
            <div key={c.id} className="group relative">
              <NavItem href={`/?category=${c.id}`} active={activeKey === `cat:${c.id}`} dot={c.color} count={counts.get(c.id)}>
                {c.name}
              </NavItem>
              <Menu>
                <MenuTrigger asChild>
                  <button
                    className="absolute top-1/2 right-1.5 z-20 grid size-6 -translate-y-1/2 place-items-center rounded-full bg-card text-muted opacity-0 shadow-soft transition group-hover:opacity-100 hover:text-ink data-[state=open]:opacity-100"
                    aria-label={`Edit ${c.name}`}
                  >
                    <MoreHorizontal className="size-3.5" />
                  </button>
                </MenuTrigger>
                <MenuContent align="start">
                  <MenuItem onSelect={() => setEditing(c.id)}>
                    <Pencil /> Rename
                  </MenuItem>
                  <MenuSub>
                    <MenuSubTrigger>
                      <Palette /> Color
                    </MenuSubTrigger>
                    <MenuSubContent className="grid min-w-0 grid-cols-4 gap-1 p-2">
                      {SWATCHES.map((s) => (
                        <button
                          key={s}
                          onClick={() => start(() => updateCategory(c.id, { color: s }))}
                          className={cn(
                            "grid size-8 place-items-center rounded-xl transition hover:bg-hover",
                            c.color === s && "bg-hover"
                          )}
                          aria-label={s}
                        >
                          <SwatchDot color={s} className="size-4" />
                        </button>
                      ))}
                    </MenuSubContent>
                  </MenuSub>
                  <MenuSeparator />
                  <MenuItem
                    danger
                    onSelect={() =>
                      start(async () => {
                        await deleteCategory(c.id);
                        toast(`Removed “${c.name}”`, { description: "Fonts in it are kept, just uncategorised." });
                      })
                    }
                  >
                    <Trash2 /> Delete
                  </MenuItem>
                </MenuContent>
              </Menu>
            </div>
          )
        )}
        {adding && (
          <InlineInput
            initial=""
            placeholder="e.g. Wedding, Retro, Brutalist"
            onDone={(name) => {
              setAdding(false);
              if (name) start(() => createCategory(name, SWATCHES[categories.length % SWATCHES.length]).then(() => {}));
            }}
          />
        )}
      </div>
    </section>
  );
}

function InlineInput({ initial, placeholder, onDone }: { initial: string; placeholder?: string; onDone: (v: string) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <input
      autoFocus
      value={value}
      placeholder={placeholder}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => onDone(value.trim())}
      onKeyDown={(e) => {
        if (e.key === "Enter") onDone(value.trim());
        if (e.key === "Escape") onDone("");
      }}
      className="mx-1 h-9 rounded-full border border-accent/50 bg-card px-3.5 text-sm outline-none ring-4 ring-accent/10"
    />
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // the server can't know the theme, so render a neutral state until mounted
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="relative grid size-9 place-items-center overflow-hidden rounded-full text-muted transition hover:bg-hover hover:text-ink"
      aria-label="Toggle theme"
    >
      <motion.span key={dark ? "moon" : "sun"} initial={{ y: 14, rotate: -40, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }}>
        {dark ? <Moon className="size-4" /> : <Sun className="size-4" />}
      </motion.span>
    </button>
  );
}

function AccountMenu() {
  const { user } = useLibrary();
  const label = user.name || user.email.split("@")[0];
  return (
    <Menu>
      <MenuTrigger asChild>
        <button className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full p-1 pr-3 text-left transition hover:bg-hover">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--sw-sage)_30%,var(--card))] text-sm font-semibold text-ink">
            {label[0]?.toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{label}</span>
            <span className="block truncate text-xs text-muted">{user.email}</span>
          </span>
        </button>
      </MenuTrigger>
      <MenuContent align="start" side="top">
        <MenuItem onSelect={() => logout()}>
          <LogOut /> Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
