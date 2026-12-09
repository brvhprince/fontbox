"use client";

import { ArrowLeft, Check, ChevronDown, MoreHorizontal, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Specimen } from "@/components/fonts/specimen";
import { useLibrary } from "@/components/shell/library-context";
import { Button, buttonClass } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { addFamilyToProject, deleteProject, removeFamilyFromProject, setProjectRole } from "@/lib/actions/library";
import { PROJECT_ROLES, type ProjectRole } from "@/lib/constants";
import { swatchVars } from "@/lib/palette";
import type { ProjectSummary } from "@/lib/queries";
import { cn, plural } from "@/lib/utils";

import { ProjectDialog } from "./project-dialog";

const ROLE_ORDER: ProjectRole[] = ["Logo", "Heading", "Body", "Accent", "UI", "Other"];

export function ProjectView({ project }: { project: ProjectSummary }) {
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const sample = project.sampleText || project.name;
  const sorted = [...project.families].sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role));

  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-6 pb-24 sm:px-8 lg:pt-8" style={swatchVars(project.color)}>
      <div className="mb-6 flex items-center justify-between">
        <Link href="/projects" className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-sm text-muted transition hover:text-ink">
          <ArrowLeft className="size-4" /> Projects
        </Link>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" onClick={() => setEditing(true)}>
            <Pencil /> Edit
          </Button>
          <Button onClick={() => setAdding(true)}>
            <Plus /> Add fonts
          </Button>
          <ProjectMenu id={project.id} name={project.name} />
        </div>
      </div>

      <header className="relative mb-10 overflow-hidden rounded-[2.5rem] bg-sw-soft px-8 py-12 sm:px-12">
        <motion.span
          className="absolute -top-16 -right-10 size-72 rounded-full bg-sw opacity-25 blur-3xl"
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
        />
        <p className="relative text-sm font-medium text-[color-mix(in_oklab,var(--sw)_60%,var(--ink))]">
          {[project.client, project.year].filter(Boolean).join(" · ") || "Project"}
        </p>
        <h1 className="relative mt-2 font-display-soft text-5xl font-medium tracking-tight sm:text-6xl">{project.name}</h1>
        {project.description && <p className="relative mt-4 max-w-2xl whitespace-pre-line text-ink-soft">{project.description}</p>}
        <p className="relative mt-6 text-sm text-muted">{plural(project.families.length, "font")} in this project</p>
      </header>

      {sorted.length === 0 ? (
        <button
          onClick={() => setAdding(true)}
          className="grid w-full place-items-center gap-2 rounded-[2rem] border-2 border-dashed border-line-strong px-6 py-20 text-center transition hover:border-accent/50"
        >
          <span className="font-display-soft text-2xl">No fonts yet</span>
          <span className="text-sm text-muted">Add the families you used and give each a role.</span>
        </button>
      ) : (
        <div className="flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {sorted.map((f) => (
              <motion.section
                key={f.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="group rounded-[1.75rem] border border-line bg-card p-6 shadow-soft sm:p-8"
              >
                <div className="mb-5 flex items-center gap-3">
                  <RolePicker projectId={project.id} familyId={f.id} role={f.role} />
                  <Link href={`/families/${f.id}`} className="text-sm font-medium text-ink-soft transition hover:text-accent">
                    {f.name}
                  </Link>
                  <RemoveButton projectId={project.id} familyId={f.id} name={f.name} />
                </div>
                <RoleSample role={f.role} fileId={f.primaryFileId} sample={sample} name={f.name} />
              </motion.section>
            ))}
          </AnimatePresence>
        </div>
      )}

      {editing && <ProjectDialog open={editing} onOpenChange={setEditing} project={project} />}
      <AddFontsDialog open={adding} onOpenChange={setAdding} project={project} />
    </div>
  );
}

function RoleSample({ role, fileId, sample, name }: { role: ProjectRole; fileId: string | null; sample: string; name: string }) {
  switch (role) {
    case "Logo":
      return (
        <Specimen fileId={fileId} className="text-6xl leading-none tracking-tight sm:text-7xl">
          {sample.split(/\s+/).slice(0, 3).join(" ")}
        </Specimen>
      );
    case "Heading":
      return (
        <Specimen fileId={fileId} className="text-4xl leading-[1.05] sm:text-6xl">
          {sample}
        </Specimen>
      );
    case "Body":
      return (
        <Specimen fileId={fileId} className="max-w-3xl space-y-3 text-[17px] leading-relaxed text-ink-soft">
          <p>
            Every project has a voice, and type carries most of it. This is how {name} reads at body size — long enough to
            judge the texture, the spacing and how comfortable it is over a few lines of text.
          </p>
        </Specimen>
      );
    case "UI":
      return (
        <Specimen fileId={fileId} className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-sw px-4 py-2 font-medium text-white">Get started</span>
          <span className="rounded-full border border-line-strong px-4 py-2">Learn more</span>
          <span className="text-muted">Settings · Profile · Help</span>
        </Specimen>
      );
    case "Accent":
      return (
        <Specimen fileId={fileId} className="text-3xl text-[color-mix(in_oklab,var(--sw)_70%,var(--ink))] italic">
          {sample}
        </Specimen>
      );
    default:
      return (
        <Specimen fileId={fileId} className="text-3xl">
          {sample}
        </Specimen>
      );
  }
}

