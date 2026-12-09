import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { FamilyView } from "@/components/family/family-view";
import { requireUser } from "@/lib/auth";
import { getFamily } from "@/lib/queries";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const user = await requireUser();
  const family = await getFamily(user.id, (await params).id);
  return { title: family?.name ?? "Font" };
}

export default async function FamilyPage({ params }: Props) {
  const user = await requireUser();
  const family = await getFamily(user.id, (await params).id);
  // Deleted (or never existed) — head back to the library rather than a dead end
  if (!family) redirect("/");
  return <FamilyView key={family.id} family={family} />;
}
