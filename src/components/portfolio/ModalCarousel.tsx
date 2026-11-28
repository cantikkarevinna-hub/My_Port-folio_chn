"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import type { WorkPage } from "@/lib/portfolio-types";

export default function ModalCarousel({ pages, title, index, onChange, onZoom, laptopMockup = false }: { pages: WorkPage[]; title: string; index: number; onChange: (index: number) => void; onZoom?: () => void; laptopMockup?: boolean }) {
  const pointerStartX = useRef<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [stripOverflow, setStripOverflow] = useState({ start: false, end: false });
  const reducedMotion = useReducedMotion();
  const page = pages[index];
  const move = (delta: number) => onChange((index + delta + pages.length) % pages.length);

  const syncStripOverflow = () => {
    const strip = stripRef.current;
    if (!strip) return;
    const start = strip.scrollLeft > 4;
    const end = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 4;
    setStripOverflow((current) => (current.start === start && current.end === end ? current : { start, end }));
  };

  useEffect(() => {
    syncStripOverflow();
    const strip = stripRef.current;
    if (!strip) return;
    const observer = new ResizeObserver(syncStripOverflow);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [pages.length]);

  const scrollStrip = (delta: number) => {
    stripRef.current?.scrollBy({ left: delta, behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <div className="min-w-0">
      <div className={laptopMockup ? "relative mx-auto aspect-[636/457] w-full max-w-full sm:max-w-[470px]" : "relative overflow-hidden rounded-[16px] border border-white/8 bg-[#111]"}>
        {laptopMockup ? (
          <>
            <div className="absolute left-[16.2%] top-[4.8%] z-0 h-[64%] w-[68%] overflow-hidden bg-[#1a100d]">
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={page.title}
                  initial={{ opacity: 0, x: reducedMotion ? 0 : 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: reducedMotion ? 0 : -24 }}
                  transition={{ duration: 0.25 }}
                  drag={pages.length > 1 && !laptopMockup ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onPointerDown={laptopMockup ? (event) => {
                    if (event.pointerType === "mouse" && event.button !== 0) return;
                    pointerStartX.current = event.clientX;
                  } : undefined}
                  onPointerUp={laptopMockup ? (event) => {
                    if (pointerStartX.current === null) return;
                    const distance = event.clientX - pointerStartX.current;
                    pointerStartX.current = null;
                    if (Math.abs(distance) > 60) move(distance < 0 ? 1 : -1);
                  } : undefined}
                  onPointerCancel={laptopMockup ? () => { pointerStartX.current = null; } : undefined}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) move(1);
                    else if (info.offset.x > 60) move(-1);
                  }}
                  className="absolute inset-0 cursor-grab active:cursor-grabbing"
                  style={{ touchAction: "pan-y" }}
                >
                  {page.src ? (
                    <Image
                      src={page.src}
                      alt={`${title}, ${page.title}`}
                      fill
                      sizes="(max-width: 1023px) 62vw, 440px"
                      className="select-none object-contain"
                      draggable={false}
                    />
                  ) : (
                    <ImagePlaceholder
                      alt={`${title}, ${page.title}`}
                      title={page.title}
                      aspectRatio="16 / 9"
                      rounded="rounded-none"
                      className="h-full w-full"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            <Image
              src="/images/laptop-mockup.png"
              alt=""
              fill
              sizes="(max-width: 1023px) 90vw, 740px"
              className="pointer-events-none z-10 select-none object-fill"
              draggable={false}
            />
            {pages.length > 1 && (
              <div className="pointer-events-none absolute -inset-x-4 top-[34%] z-20 flex justify-between sm:-inset-x-8">
                <button type="button" onClick={() => move(-1)} aria-label="Halaman sebelumnya" className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white shadow-lg sm:h-9 sm:w-9">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button type="button" onClick={() => move(1)} aria-label="Halaman berikutnya" className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white shadow-lg sm:h-9 sm:w-9">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={page.title}
                initial={{ opacity: 0, x: reducedMotion ? 0 : 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reducedMotion ? 0 : -24 }}
                transition={{ duration: 0.25 }}
                drag={pages.length > 1 ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onClick={pages.length === 1 ? onZoom : undefined}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) move(1);
                  else if (info.offset.x > 60) move(-1);
                }}
                className={pages.length === 1 && onZoom ? "cursor-zoom-in" : "cursor-grab active:cursor-grabbing"}
              >
                <ImagePlaceholder
                  src={page.src}
                  alt={`${title}, ${page.title}`}
                  title={page.title}
                  aspectRatio="16 / 9"
                  rounded="rounded-none"
                />
              </motion.div>
            </AnimatePresence>
            {pages.length > 1 && (
              <>
                <button type="button" onClick={() => move(-1)} aria-label="Halaman sebelumnya" className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white sm:h-9 sm:w-9">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button type="button" onClick={() => move(1)} aria-label="Halaman berikutnya" className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white sm:h-9 sm:w-9">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-[#8a8a8a]">
        <span>{page.caption ?? page.title}</span>
        <span>{index + 1} / {pages.length}</span>
      </div>
      {pages.length > 1 && (
        <div className="relative mt-3">
          <div
            ref={stripRef}
            onScroll={syncStripOverflow}
            className="flex gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {pages.map((item, pageIndex) => (
              <button
                key={item.title}
                type="button"
                onClick={() => onChange(pageIndex)}
                aria-label={`Buka ${item.title}`}
                aria-current={pageIndex === index}
                className={`w-20 shrink-0 overflow-hidden rounded-lg border ${pageIndex === index ? "border-white/60" : "border-white/10 opacity-60 hover:opacity-100"}`}
              >
                <ImagePlaceholder src={item.src} alt="" title={`${pageIndex + 1}`} aspectRatio="16 / 9" rounded="rounded-none" />
              </button>
            ))}
          </div>
          {stripOverflow.start && (
            <button
              type="button"
              onClick={() => scrollStrip(-160)}
              aria-label="Geser daftar slide ke kiri"
              className="absolute left-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#111]/90 text-white/80 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          {stripOverflow.end && (
            <button
              type="button"
              onClick={() => scrollStrip(160)}
              aria-label="Geser daftar slide ke kanan"
              className="absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#111]/90 text-white/80 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
