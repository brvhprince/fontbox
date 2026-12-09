"use client";

import { Copy, FolderHeart, Tags } from "lucide-react";
import { motion } from "motion/react";

import { useLibrary } from "@/components/shell/library-context";
import { UploadDropCard } from "@/components/upload/upload-manager";

const FLOATERS = [
  { ch: "Aa", cls: "left-[6%] top-[12%] text-7xl font-display-soft italic", r: "-8deg", d: 0 },
  { ch: "&", cls: "right-[8%] top-[6%] text-8xl font-display-soft", r: "10deg", d: 1.2 },
  { ch: "g", cls: "left-[14%] bottom-[8%] text-6xl font-sans font-bold", r: "6deg", d: 0.6 },
  { ch: "Rr", cls: "right-[14%] bottom-[14%] text-5xl font-mono", r: "-4deg", d: 2 },
  { ch: "ß", cls: "left-[46%] top-[2%] text-5xl font-display-soft font-light", r: "-12deg", d: 1.6 }
];

const POINTS = [
  { icon: Copy, title: "Never download twice", body: "Every file is fingerprinted. Drop in something you already have and Fontbox tells you where it is." },
  { icon: Tags, title: "See everything at a glance", body: "Each font previews in its own face. Tag, categorise and favourite them however your brain works." },
  { icon: FolderHeart, title: "Remember what you used", body: "Pin families to projects with roles like Heading or Body, so past work is one click away." }
];

export function WelcomeEmpty() {
  const { user } = useLibrary();
  return (
    <div className="mx-auto max-w-4xl px-5 pt-10 pb-24 sm:px-8 lg:pt-16">
      <div className="relative overflow-hidden rounded-[2.5rem] border border-line bg-card px-6 py-16 text-center shadow-soft sm:px-12">
        {FLOATERS.map((f) => (
          <span
            key={f.ch}
            aria-hidden
            className={`pointer-events-none absolute animate-float text-accent/15 select-none ${f.cls}`}
            style={{ "--r": f.r, animationDelay: `${f.d}s` } as React.CSSProperties}
          >
            {f.ch}
          </span>
        ))}
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="relative text-sm text-muted">
          Welcome{user.name ? `, ${user.name.split(" ")[0]}` : ""} ✿
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.08 } }}
          className="relative mx-auto mt-3 max-w-xl font-display-soft text-5xl leading-[1.05] font-medium tracking-tight sm:text-6xl"
        >
          A cozy home for every font you own
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.16 } }}
          className="relative mx-auto mt-4 max-w-md text-ink-soft"
        >
          Gather the fonts scattered across your Downloads folder. Drop in files or whole zips and we&apos;ll sort them
          into families for you.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.24 } }} className="relative mx-auto mt-10 max-w-lg">
          <UploadDropCard />
        </motion.div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {POINTS.map((p, i) => (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.3 + i * 0.08 } }}
            className="rounded-3xl border border-line bg-card/70 p-5"
          >
            <span className="grid size-10 place-items-center rounded-2xl bg-accent-soft text-accent">
              <p.icon className="size-5" />
            </span>
            <h3 className="mt-4 font-semibold">{p.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{p.body}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
