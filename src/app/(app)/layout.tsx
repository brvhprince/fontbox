import { AppShell } from "@/components/shell/app-shell";
import { requireUser } from "@/lib/auth";
import { getLibrary } from "@/lib/queries";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const library = await getLibrary(user.id);
  return (
    <AppShell library={{ ...library, user: { name: user.name, email: user.email } }}>{children}</AppShell>
  );
}
