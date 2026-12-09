import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ProjectView } from "@/components/projects/project-view";
import { requireUser } from "@/lib/auth";
import { getProject } from "@/lib/queries";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await requireUser();
  return { title: (await getProject(user.id, (await params).id))?.name ?? "Project" };
}

export default async function ProjectPage({ params }: Props) {
  const user = await requireUser();
  const project = await getProject(user.id, (await params).id);
  if (!project) redirect("/projects");
  return <ProjectView project={project} />;
}
