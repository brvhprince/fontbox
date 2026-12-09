import { ProjectsBoard } from "@/components/projects/projects-board";
import { requireUser } from "@/lib/auth";
import { getProjects } from "@/lib/queries";

export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const user = await requireUser();
  return <ProjectsBoard projects={await getProjects(user.id)} />;
}
