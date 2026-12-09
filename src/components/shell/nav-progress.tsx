"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

/* A slim bar across the top that shows a page is on its way. It starts on any
 * internal link click (or startNavProgress() before a router.push) and
 * finishes when the URL actually changes. */

const listeners = new Set<() => void>();
export const startNavProgress = () => listeners.forEach((fn) => fn());

/** router.push that also shows the progress bar */
export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (href: string) => {
      startNavProgress();
      router.push(href);
    },
    [router]
  );
}

export function NavProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  useEffect(() => {
    const start = () => setState("loading");
    listeners.add(start);
    // Capture phase: Next's <Link> calls preventDefault in its own handler
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      start();
    };
    document.addEventListener("click", onClick, true);
    return () => {
      listeners.delete(start);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  // The URL changed: the new page has arrived
  useEffect(() => {
    setState((s) => (s === "loading" ? "done" : s));
  }, [pathname, search]);

  useEffect(() => {
    if (state === "done") {
      const t = setTimeout(() => setState("idle"), 450);
      return () => clearTimeout(t);
    }
    if (state === "loading") {
      // never leave a bar hanging if a navigation was cancelled
      const t = setTimeout(() => setState("done"), 15000);
      return () => clearTimeout(t);
    }
  }, [state]);

  return (
    <AnimatePresence>
      {state !== "idle" && (
        <motion.div
          className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[3px]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.1 } }}
        >
          <motion.div
            className="h-full rounded-r-full bg-accent shadow-[0_0_12px_var(--accent),0_0_4px_var(--accent)]"
            initial={{ width: "0%" }}
            animate={
              state === "loading"
                ? { width: ["0%", "35%", "65%", "85%"], transition: { duration: 8, times: [0, 0.05, 0.3, 1], ease: "easeOut" } }
                : { width: "100%", transition: { duration: 0.2, ease: "easeOut" } }
            }
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
