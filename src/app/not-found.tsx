import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <p className="font-display-soft text-[8rem] leading-none text-accent/30 italic">?</p>
        <h1 className="mt-4 font-display-soft text-3xl">This page wandered off</h1>
        <Link href="/" className="mt-6 inline-block text-accent hover:underline">
          Back to your library
        </Link>
      </div>
    </div>
  );
}
