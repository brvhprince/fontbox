"use client";

import { unzip } from "fflate";
import { Check, ChevronDown, CircleAlert, Copy, FileArchive, Loader2, Upload, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition } from "react";

import type { IngestResult } from "@/lib/fonts/ingest";
import { cn, plural, relativeTime } from "@/lib/utils";

const FONT_EXT = /\.(ttf|otf|woff2?)$/i;
const ACCEPT = ".ttf,.otf,.woff,.woff2,.zip";
const CONCURRENCY = 3;

type Item = {
  id: string;
  name: string;
  file: File;
  state: "queued" | "uploading" | "done";
  result?: IngestResult;
};

type Ctx = { openPicker: () => void; addFiles: (files: File[]) => void };
const UploadContext = createContext<Ctx>({ openPicker: () => {}, addFiles: () => {} });
export const useUpload = () => useContext(UploadContext);

/** Pull font files out of a .zip in the browser (skips macOS junk folders) */
function extractZip(zip: File): Promise<File[]> {
  return zip.arrayBuffer().then(
    (buf) =>
      new Promise((resolve) => {
        unzip(
          new Uint8Array(buf),
          { filter: (f) => FONT_EXT.test(f.name) && !/(^|\/)(__MACOSX|\.)/.test(f.name) },
          (err, out) => {
            if (err) return resolve([]);
            resolve(
              Object.entries(out).map(
                ([path, data]) => new File([new Uint8Array(data)], path.split("/").pop()!)
              )
            );
          }
        );
      })
  );
}

async function uploadOne(file: File): Promise<IngestResult> {
  const body = new FormData();
  body.append("file", file);
  try {
    const res = await fetch("/api/upload", { method: "POST", body });
    if (res.status === 401) return { status: "error", message: "Your session expired — sign in again." };
    try {
      return (await res.json()) as IngestResult;
    } catch {
      return { status: "error", message: `The server couldn't process this file (HTTP ${res.status}).` };
    }
  } catch {
    return { status: "error", message: "Upload failed — check your connection." };
  }
}

