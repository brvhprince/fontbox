"use client";

import { FolderHeart, Plus } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import { Specimen } from "@/components/fonts/specimen";
import { Button } from "@/components/ui/button";
import { swatchVars } from "@/lib/palette";
import type { ProjectSummary } from "@/lib/queries";
import { plural, relativeTime } from "@/lib/utils";

import { ProjectDialog } from "./project-dialog";

export function ProjectsBoard({ projects }: { projects: ProjectSummary[] }) {
  const [creating, setCreating] = useState(false);

  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-8 pb-24 sm:px-8 lg:pt-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display-soft text-4xl font-medium tracking-tight sm:text-5xl">Projects</h1>
          <p className="mt-2 max-w-lg text-sm text-muted">
            A little memory for your work — which fonts went where, and what job they did.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Plus /> New project
        </Button>
      </header>

      {projects.length === 0 ? (
        <button
          onClick={() => setCreating(true)}
          className="group grid w-full place-items-center gap-4 rounded-[2.5rem] border-2 border-dashed border-line-strong bg-card/50 px-6 py-24 text-center transition hover:border-accent/50 hover:bg-card"
        >
          <span className="grid size-16 place-items-center rounded-3xl bg-accent-soft text-accent transition-transform duration-300 ease-spring group-hover:-rotate-6 group-hover:scale-105">
            <FolderHeart className="size-7" />
          </span>
          <span>
            <span className="block font-display-soft text-2xl">Start your first project</span>
            <span className="mt-1 block text-sm text-muted">Then pin fonts to it from anywhere in your library.</span>
          </span>
        </button>
      ) : (
        <div className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
          {projects.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 10) * 0.04 } }}
            >
              <ProjectCard project={p} />
            </motion.div>
          ))}
          <button
            onClick={() => setCreating(true)}
            className="grid min-h-72 place-items-center rounded-[1.75rem] border-2 border-dashed border-line-strong text-muted transition hover:border-accent/50 hover:text-accent"
          >
            <span className="flex flex-col items-center gap-2 text-sm font-medium">
              <Plus className="size-6" /> New project
            </span>
          </button>
        </div>
      )}

      {creating && <ProjectDialog open={creating} onOpenChange={setCreating} />}
    </div>
  );
}

function ProjectCard({ project }: { project: ProjectSummary }) {
  const heading = project.families.find((f) => f.role === "Heading") ?? project.families[0];
  const rest = project.families.filter((f) => f.id !== heading?.id).slice(0, 4);
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 400, damping: 28 }}>
      <Link
        href={`/projects/${project.id}`}
        style={swatchVars(project.color)}
        className="group flex min-h-72 flex-col overflow-hidden rounded-[1.75rem] border border-line bg-card shadow-soft transition-shadow duration-300 hover:shadow-lift"
      >
        <div className="relative flex flex-1 flex-col justify-end overflow-hidden bg-sw-soft p-6">
          <span className="absolute -top-10 -right-8 size-40 rounded-full bg-sw opacity-20 blur-2xl transition-transform duration-700 group-hover:scale-125" />
          {heading ? (
            <Specimen fileId={heading.primaryFileId} className="relative line-clamp-3 text-4xl leading-[1.05] text-[color-mix(in_oklab,var(--sw)_55%,var(--ink))]">
              {project.sampleText || project.name}
            </Specimen>
          ) : (
            <p className="relative font-display-soft text-4xl leading-[1.05] text-[color-mix(in_oklab,var(--sw)_55%,var(--ink))]">
              {project.name}
            </p>
          )}
          {rest.length > 0 && (
            <div className="relative mt-4 flex flex-wrap gap-1.5">
              {rest.map((f) => (
                <Specimen
                  key={f.id}
                  fileId={f.primaryFileId}
                  className="rounded-full bg-card/70 px-3 py-1 text-sm backdrop-blur"
                >
                  {f.name}
                </Specimen>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 px-6 py-4">
          <div className="min-w-0">
            <h3 className="truncate font-semibold">{project.name}</h3>
            <p className="truncate text-xs text-muted">
              {[project.client, project.year].filter(Boolean).join(" · ") || `Updated ${relativeTime(project.updatedAt)}`}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-sunken px-2.5 py-1 text-xs text-ink-soft">
            {plural(project.families.length, "font")}
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
