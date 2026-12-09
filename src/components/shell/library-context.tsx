"use client";

import { createContext, useContext } from "react";

import type { LibraryData } from "@/lib/queries";

type Ctx = LibraryData & { user: { name: string | null; email: string } };

const LibraryContext = createContext<Ctx | null>(null);

export function LibraryProvider({ value, children }: { value: Ctx; children: React.ReactNode }) {
  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used inside the app shell");
  return ctx;
}