function RolePicker({ projectId, familyId, role }: { projectId: string; familyId: string; role: ProjectRole }) {
  const [, start] = useTransition();
  return (
    <Menu>
      <MenuTrigger asChild>
        <button className="flex h-7 items-center gap-1 rounded-full bg-sw-soft px-3 text-xs font-semibold tracking-wide text-[color-mix(in_oklab,var(--sw)_65%,var(--ink))] uppercase transition hover:brightness-95">
          {role} <ChevronDown className="size-3" />
        </button>
      </MenuTrigger>
      <MenuContent align="start">
        {PROJECT_ROLES.map((r) => (
          <MenuItem key={r} onSelect={() => start(() => setProjectRole(projectId, familyId, r))}>
            <span className="flex-1">{r}</span>
            {r === role && <Check className="!text-accent" />}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}

function RemoveButton({ projectId, familyId, name }: { projectId: string; familyId: string; name: string }) {
  const [, start] = useTransition();
  return (
    <button
      onClick={() =>
        start(async () => {
          await removeFamilyFromProject(projectId, familyId);
          toast(`Removed ${name} from the project`);
        })
      }
      className="ml-auto grid size-8 place-items-center rounded-full text-muted opacity-0 transition group-hover:opacity-100 hover:bg-hover hover:text-ink focus-visible:opacity-100"
      aria-label={`Remove ${name}`}
    >
      <X className="size-4" />
    </button>
  );
}

function AddFontsDialog({ open, onOpenChange, project }: { open: boolean; onOpenChange: (o: boolean) => void; project: ProjectSummary }) {
  const lib = useLibrary();
  const [q, setQ] = useState("");
  const [role, setRole] = useState<ProjectRole>("Heading");
  const [pending, start] = useTransition();
  const inProject = new Set(project.families.map((f) => f.id));
  const list = lib.families.filter((f) => f.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Add fonts" description="Pick a role, then tap the families you used." className="max-w-2xl">
      <div className="mb-3 flex flex-wrap gap-1.5">
        {PROJECT_ROLES.map((r) => (
          <button
            key={r}
            onClick={() => setRole(r)}
            className={cn(
              "rounded-full px-3 py-1.5 text-sm transition",
              role === r ? "bg-accent text-accent-ink" : "bg-sunken text-ink-soft hover:text-ink"
            )}
          >
            {r}
          </button>
        ))}
      </div>
      <label className="mb-3 flex h-11 items-center gap-2.5 rounded-2xl border border-line bg-card px-4 focus-within:border-accent/60">
        <Search className="size-4 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your library" className="w-full bg-transparent text-sm outline-none" autoFocus />
      </label>
      <div className="-mx-2 max-h-[50vh] overflow-y-auto px-2 scrollbar-thin">
        {list.length === 0 && <p className="py-10 text-center text-sm text-muted">No fonts match.</p>}
        <div className="grid gap-2 sm:grid-cols-2">
          {list.map((f) => {
            const added = inProject.has(f.id);
            return (
              <button
                key={f.id}
                disabled={added || pending}
                onClick={() => start(() => addFamilyToProject(project.id, f.id, role))}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition",
                  added ? "border-accent/30 bg-accent-soft/50" : "border-line hover:border-line-strong hover:bg-hover/50"
                )}
              >
                <Specimen fileId={f.primaryFileId} className="w-12 shrink-0 text-2xl">
                  Aa
                </Specimen>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{f.name}</span>
                  <span className="block text-xs text-muted">{plural(f.styleCount, "style")}</span>
                </span>
                {added ? <Check className="size-4 text-accent" /> : <Plus className="size-4 text-muted" />}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <Button onClick={() => onOpenChange(false)}>Done</Button>
      </div>
    </Dialog>
  );
}

function ProjectMenu({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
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
          <MenuItem danger onSelect={() => setConfirm(true)}>
            <Trash2 /> Delete project
          </MenuItem>
        </MenuContent>
      </Menu>
      <Dialog open={confirm} onOpenChange={setConfirm} title={`Delete ${name}?`} description="Your fonts stay in the library — only the project goes.">
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirm(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            disabled={pending}
            onClick={() =>
              start(async () => {
                await deleteProject(id);
                router.push("/projects");
              })
            }
          >
            Delete project
          </Button>
        </div>
      </Dialog>
    </>
  );
}
