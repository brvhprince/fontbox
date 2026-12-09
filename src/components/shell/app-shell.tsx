"use client";

import { Menu as MenuIcon, Search, Upload } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { Suspense, useState } from "react";

import { PreviewProvider } from "@/components/fonts/specimen";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { UploadManager, useUpload } from "@/components/upload/upload-manager";

import { CommandPalette } from "./command-palette";
import { LibraryProvider } from "./library-context";
import { NavProgress } from "./nav-progress";
import { Sidebar } from "./sidebar";

type ShellProps = { library: React.ComponentProps<typeof LibraryProvider>["value"]; children: React.ReactNode };

export function AppShell({ library, children }: ShellProps) {
  return (
    <LibraryProvider value={library}>
      <PreviewProvider>
        <UploadManager>
          <ShellInner>{children}</ShellInner>
        </UploadManager>
      </PreviewProvider>
    </LibraryProvider>
  );
}

function ShellInner({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const { openPicker } = useUpload();

  const sidebar = (onNavigate?: () => void) => (
    <Suspense>
      <Sidebar onOpenSearch={() => setSearchOpen(true)} onNavigate={onNavigate} />
    </Suspense>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      <Suspense>
        <NavProgress />
      </Suspense>
      <aside className="sticky top-0 hidden h-dvh border-r border-line/70 lg:block">{sidebar()}</aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center gap-2 border-b border-line/70 bg-paper/85 px-4 py-3 backdrop-blur-md lg:hidden">
        <button onClick={() => setDrawer(true)} className="grid size-9 place-items-center rounded-full hover:bg-hover" aria-label="Menu">
          <MenuIcon className="size-5" />
        </button>
        <Link href="/" className="font-display-soft text-xl font-medium">
          fontbox
        </Link>
        <div className="ml-auto flex gap-1">
          <button onClick={() => setSearchOpen(true)} className="grid size-9 place-items-center rounded-full hover:bg-hover" aria-label="Search">
            <Search className="size-5" />
          </button>
          <button onClick={openPicker} className="grid size-9 place-items-center rounded-full bg-accent text-accent-ink" aria-label="Add fonts">
            <Upload className="size-4" />
          </button>
        </div>
      </header>
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/25 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-[280px] bg-paper shadow-pop lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
            >
              {sidebar(() => setDrawer(false))}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="min-w-0">{children}</main>

      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} onNewProject={() => setProjectOpen(true)} />
      {projectOpen && <ProjectDialog open={projectOpen} onOpenChange={setProjectOpen} />}
    </div>
  );
}
