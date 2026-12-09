"use client";

import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 380, damping: 32 }}>
        <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
      </MotionConfig>
      <Toaster
        position="bottom-center"
        toastOptions={{
          classNames: {
            toast:
              "!rounded-2xl !border !border-line !bg-card !text-ink !shadow-pop !font-sans !gap-3 !px-4 !py-3",
            description: "!text-muted",
            actionButton: "!bg-accent !text-accent-ink !rounded-full"
          }
        }}
      />
    </ThemeProvider>
  );
}
