import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";

const SPECIMENS = [
  { text: "Aa", className: "top-[8%] left-[10%] text-[9rem] font-display-soft italic", r: "-8deg", d: "0s" },
  { text: "&", className: "top-[14%] right-[12%] text-[11rem] font-display-soft", r: "12deg", d: "1.4s" },
  { text: "Rg", className: "bottom-[28%] left-[14%] text-8xl font-sans font-extrabold", r: "6deg", d: "0.7s" },
  { text: "{ }", className: "bottom-[10%] right-[16%] text-7xl font-mono", r: "-6deg", d: "2.1s" },
  { text: "fi", className: "top-[44%] right-[36%] text-7xl font-display-soft font-light", r: "-14deg", d: "1s" }
];

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getCurrentUser()) redirect("/");
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden bg-[color-mix(in_oklab,var(--accent)_88%,#000)] text-[#fff6ee] lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(255_220_190/0.35),transparent_55%),radial-gradient(circle_at_80%_90%,rgb(120_60_30/0.5),transparent_60%)]" />
        {SPECIMENS.map((s) => (
          <span
            key={s.text}
            aria-hidden
            className={`absolute animate-float opacity-25 select-none ${s.className}`}
            style={{ "--r": s.r, animationDelay: s.d } as React.CSSProperties}
          >
            {s.text}
          </span>
        ))}
        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-2xl bg-[#fff6ee] font-display-soft text-lg font-semibold text-[var(--accent)]">
              Aa
            </span>
            <span className="font-display-soft text-2xl">fontbox</span>
          </div>
          <div className="max-w-md">
            <p className="font-display-soft text-5xl leading-[1.05] font-medium">Every font you own, finally in one cozy place.</p>
            <p className="mt-4 text-[#fff6ee]/75">
              Stop re-downloading the same typefaces. See them all at a glance, tag them your way, and remember exactly
              what you used on every project.
            </p>
          </div>
        </div>
      </div>
      <div className="grid place-items-center px-6 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
