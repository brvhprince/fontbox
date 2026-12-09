"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { AuthState } from "@/lib/actions/auth";

export function AuthForm({
  mode,
  action
}: {
  mode: "login" | "register";
  action: (state: AuthState, form: FormData) => Promise<AuthState>;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const isLogin = mode === "login";

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mb-8 lg:hidden">
        <span className="grid size-11 place-items-center rounded-2xl bg-accent font-display-soft text-lg font-semibold text-accent-ink">Aa</span>
      </div>
      <h1 className="font-display-soft text-4xl font-medium tracking-tight">{isLogin ? "Welcome back" : "Make yourself at home"}</h1>
      <p className="mt-2 text-muted">{isLogin ? "Your fonts missed you." : "Create an account to start your type library."}</p>

      <form action={formAction} className="mt-8 grid gap-4">
        {!isLogin && (
          <div>
            <Label htmlFor="name">Your name</Label>
            <Input id="name" name="name" autoComplete="name" placeholder="What should we call you?" />
          </div>
        )}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state?.email} placeholder="you@studio.com" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={isLogin ? "current-password" : "new-password"}
            placeholder={isLogin ? "••••••••" : "At least 8 characters"}
          />
        </div>
        <AnimatePresence>
          {state?.error && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-2xl bg-[color-mix(in_oklab,var(--sw-rose)_14%,var(--card))] px-4 py-3 text-sm text-[color-mix(in_oklab,var(--sw-rose)_70%,var(--ink))]"
              role="alert"
            >
              {state.error}
            </motion.p>
          )}
        </AnimatePresence>
        <Button type="submit" size="lg" disabled={pending} className="mt-2 w-full">
          {pending ? "One moment…" : isLogin ? "Sign in" : "Create account"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        {isLogin ? "New here? " : "Already have an account? "}
        <Link href={isLogin ? "/register" : "/login"} className="font-medium text-accent hover:underline">
          {isLogin ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </motion.div>
  );
}
