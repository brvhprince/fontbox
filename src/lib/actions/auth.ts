"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";

import { categories, db, users } from "@/db";
import { createSession, destroySession } from "@/lib/auth";
import { DEFAULT_CATEGORIES } from "@/lib/palette";

export type AuthState = { error?: string; email?: string } | undefined;

const credentials = z.object({
  email: z.string().trim().toLowerCase().email("That email doesn't look right."),
  password: z.string().min(8, "Use at least 8 characters for your password.")
});

export async function login(_prev: AuthState, form: FormData): Promise<AuthState> {
  const parsed = credentials.safeParse(Object.fromEntries(form));
  const email = String(form.get("email") ?? "");
  if (!parsed.success) return { error: parsed.error.issues[0].message, email };

  const user = await db.query.users.findFirst({ where: eq(users.email, parsed.data.email) });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return { error: "Email or password is incorrect.", email };
  }
  await createSession(user.id);
  redirect("/");
}

export async function register(_prev: AuthState, form: FormData): Promise<AuthState> {
  const parsed = credentials
    .extend({ name: z.string().trim().max(60).optional() })
    .safeParse(Object.fromEntries(form));
  const email = String(form.get("email") ?? "");
  if (!parsed.success) return { error: parsed.error.issues[0].message, email };

  const taken = await db.query.users.findFirst({ where: eq(users.email, parsed.data.email) });
  if (taken) return { error: "There's already an account with that email.", email };

  const [user] = await db
    .insert(users)
    .values({
      email: parsed.data.email,
      name: parsed.data.name || null,
      passwordHash: await bcrypt.hash(parsed.data.password, 12)
    })
    .returning();

  // Start everyone off with the classic type classifications
  await db
    .insert(categories)
    .values(DEFAULT_CATEGORIES.map((c, position) => ({ ...c, position, userId: user.id })));

  await createSession(user.id);
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