export function UploadManager({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [unpacking, setUnpacking] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [, startTransition] = useTransition();

  // The queue lives in a ref so the worker loop always sees the latest state;
  // React state is just a mirror for rendering.
  const queue = useRef<Item[]>([]);
  const active = useRef(0);
  const lastRefresh = useRef(0);
  const sync = useCallback(() => setItems([...queue.current]), []);
  const update = useCallback(
    (id: string, p: Partial<Item>) => {
      queue.current = queue.current.map((it) => (it.id === id ? { ...it, ...p } : it));
      sync();
    },
    [sync]
  );

  // Let new fonts appear in the library while a big batch is still going
  const refreshLibrary = useCallback(
    (force: boolean) => {
      const now = Date.now();
      if (!force && now - lastRefresh.current < 3000) return;
      lastRefresh.current = now;
      startTransition(() => router.refresh());
    },
    [router]
  );

  const pump = useCallback(() => {
    while (active.current < CONCURRENCY) {
      const item = queue.current.find((it) => it.state === "queued");
      if (!item) break;
      active.current++;
      update(item.id, { state: "uploading" });
      uploadOne(item.file).then((result) => {
        active.current--;
        update(item.id, { state: "done", result });
        const finished = active.current === 0 && !queue.current.some((it) => it.state === "queued");
        if (finished) refreshLibrary(true);
        else if (result.status === "added") refreshLibrary(false);
        pump();
      });
    }
  }, [update, refreshLibrary]);

  const addFiles = useCallback(
    async (files: File[]) => {
      setCollapsed(false);
      const expanded: File[] = [];
      const rejected: Item[] = [];
      const zips = files.filter((f) => /\.zip$/i.test(f.name));
      setUnpacking((n) => n + zips.length);
      for (const f of files) {
        if (/\.zip$/i.test(f.name)) {
          const inside = await extractZip(f);
          setUnpacking((n) => n - 1);
          if (inside.length) expanded.push(...inside);
          else
            rejected.push({
              id: crypto.randomUUID(),
              name: f.name,
              file: f,
              state: "done",
              result: { status: "error", message: "No font files inside this zip." }
            });
        } else if (FONT_EXT.test(f.name)) expanded.push(f);
        else
          rejected.push({
            id: crypto.randomUUID(),
            name: f.name,
            file: f,
            state: "done",
            result: { status: "error", message: "Not a font file." }
          });
      }
      const queued: Item[] = expanded.map((file) => ({ id: crypto.randomUUID(), name: file.name, file, state: "queued" }));
      // Start a fresh summary unless a batch is still running
      const running = queue.current.some((it) => it.state !== "done");
      queue.current = [...(running ? queue.current : []), ...queued, ...rejected];
      sync();
      pump();
    },
    [pump, sync]
  );

  const dismiss = () => {
    queue.current = [];
    sync();
  };

  // Drop fonts anywhere in the app
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes("Files");
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth++;
      setDragging(true);
    };
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      if (--depth <= 0) {
        depth = 0;
        setDragging(false);
      }
    };
    const over = (e: DragEvent) => hasFiles(e) && e.preventDefault();
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      addFiles([...(e.dataTransfer?.files ?? [])]);
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, [addFiles]);

  // Once a batch finishes, tuck the panel down to its summary line
  const allDone = items.length > 0 && unpacking === 0 && items.every((i) => i.state === "done");
  useEffect(() => {
    if (!allDone) return;
    const t = setTimeout(() => setCollapsed(true), 5000);
    return () => clearTimeout(t);
  }, [allDone]);

  const done = items.filter((i) => i.state === "done");
  const busy = items.length - done.length;
  const added = done.filter((i) => i.result?.status === "added" && !i.result.alternateFormat).length;
  const formats = done.filter((i) => i.result?.status === "added" && i.result.alternateFormat).length;
  const dupes = done.filter((i) => i.result?.status === "duplicate").length;
  const errors = done.filter((i) => i.result?.status === "error").length;
  const showPanel = items.length > 0 || unpacking > 0;

  return (
    <UploadContext.Provider value={{ openPicker: () => inputRef.current?.click(), addFiles }}>
      {children}
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          addFiles([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />

      <AnimatePresence>
        {dragging && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-[70] grid place-items-center bg-paper/70 p-6 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95 }}
              className="grid w-full max-w-xl place-items-center gap-4 rounded-[2.5rem] border-2 border-dashed border-accent/50 bg-card/90 px-10 py-16 text-center shadow-pop"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}
                className="grid size-16 place-items-center rounded-3xl bg-accent-soft text-accent"
              >
                <Upload className="size-7" />
              </motion.div>
              <div>
                <p className="font-display-soft text-3xl font-medium">Drop to add to your box</p>
                <p className="mt-2 text-muted">TTF, OTF, WOFF, WOFF2, or a .zip of them. Duplicates get spotted for you.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            className="fixed right-4 bottom-4 z-[60] w-[min(400px,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-line bg-card shadow-pop"
          >
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="grid size-9 place-items-center rounded-2xl bg-accent-soft text-accent">
                {busy || unpacking ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {unpacking && !busy
                    ? `Unpacking ${plural(unpacking, "zip")}…`
                    : busy
                      ? `Adding fonts · ${done.length} of ${items.length}`
                      : "All done"}
                </p>
                <p className="truncate text-xs text-muted">
                  {[
                    added && `${added} added`,
                    formats && `${formats} extra format${formats === 1 ? "" : "s"}`,
                    dupes && `${dupes} already in your box`,
                    errors && `${errors} skipped`
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Reading font files"}
                </p>
              </div>
              <button
                onClick={() => setCollapsed((c) => !c)}
                className="grid size-8 place-items-center rounded-full text-muted transition hover:bg-hover hover:text-ink"
                aria-label={collapsed ? "Expand" : "Collapse"}
              >
                <ChevronDown className={cn("size-4 transition-transform", collapsed && "rotate-180")} />
              </button>
              {!busy && !unpacking && (
                <button
                  onClick={dismiss}
                  className="grid size-8 place-items-center rounded-full text-muted transition hover:bg-hover hover:text-ink"
                  aria-label="Dismiss"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
            {items.length > 0 && (
              <div className="mx-4 mb-3 h-1.5 overflow-hidden rounded-full bg-sunken">
                <motion.div
                  className="h-full rounded-full bg-accent"
                  animate={{ width: `${(done.length / items.length) * 100}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                />
              </div>
            )}
            <AnimatePresence initial={false}>
              {!collapsed && items.length > 0 && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  className="max-h-80 overflow-y-auto border-t border-line scrollbar-thin"
                >
                  <UploadList items={items} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </UploadContext.Provider>
  );
}

/** In-flight first, then newest results; long queues are summarised rather than rendered */
function UploadList({ items }: { items: Item[] }) {
  const uploading = items.filter((i) => i.state === "uploading");
  const finished = items.filter((i) => i.state === "done").reverse();
  const waiting = items.filter((i) => i.state === "queued");
  const rows = [...uploading, ...finished].slice(0, 120);
  const hidden = uploading.length + finished.length - rows.length;
  return (
    <ul>
      {rows.map((item) => (
        <UploadRow key={item.id} item={item} />
      ))}
      {waiting.length > 0 && (
        <li className="px-4 py-2.5 text-xs text-muted">
          {plural(waiting.length, "more file")} waiting their turn…
        </li>
      )}
      {hidden > 0 && <li className="px-4 py-2.5 text-xs text-muted">…and {hidden} earlier</li>}
    </ul>
  );
}

function UploadRow({ item }: { item: Item }) {
  const r = item.result;
  return (
    <motion.li initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex items-start gap-3 px-4 py-2.5">
      <span className="mt-0.5">
        {item.state !== "done" ? (
          <Loader2 className={cn("size-4 text-muted", item.state === "uploading" && "animate-spin text-accent")} />
        ) : r?.status === "added" ? (
          <Check className="size-4 text-[var(--sw-sage)]" />
        ) : r?.status === "duplicate" ? (
          <Copy className="size-4 text-[var(--sw-butter)]" />
        ) : (
          <CircleAlert className="size-4 text-[var(--sw-rose)]" />
        )}
      </span>
      <div className="min-w-0 flex-1 text-sm">
        <p className="truncate font-medium text-ink">{item.name}</p>
        <p className="text-xs text-muted">
          {item.state === "queued" && "Waiting…"}
          {item.state === "uploading" && "Reading the font…"}
          {r?.status === "added" && (
            <>
              {r.alternateFormat ? `${r.format.toUpperCase()} version of ${r.style} in ` : r.newFamily ? "New family " : "Added to "}
              <Link href={`/families/${r.familyId}`} className="font-medium text-accent hover:underline">
                {r.familyName}
              </Link>
              {!r.alternateFormat && <> · {r.style}</>}
            </>
          )}
          {r?.status === "duplicate" && (
            <>
              Already have this — it&apos;s in{" "}
              <Link href={`/families/${r.familyId}`} className="font-medium text-accent hover:underline">
                {r.familyName}
              </Link>
              , added {relativeTime(r.addedAt)}
            </>
          )}
          {r?.status === "error" && r.message}
        </p>
      </div>
    </motion.li>
  );
}

export function UploadDropCard({ className }: { className?: string }) {
  const { openPicker } = useUpload();
  return (
    <button
      onClick={openPicker}
      className={cn(
        "group grid w-full place-items-center gap-3 rounded-3xl border-2 border-dashed border-line-strong bg-card/60 px-6 py-10 text-center transition hover:border-accent/60 hover:bg-card",
        className
      )}
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent transition-transform duration-300 ease-spring group-hover:-translate-y-1 group-hover:rotate-[-6deg]">
        <FileArchive className="size-6" />
      </span>
      <span>
        <span className="block font-medium text-ink">Drop font files or a .zip anywhere</span>
        <span className="text-sm text-muted">or click to browse — TTF, OTF, WOFF & WOFF2</span>
      </span>
    </button>
  );
}
