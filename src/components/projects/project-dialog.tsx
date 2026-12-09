"use client";

import { Check } from "lucide-react";

import { useNavigate } from "@/components/shell/nav-progress";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Textarea } from "@/components/ui/input";
import { createProject, updateProject } from "@/lib/actions/library";
import { SWATCHES, swatchVars } from "@/lib/palette";
import { cn } from "@/lib/utils";

export type ProjectFormValues = {
  name: string;
  client: string | null;
  year: number | null;
  description: string | null;
  color: string;
  sampleText: string | null;
};

export function ProjectDialog({
  open,
  onOpenChange,
  project
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  project?: ProjectFormValues & { id: string };
}) {
  const navigate = useNavigate();
  const [pending, start] = useTransition();
  const [color, setColor] = useState(project?.color ?? SWATCHES[Math.floor(Math.random() * SWATCHES.length)]);

  const submit = (form: FormData) => {
    const values = {
      name: String(form.get("name") ?? ""),
      client: String(form.get("client") ?? "") || null,
      year: form.get("year") ? Number(form.get("year")) : null,
      description: String(form.get("description") ?? "") || null,
      sampleText: String(form.get("sampleText") ?? "") || null,
      color
    };
    if (!values.name.trim()) {
      toast.error("Give the project a name");
      return;
    }
    start(async () => {
      if (project) {
        await updateProject(project.id, values);
        onOpenChange(false);
      } else {
        const created = await createProject(values);
        onOpenChange(false);
        navigate(`/projects/${created.id}`);
      }
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={project ? "Edit project" : "New project"}
      description={project ? undefined : "Keep track of the fonts you used — future you will thank you."}
    >
      <form action={submit} className="grid gap-4">
        <div>
          <Label htmlFor="p-name">Name</Label>
          <Input id="p-name" name="name" defaultValue={project?.name} placeholder="Bloom Bakery rebrand" autoFocus required />
        </div>
        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <div>
            <Label htmlFor="p-client">Client</Label>
            <Input id="p-client" name="client" defaultValue={project?.client ?? ""} placeholder="Optional" />
          </div>
          <div>
            <Label htmlFor="p-year">Year</Label>
            <Input id="p-year" name="year" type="number" defaultValue={project?.year ?? new Date().getFullYear()} />
          </div>
        </div>
        <div>
          <Label htmlFor="p-sample">Sample copy</Label>
          <Input
            id="p-sample"
            name="sampleText"
            defaultValue={project?.sampleText ?? ""}
            placeholder="A headline or tagline to preview the fonts with"
          />
        </div>
        <div>
          <Label htmlFor="p-desc">Notes</Label>
          <Textarea id="p-desc" name="description" defaultValue={project?.description ?? ""} placeholder="Brief, mood, where the files live…" />
        </div>
        <div>
          <Label>Colour</Label>
          <div className="flex flex-wrap gap-2">
            {SWATCHES.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => setColor(s)}
                style={swatchVars(s)}
                className={cn(
                  "grid size-9 place-items-center rounded-full bg-sw text-white transition-transform duration-200 ease-spring hover:scale-110",
                  color === s && "scale-110 ring-4 ring-sw/25"
                )}
                aria-label={s}
              >
                {color === s && <Check className="size-4" />}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-2 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={pending}>
            {project ? "Save changes" : "Create project"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
