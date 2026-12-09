"use client";

import { FolderPlus, Heart } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";

import { Specimen } from "@/components/fonts/specimen";
import { useLibrary } from "@/components/shell/library-context";
import { Menu, MenuContent, MenuItem, MenuLabel, MenuTrigger } from "@/components/ui/menu";
import { Chip, SwatchDot } from "@/components/ui/misc";
import { addFamilyToProject, toggleFavorite } from "@/lib/actions/library";
import type { LibraryFamily } from "@/lib/queries";
import { cn } from "@/lib/utils";

export function FavoriteButton({ familyId, favorite, className }: { familyId: string; favorite: boolean; className?: string }) {
  const [optimistic, setOptimistic] = useOptimistic(favorite);
  const [, start] = useTransition();
  return (
    <motion.button
      whileTap={{ scale: 0.8 }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        start(async () => {
          setOptimistic(!optimistic);
          await toggleFavorite(familyId, !optimistic);
        });
      }}
      className={cn(
        "grid size-8 place-items-center rounded-full transition-colors",
        optimistic ? "text-accent" : "text-muted hover:bg-hover hover:text-ink",
        className
      )}
      aria-label={optimistic ? "Remove from favorites" : "Add to favorites"}
      aria-pressed={optimistic}
    >
      <motion.span key={String(optimistic)} initial={{ scale: optimistic ? 0.4 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 15 }}>
        <Heart className={cn("size-4", optimistic && "fill-current")} />
      </motion.span>
    </motion.button>
  );
}

export function AddToProjectMenu({ familyId, inProjects, trigger }: { familyId: string; inProjects: string[]; trigger: React.ReactNode }) {
  const { projects } = useLibrary();
  const [, start] = useTransition();
  return (
    <Menu>
      <MenuTrigger asChild>{trigger}</MenuTrigger>
      <MenuContent onClick={(e) => e.stopPropagation()}>
        <MenuLabel>Add to project</MenuLabel>
        {projects.length === 0 && <p className="px-3 py-2 text-sm text-muted">No projects yet — create one from Projects.</p>}
        {projects.map((p) => {
          const added = inProjects.includes(p.id);
          return (
            <MenuItem
              key={p.id}
              disabled={added}
              onSelect={() =>
                start(async () => {
                  await addFamilyToProject(p.id, familyId);
                  toast.success(`Added to ${p.name}`);
                })
              }
            >
              <SwatchDot color={p.color} />
              <span className="flex-1">{p.name}</span>
              {added && <span className="text-xs text-muted">added</span>}
            </MenuItem>
          );
        })}
      </MenuContent>
    </Menu>
  );
}

export function FamilyCard({
  family,
  previewText,
  size,
  view
}: {
  family: LibraryFamily;
  previewText: string;
  size: number;
  view: "grid" | "list";
}) {
  const { categories } = useLibrary();
  const category = categories.find((c) => c.id === family.categoryId);
  const text = previewText || family.name;

  if (view === "list") {
    return (
      <div className="group relative flex items-center gap-6 rounded-3xl border border-transparent px-5 py-4 transition hover:border-line hover:bg-card hover:shadow-soft">
        <Link href={`/families/${family.id}`} className="absolute inset-0 z-0 rounded-3xl" aria-label={family.name} />
        <div className="w-44 shrink-0">
          <p className="truncate font-medium">{family.name}</p>
          <p className="truncate text-xs text-muted">
            {family.styleCount} style{family.styleCount === 1 ? "" : "s"}
            {family.isVariable && " · variable"}
          </p>
        </div>
        <Specimen fileId={family.primaryFileId} className="min-w-0 flex-1 truncate leading-tight" style={{ fontSize: size * 0.8 }}>
          {text}
        </Specimen>
        <div className="relative z-10 flex shrink-0 items-center gap-1 opacity-60 transition group-hover:opacity-100">
          {category && <Chip color={category.color}>{category.name}</Chip>}
          <FavoriteButton familyId={family.id} favorite={family.favorite} />
        </div>
      </div>
    );
  }

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-soft transition-shadow duration-300 hover:shadow-lift"
    >
      <Link href={`/families/${family.id}`} className="absolute inset-0 z-0" aria-label={family.name} />

      <div className="relative z-10 flex items-center gap-1.5 px-4 pt-4">
        {category ? <Chip color={category.color}>{category.name}</Chip> : <span className="h-6" />}
        {family.isVariable && <Chip>Variable</Chip>}
        <div className="ml-auto flex items-center opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
          <AddToProjectMenu
            familyId={family.id}
            inProjects={family.projectIds}
            trigger={
              <button
                className="grid size-8 place-items-center rounded-full text-muted transition hover:bg-hover hover:text-ink"
                aria-label="Add to project"
                onClick={(e) => e.preventDefault()}
              >
                <FolderPlus className="size-4" />
              </button>
            }
          />
        </div>
        <FavoriteButton familyId={family.id} favorite={family.favorite} className={cn(!family.favorite && "opacity-0 group-hover:opacity-100")} />
      </div>

      <div className="pointer-events-none relative flex min-h-36 items-center px-5 py-4">
        <Specimen
          fileId={family.primaryFileId}
          className="line-clamp-3 w-full leading-[1.1] break-words text-ink"
          style={{ fontSize: size }}
        >
          {text}
        </Specimen>
      </div>

      <div className="pointer-events-none mt-auto flex items-end justify-between gap-3 border-t border-line/70 bg-sunken/40 px-5 py-3.5">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-ink">{family.name}</h3>
          <p className="truncate text-xs text-muted">{family.designer ?? "Unknown designer"}</p>
        </div>
        <WeightBars weights={family.weights} italic={family.hasItalic} count={family.styleCount} />
      </div>
    </motion.article>
  );
}

/** Tiny visual of which weights a family has */
function WeightBars({ weights, italic, count }: { weights: number[]; italic: boolean; count: number }) {
  return (
    <div className="flex shrink-0 flex-col items-end gap-1" title={`${count} styles`}>
      <div className="flex h-4 items-end gap-[3px]">
        {[100, 200, 300, 400, 500, 600, 700, 800, 900].map((w) => (
          <span
            key={w}
            className={cn("w-[3px] rounded-full", weights.some((x) => Math.abs(x - w) < 50) ? "bg-accent" : "bg-line-strong/70")}
            style={{ height: 4 + (w / 900) * 12 }}
          />
        ))}
      </div>
      <span className="text-[11px] text-muted tabular-nums">
        {count} style{count === 1 ? "" : "s"}
        {italic && " · italic"}
      </span>
    </div>
  );
}

