"use client";

import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
  hideClose
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  hideClose?: boolean;
}) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <D.Portal forceMount>
            <D.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-[#2a1d14]/25 backdrop-blur-[3px] dark:bg-black/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </D.Overlay>
            <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4">
              <D.Content asChild forceMount aria-describedby={description ? undefined : undefined}>
                <motion.div
                  className={cn(
                    "pointer-events-auto relative w-full max-w-lg rounded-3xl border border-line bg-card p-6 shadow-pop outline-none",
                    className
                  )}
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.15 } }}
                >
                  {title ? (
                    <D.Title className="font-display-soft pr-8 text-2xl font-medium tracking-tight">{title}</D.Title>
                  ) : (
                    <D.Title className="sr-only">Dialog</D.Title>
                  )}
                  {description ? (
                    <D.Description className="mt-1 text-sm text-muted">{description}</D.Description>
                  ) : (
                    <D.Description className="sr-only">Dialog</D.Description>
                  )}
                  {!hideClose && (
                    <D.Close className="absolute top-5 right-5 grid size-8 place-items-center rounded-full text-muted transition hover:bg-hover hover:text-ink">
                      <X className="size-4" />
                    </D.Close>
                  )}
                  <div className={title ? "mt-5" : undefined}>{children}</div>
                </motion.div>
              </D.Content>
            </div>
          </D.Portal>
        )}
      </AnimatePresence>
    </D.Root>
  );
}
