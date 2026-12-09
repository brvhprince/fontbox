"use client";

import { Check, ChevronDown, ExternalLink, FolderPlus, X } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";

import { AddToProjectMenu } from "@/components/library/family-card";
import { useLibrary } from "@/components/shell/library-context";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { SectionTitle, SwatchDot } from "@/components/ui/misc";
import { PROJECT_ROLES } from "@/lib/constants";
import { removeFamilyFromProject, setProjectRole, updateFamily } from "@/lib/actions/library";
import type { FamilyDetail } from "@/lib/queries";
import { cn, relativeTime } from "@/lib/utils";

import { TagEditor } from "./tag-editor";

export function OrganizePanel({ family }: { family: FamilyDetail }) {
  const { categories } = useLibrary();
  const [, start] = useTransition();
  const category = categories.find((c) => c.id === family.categoryId);

  return (
    <div className="flex flex-col gap-6">
      <Field label="Category">
        <Menu>
          <MenuTrigger asChild>
            <button className="flex h-11 w-full items-center gap-2.5 rounded-2xl border border-line bg-card px-4 text-sm transition hover:border-line-strong">
              {category ? <SwatchDot color={category.color} /> : <span className="size-2.5 rounded-full border border-dashed border-muted" />}
              <span className={cn("flex-1 text-left", !category && "text-muted")}>{category?.name ?? "Uncategorised"}</span>
              <ChevronDown className="size-4 text-muted" />
            </button>
          </MenuTrigger>
          <MenuContent align="start" className="w-[var(--radix-dropdown-menu-trigger-width)]">
            {categories.map((c) => (
              <MenuItem key={c.id} onSelect={() => start(() => updateFamily(family.id, { categoryId: c.id }))}>
                <SwatchDot color={c.color} />
                <span className="flex-1">{c.name}</span>
                {c.id === family.categoryId && <Check className="!text-accent" />}
              </MenuItem>
            ))}
            <MenuSeparator />
            <MenuItem onSelect={() => start(() => updateFamily(family.id, { categoryId: null }))}>No category</MenuItem>
          </MenuContent>
        </Menu>
      </Field>

      <Field label="Tags">
        <TagEditor familyId={family.id} tags={family.tags.map((t) => t.name)} />
      </Field>

      <Field
        label="Used in"
        action={
          <AddToProjectMenu
            familyId={family.id}
            inProjects={family.projects.map((p) => p.id)}
            trigger={
              <button className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium text-accent transition hover:bg-accent-soft">
                <FolderPlus className="size-3.5" /> Add
              </button>
            }
          />
        }
      >
        {family.projects.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line-strong px-4 py-3 text-sm text-muted">
            Not in any project yet. Add it to remember where you used it.
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {family.projects.map((p) => (
              <li key={p.id} className="group flex items-center gap-2.5 rounded-2xl border border-line bg-card py-2 pr-2 pl-3.5">
                <SwatchDot color={p.color} />
                <Link href={`/projects/${p.id}`} className="min-w-0 flex-1 truncate text-sm font-medium hover:text-accent">
                  {p.name}
                  {p.year && <span className="ml-1.5 font-normal text-muted">{p.year}</span>}
                </Link>
                <Menu>
                  <MenuTrigger asChild>
                    <button className="flex h-7 items-center gap-1 rounded-full bg-sunken px-2.5 text-xs text-ink-soft transition hover:text-ink">
                      {p.role} <ChevronDown className="size-3" />
                    </button>
                  </MenuTrigger>
                  <MenuContent>
                    {PROJECT_ROLES.map((r) => (
                      <MenuItem key={r} onSelect={() => start(() => setProjectRole(p.id, family.id, r))}>
                        <span className="flex-1">{r}</span>
                        {r === p.role && <Check className="!text-accent" />}
                      </MenuItem>
                    ))}
                  </MenuContent>
                </Menu>
                <button
                  onClick={() => start(() => removeFamilyFromProject(p.id, family.id))}
                  className="grid size-7 place-items-center rounded-full text-muted opacity-0 transition group-hover:opacity-100 hover:bg-hover hover:text-ink"
                  aria-label={`Remove from ${p.name}`}
                >
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Field>

      <Field label="Got it from">
        <SourceField familyId={family.id} initial={family.sourceUrl ?? ""} />
      </Field>

      <Field label="Notes">
        <NotesField familyId={family.id} initial={family.notes ?? ""} />
      </Field>

      <p className="text-xs text-muted">
        Added {relativeTime(family.createdAt)} · {family.files.length} file{family.files.length === 1 ? "" : "s"}
      </p>
    </div>
  );
}

function Field({ label, action, children }: { label: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <SectionTitle>{label}</SectionTitle>
        {action}
      </div>
      {children}
    </section>
  );
}

function useAutosave(save: (v: string) => Promise<void>, initial: string) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const commit = async () => {
    if (value === saved) return;
    setStatus("saving");
    await save(value);
    setSaved(value);
    setStatus("saved");
    setTimeout(() => setStatus("idle"), 1500);
  };
  return { value, setValue, commit, status };
}

function SourceField({ familyId, initial }: { familyId: string; initial: string }) {
  const { value, setValue, commit, status } = useAutosave((v) => updateFamily(familyId, { sourceUrl: v || null }), initial);
  const isUrl = /^https?:\/\//.test(value);
  return (
    <div className="relative">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        placeholder="https://fonts.google.com/…"
        className="h-11 w-full rounded-2xl border border-line bg-card pr-11 pl-4 text-sm outline-none transition focus:border-accent/60 focus:ring-4 focus:ring-accent/10"
      />
      <span className="absolute top-1/2 right-3 -translate-y-1/2">
        {status === "saved" ? (
          <Check className="size-4 text-[var(--sw-sage)]" />
        ) : isUrl ? (
          <a href={value} target="_blank" rel="noreferrer" className="text-muted hover:text-accent" aria-label="Open source">
            <ExternalLink className="size-4" />
          </a>
        ) : null}
      </span>
    </div>
  );
}

function NotesField({ familyId, initial }: { familyId: string; initial: string }) {
  const { value, setValue, commit, status } = useAutosave((v) => updateFamily(familyId, { notes: v || null }), initial);
  return (
    <div className="relative">
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        rows={4}
        placeholder="Licence quirks, what it pairs well with, which client loved it…"
        className="w-full resize-y rounded-2xl border border-line bg-card px-4 py-3 text-sm leading-relaxed outline-none transition placeholder:text-muted/70 focus:border-accent/60 focus:ring-4 focus:ring-accent/10"
      />
      {status !== "idle" && (
        <span className="absolute right-3 bottom-3 text-xs text-muted">{status === "saving" ? "Saving…" : "Saved"}</span>
      )}
    </div>
  );
}
