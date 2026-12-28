"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import { flipbookChapters, flipbookPages } from "@/lib/flipbook";

const COUNT = flipbookPages.length;
const file = (i: number, width: 1000 | 2000) => `/flipbook/${String(i + 1).padStart(2, "0")}-${width}.webp`;
const srcSet = (i: number) => `${file(i, 1000)} 1000w, ${file(i, 2000)} 2000w`;
const SIZES = "(min-width: 1152px) 1104px, 100vw";

/** One half of a page. Every page is a full spread, so the spine runs down its middle. */
function Half({ page, side, className = "" }: { page: number; side: "left" | "right"; className?: string }) {
  return (
    <div className={`absolute inset-y-0 overflow-hidden ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={file(page, 1000)} srcSet={srcSet(page)} sizes={SIZES} alt="" draggable={false}
        className={`absolute top-0 h-full w-[200%] max-w-none select-none ${side === "left" ? "left-0" : "right-0"}`}
      />
    </div>
  );
}

export function Flipbook() {
  const [page, setPage] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const busy = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback(async (to: number) => {
    if (busy.current || to === page || to < 0 || to >= COUNT) return;
    busy.current = true;
    // Wait for the next page, so the leaf never turns over to a blank sheet.
    const img = new Image();
    img.sizes = SIZES;
    img.srcset = srcSet(to);
    await img.decode().catch(() => {});
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPage(to);
      busy.current = false;
    } else setTarget(to);
  }, [page]);

  const finish = () => {
    if (target !== null) setPage(target);
    setTarget(null);
    busy.current = false;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight") go(page + 1);
      if (e.key === "ArrowLeft") go(page - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, page]);

  // Fetch the neighbours ahead of time.
  useEffect(() => {
    for (const i of [page + 1, page + 2, page - 1]) {
      if (i < 0 || i >= COUNT) continue;
      const img = new Image();
      img.sizes = SIZES;
      img.srcset = srcSet(i);
    }
  }, [page]);

  // Turning forwards or backwards moves the same leaf between the lower and the higher page.
  const low = target === null ? page : Math.min(page, target);
  const high = target === null ? page : Math.max(page, target);
  const shown = target ?? page;
  const chapter = flipbookChapters.findLastIndex((c) => c.page <= shown);

  return (
    // On wide, short screens the height sets the size, so the controls stay in view.
    <div className="mx-auto sm:max-w-[max(36rem,calc((100dvh-15rem)*2000/1415))]">
      <div
        role="group" aria-roledescription="flipbook" aria-label={flipbookPages[shown]}
        className="flipbook relative aspect-[2000/1415] w-full touch-pan-y"
        onPointerDown={(e) => { swipe.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => {
          const start = swipe.current;
          swipe.current = null;
          if (!start) return;
          const dx = e.clientX - start.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - start.y)) return go(page + (dx < 0 ? 1 : -1));
          if (Math.abs(dx) > 8 || Math.abs(e.clientY - start.y) > 8) return;
          const box = e.currentTarget.getBoundingClientRect();
          go(page + (e.clientX > box.left + box.width / 2 ? 1 : -1));
        }}
        onPointerCancel={() => { swipe.current = null; }}
      >
        <Half page={low} side="left" className="left-0 w-1/2 rounded-l-md" />
        <Half page={high} side="right" className="right-0 w-1/2 rounded-r-md" />
        {target !== null && (
          <div className={`flip-leaf ${target > page ? "flip-next" : "flip-prev"}`} onAnimationEnd={(e) => { if (e.target === e.currentTarget) finish(); }}>
            <div className="flip-face"><Half page={low} side="right" className="inset-x-0 rounded-r-md" /></div>
            <div className="flip-face flip-back"><Half page={high} side="left" className="inset-x-0 rounded-l-md" /></div>
          </div>
        )}
        <div className="flip-spine" aria-hidden />
      </div>

      <div className="mt-6 flex items-center gap-2 sm:gap-3">
        <button type="button" className="btn-ghost w-10 shrink-0 !p-0" aria-label="Previous page" disabled={shown === 0} onClick={() => go(page - 1)}><ArrowLeft size={16} aria-hidden /></button>
        <button type="button" className="btn-ghost w-10 shrink-0 !p-0" aria-label="Next page" disabled={shown === COUNT - 1} onClick={() => go(page + 1)}><ArrowRight size={16} aria-hidden /></button>
        <p className="shrink-0 whitespace-nowrap text-sm tabular-nums text-muted" aria-live="polite">
          <span className="sr-only">{flipbookPages[shown]}, page </span>{shown + 1} / {COUNT}
        </p>
        <select
          aria-label="Jump to section" className="input ml-auto h-10 !w-auto min-w-0 max-w-36 sm:max-w-none"
          value={flipbookChapters[chapter].page} onChange={(e) => go(Number(e.target.value))}
        >
          {flipbookChapters.map((c) => <option key={c.page} value={c.page}>{c.label}</option>)}
        </select>
        <button type="button" aria-label="Enlarge page" className="btn-ghost w-10 shrink-0 !p-0 sm:w-auto sm:!px-4" onClick={() => dialog.current?.showModal()}><Maximize2 size={16} aria-hidden /> <span className="hidden sm:inline">Enlarge</span></button>
      </div>

      <dialog ref={dialog} aria-label={flipbookPages[shown]} className="m-0 h-dvh max-h-none w-screen max-w-none overflow-auto bg-black">
        {/* Never narrower than 1000px: on a phone the text stays readable and the page scrolls. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={file(shown, 2000)} loading="lazy" alt={flipbookPages[shown]} className="mx-auto w-full min-w-[1000px] max-w-[calc(100dvh*2000/1415)]" />
        <button type="button" className="btn-ghost fixed right-4 top-4 w-10 !p-0" aria-label="Close" onClick={() => dialog.current?.close()}><X size={16} aria-hidden /></button>
      </dialog>
    </div>
  );
}
