"use client";

import Image from "next/image";
import { Fragment, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";
import { Brush, Wrench } from "lucide-react";
import { SiCss, SiFigma, SiHtml5, SiJavascript, SiPhp, SiTailwindcss } from "react-icons/si";
import type { IconType } from "react-icons";
import { toolGroups, type ToolItem } from "../../content/site";

const TECH_STACK_LABEL = "Tech Stack";

// UBAH DI SINI — arah gerak strip: "left" = berjalan dari kanan ke kiri
const DIRECTION: "left" | "right" = "left";

// UBAH DI SINI — kecepatan strip dalam piksel per detik (desktop / mobile)
const SPEED_PX_PER_S = { desktop: 40, mobile: 30 };

const MOBILE_BREAKPOINT = 768;

const simpleIcons: Record<string, IconType> = {
  SiCss,
  SiCss3: SiCss,
  SiFigma,
  SiHtml5,
  SiJavascript,
  SiPhp,
  SiTailwindcss,
};

const marqueeCss = `
@keyframes tb-marquee-left {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
@keyframes tb-marquee-right {
  from { transform: translate3d(-50%, 0, 0); }
  to { transform: translate3d(0, 0, 0); }
}
.tb-track {
  will-change: transform;
}
.tb-track[data-direction="left"] {
  animation: tb-marquee-left var(--tb-duration, 40s) linear infinite;
}
.tb-track[data-direction="right"] {
  animation: tb-marquee-right var(--tb-duration, 40s) linear infinite;
}
.tb-track[data-paused="true"] {
  animation-play-state: paused;
}
@media (hover: hover) and (pointer: fine) {
  .tb-viewport:hover .tb-track {
    animation-play-state: paused;
  }
}
.tb-fade {
  -webkit-mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
  mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent);
}
.tb-static .tb-item {
  padding-right: 0;
}
@media (prefers-reduced-motion: reduce) {
  .tb-track {
    animation: none !important;
  }
}
`;

function ToolIcon({ tool }: { tool: ToolItem }) {
  const [imageFailed, setImageFailed] = useState(false);
  const iconClass = "h-8 w-8 md:h-10 md:w-10";

  if (tool.image && !imageFailed) {
    return (
      <Image
        src={`/images/${tool.image}`}
        alt=""
        aria-hidden="true"
        width={40}
        height={40}
        unoptimized
        onError={() => setImageFailed(true)}
        className={`${iconClass} object-contain brightness-0 invert`}
      />
    );
  }

  const Icon = tool.icon === "Wrench" ? Wrench : tool.icon === "Brush" ? Brush : simpleIcons[tool.icon] ?? Brush;
  return <Icon aria-hidden="true" className={iconClass} />;
}

function StackTool({ tool }: { tool: ToolItem }) {
  return (
    <div className="tb-item group relative flex shrink-0 flex-col items-center pr-10 md:pr-16">
      <div className="relative flex h-8 w-8 items-center justify-center md:h-10 md:w-10">
        <span className="flex items-center justify-center text-[rgba(255,255,255,0.92)] transition-transform duration-300 ease-out group-hover:scale-110">
          <ToolIcon tool={tool} />
        </span>
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-[calc(100%+2px)] left-1/2 z-20 w-40 -translate-x-1/2 rounded-md border border-white/10 bg-[#111111] px-2 py-1 text-center font-sans text-[10px] leading-[12px] text-white/85 opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100"
        >
          {tool.note}
        </span>
      </div>
      <span className="mt-2 whitespace-nowrap font-mono text-[11px] leading-none tracking-[0.02em] text-[#8a8a8a] transition-colors duration-300 group-hover:text-white">
        {tool.name}
      </span>
    </div>
  );
}

function StackLabel() {
  return (
    <div className="tb-item flex shrink-0 items-center gap-2.5 pr-10 md:gap-3 md:pr-16">
      <span aria-hidden="true" className="text-[18px] leading-none text-[var(--accent)] md:text-[20px]">✦</span>
      <span className="whitespace-nowrap font-display text-[22px] leading-none text-white md:text-[28px]">{TECH_STACK_LABEL}</span>
    </div>
  );
}

function StackDivider() {
  return <span aria-hidden="true" className="tb-item mr-10 h-6 w-px shrink-0 bg-[rgba(255,255,255,0.12)] md:mr-16" />;
}

function StackDot() {
  return (
    <span aria-hidden="true" className="tb-item flex shrink-0 items-center pr-10 md:pr-16">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
    </span>
  );
}

function StackItems({ withDot = false }: { withDot?: boolean }) {
  return (
    <Fragment>
      <StackLabel />
      {toolGroups.map((group, groupIndex) => (
        <Fragment key={group.title}>
          {groupIndex > 0 && <StackDivider />}
          {group.items.map((tool) => (
            <StackTool key={`${group.title}-${tool.name}`} tool={tool} />
          ))}
        </Fragment>
      ))}
      {withDot && <StackDot />}
    </Fragment>
  );
}

function StackListForScreenReaders() {
  return (
    <div className="sr-only">
      <h2>{TECH_STACK_LABEL}</h2>
      <ul>
        {toolGroups.map((group) => (
          <li key={group.title}>
            <span>{group.title}</span>
            <ul>
              {group.items.map((tool) => (
                <li key={tool.name}>
                  {tool.name}: {tool.note}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StaticStack() {
  return (
    <div className="tb-static py-7">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-6 px-5 md:gap-x-16 md:px-8">
        <StackItems />
      </div>
    </div>
  );
}

function MarqueeStack() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [setWidth, setSetWidth] = useState(0);
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);

  useEffect(() => {
    const viewport = viewportRef.current;
    const firstSet = firstSetRef.current;
    if (!viewport || !firstSet) return;

    const measure = () => {
      setViewportWidth(viewport.getBoundingClientRect().width);
      setSetWidth(firstSet.getBoundingClientRect().width);
    };

    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(firstSet);
    measure();

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0 });
    observer.observe(viewport);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => setTabHidden(document.hidden);
    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const copies = setWidth > 0 && viewportWidth > 0 ? Math.max(1, Math.ceil(viewportWidth / setWidth)) : 1;
  const groupWidth = setWidth * copies;
  const speed = viewportWidth > 0 && viewportWidth < MOBILE_BREAKPOINT ? SPEED_PX_PER_S.mobile : SPEED_PX_PER_S.desktop;
  const duration = groupWidth > 0 ? groupWidth / speed : 0;
  const ready = groupWidth > 0;
  const paused = !ready || !inView || tabHidden || touchPaused;

  const trackStyle = { "--tb-duration": `${duration.toFixed(3)}s` } as CSSProperties;

  return (
    <div
      ref={viewportRef}
      className="tb-viewport tb-fade py-7"
      onTouchStart={() => setTouchPaused(true)}
      onTouchEnd={() => setTouchPaused(false)}
      onTouchCancel={() => setTouchPaused(false)}
    >
      <div className="tb-track flex w-max" data-direction={DIRECTION} data-paused={paused ? "true" : "false"} style={trackStyle}>
        {[0, 1].map((groupIndex) => (
          <div key={groupIndex} className="flex shrink-0" aria-hidden="true">
            {Array.from({ length: copies }).map((_, copyIndex) => (
              <div key={copyIndex} ref={groupIndex === 0 && copyIndex === 0 ? firstSetRef : undefined} className="flex shrink-0 items-center">
                <StackItems withDot />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Toolbox() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      aria-label="Tech stack"
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-x-clip border-y border-[rgba(200,205,212,0.10)]"
    >
      <style>{marqueeCss}</style>
      <StackListForScreenReaders />
      <div aria-hidden="true">{reducedMotion ? <StaticStack /> : <MarqueeStack />}</div>
    </section>
  );
}
