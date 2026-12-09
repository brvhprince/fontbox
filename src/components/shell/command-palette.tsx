"use client";

import { Command } from "cmdk";
import { FolderHeart, Hash, Heart, Moon, Plus, SearchX, Upload } from "lucide-react";

import { useNavigate } from "@/components/shell/nav-progress";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import { Specimen } from "@/components/fonts/specimen";
import { Dialog } from "@/components/ui/dialog";
import { Kbd, SwatchDot } from "@/components/ui/misc";
import { useUpload } from "@/components/upload/upload-manager";

import { useLibrary } from "./library-context";

export function CommandPalette({
  open,
  onOpenChange,
  onNewProject
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onNewProject: () => void;
}) {
  const lib = useLibrary();
  const navigate = useNavigate();
  const { openPicker } = useUpload();
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const run = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  const catName = new Map(lib.categories.map((c) => [c.id, c]));
  const tagName = new Map(lib.tags.map((t) => [t.id, t.name]));

  return (
    <Dialog open={open} onOpenChange={onOpenChange} hideClose className="max-w-xl overflow-hidden p-0">
      <Command loop className="flex max-h-[min(560px,70vh)] flex-col" label="Search fonts">
        <div className="border-b border-line px-5 py-4">
          <Command.Input
            value={query}
            onValueChange={setQuery}
            autoFocus
            placeholder="Search fonts, designers, tags, projects…"
            className="w-full bg-transparent font-display-soft text-xl outline-none placeholder:text-muted/70"
          />
        </div>
        <Command.List className="overflow-y-auto p-2 scrollbar-thin [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted [&_[cmdk-group-heading]]:uppercase">
          <Command.Empty className="grid place-items-center gap-2 px-6 py-12 text-center">
            <SearchX className="size-7 text-muted" />
            <p className="font-medium">Nothing called “{query}” in your box</p>
            <p className="max-w-xs text-sm text-muted">
              Looks like you don&apos;t have it yet. If you download it, drop it here and it&apos;ll be kept safe.
            </p>
          </Command.Empty>

          {lib.families.length > 0 && (
            <Command.Group heading="Fonts">
              {lib.families.map((f) => (
                <Command.Item
                  key={f.id}
                  value={`font ${f.name} ${f.designer ?? ""} ${f.tagIds.map((t) => tagName.get(t)).join(" ")} ${catName.get(f.categoryId ?? "")?.name ?? ""}`}
                  onSelect={() => run(() => navigate(`/families/${f.id}`))}
                  className={itemClass}
                >
                  <Specimen fileId={f.primaryFileId} className="w-28 shrink-0 truncate text-2xl leading-none">
                    Aa
                  </Specimen>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-ink">{f.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {[f.designer, `${f.styleCount} style${f.styleCount === 1 ? "" : "s"}`].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  {f.favorite && <Heart className="size-3.5 fill-accent text-accent" />}
                  {f.categoryId && catName.get(f.categoryId) && <SwatchDot color={catName.get(f.categoryId)!.color} />}
                </Command.Item>
              ))}
            </Command.Group>
          )}

          {lib.projects.length > 0 && (
            <Command.Group heading="Projects">
              {lib.projects.map((p) => (
                <Command.Item
                  key={p.id}
                  value={`project ${p.name}`}
                  onSelect={() => run(() => navigate(`/projects/${p.id}`))}
                  className={itemClass}
                >
                  <FolderHeart className="size-4 text-muted" />
                  <span className="flex-1">{p.name}</span>
                  <SwatchDot color={p.color} />
                </Command.Item>
              ))}
            </Command.Group>
          )}

          {lib.tags.length > 0 && query && (
            <Command.Group heading="Tags">
              {lib.tags.map((t) => (
                <Command.Item key={t.id} value={`tag ${t.name}`} onSelect={() => run(() => navigate(`/?tag=${t.id}`))} className={itemClass}>
                  <Hash className="size-4 text-muted" />
                  {t.name}
                </Command.Item>
              ))}
            </Command.Group>
          )}

          <Command.Group heading="Actions">
            <Command.Item value="action add upload fonts" onSelect={() => run(openPicker)} className={itemClass}>
              <Upload className="size-4 text-muted" /> Add fonts
            </Command.Item>
            <Command.Item value="action new project" onSelect={() => run(onNewProject)} className={itemClass}>
              <Plus className="size-4 text-muted" /> New project
            </Command.Item>
            <Command.Item
              value="action toggle dark light theme mode"
              onSelect={() => run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))}
              className={itemClass}
            >
              <Moon className="size-4 text-muted" /> Switch to {resolvedTheme === "dark" ? "light" : "dark"} mode
            </Command.Item>
          </Command.Group>
        </Command.List>
        <div className="flex items-center gap-4 border-t border-line px-5 py-2.5 text-xs text-muted">
          <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span>
          <span className="flex items-center gap-1.5"><Kbd>↵</Kbd> open</span>
          <span className="flex items-center gap-1.5"><Kbd>esc</Kbd> close</span>
        </div>
      </Command>
    </Dialog>
  );
}

const itemClass =
  "flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-ink-soft outline-none select-none data-[selected=true]:bg-hover data-[selected=true]:text-ink";
