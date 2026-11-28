"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Brush, Wrench } from "lucide-react";
import { SiCss, SiFigma, SiHtml5, SiJavascript, SiPhp, SiTailwindcss } from "react-icons/si";
import type { IconType } from "react-icons";
import type { Variants } from "framer-motion";
import { toolGroups, type ToolItem } from "../../content/site";

const simpleIcons: Record<string, IconType> = {
  SiCss,
  SiCss3: SiCss,
  SiFigma,
  SiHtml5,
  SiJavascript,
  SiPhp,
  SiTailwindcss,
};

function ToolIcon({ tool }: { tool: ToolItem }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (tool.image && !imageFailed) {
    return (
      <Image
        src={`/images/${tool.image}`}
        alt=""
        aria-hidden="true"
        width={32}
        height={32}
        unoptimized
        onError={() => setImageFailed(true)}
        className="h-7 w-7 object-contain brightness-0 invert"
      />
    );
  }

  const Icon = tool.icon === "Wrench" ? Wrench : tool.icon === "Brush" ? Brush : simpleIcons[tool.icon] ?? Brush;
  return <Icon aria-hidden="true" className="h-7 w-7" />;
}

function ToolTile({ tool, large, reducedMotion, active, onSelect, variants }: {
  tool: ToolItem;
  large: boolean;
  reducedMotion: boolean;
  active: boolean;
  onSelect: () => void;
  variants: Variants;
}) {
  return (
    <motion.button
      type="button"
      variants={variants}
      transition={{ duration: reducedMotion ? 0 : 0.35 }}
      onClick={onSelect}
      aria-label={`${tool.name}: ${tool.note}`}
      aria-expanded={active}
      className={`group relative flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.025] text-[#cfd3d8] transition-[transform,border-color,color,background-color] duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.045] hover:text-white focus-visible:-translate-y-0.5 focus-visible:border-white/20 focus-visible:text-white focus-visible:outline-none ${large ? "h-[88px] w-[88px] md:h-24 md:w-24" : "h-[68px] w-[68px] md:h-[72px] md:w-[72px]"}`}
    >
      <ToolIcon tool={tool} />
      <span className="max-w-full truncate px-1 font-mono text-[9px] leading-none tracking-[0.03em] text-white/75">{tool.name}</span>
      <span role="tooltip" className="pointer-events-none absolute bottom-[calc(100%+9px)] left-1/2 z-20 hidden w-40 -translate-x-1/2 rounded-lg border border-white/10 bg-[#111111] px-3 py-2 text-center font-sans text-[11px] leading-4 text-white/85 shadow-xl md:block md:opacity-0 md:transition-opacity md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
        {tool.note}
      </span>
    </motion.button>
  );
}

export default function Toolbox() {
  const reducedMotion = useReducedMotion();
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const totalTools = toolGroups.reduce((total, group) => total + group.items.length, 0);
  const tileVariants = reducedMotion
    ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0 } }
    : { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } };

  return (
    <section aria-label="Toolbox" className="w-full rounded-[24px] border border-white/[0.08] bg-[#181818] p-5 sm:p-6 md:p-7">
      <header className="mb-6 flex items-center justify-between border-b border-white/[0.08] pb-4">
        <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/55">Toolbox</h2>
        <span className="font-mono text-sm tabular-nums text-white/75">{String(totalTools).padStart(2, "0")}</span>
      </header>

      <div className="grid gap-7 md:grid-cols-2 md:gap-0">
        {toolGroups.map((group, groupIndex) => {
          const large = groupIndex === 0;
          return (
            <section key={group.title} aria-label={group.title} className={groupIndex === 1 ? "border-t border-white/[0.08] pt-6 md:ml-8 md:border-l md:border-t-0 md:pl-8 md:pt-0" : ""}>
              <div className="mb-4 flex min-h-5 items-center gap-2">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/60">{group.title}</h3>
                {!large && <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-white/45">Basic</span>}
              </div>
              <motion.div
                variants={{ hidden: {}, visible: { transition: { staggerChildren: reducedMotion ? 0 : 0.07 } } }}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                className={`grid items-start gap-3 ${large ? "grid-cols-3" : "grid-cols-2 min-[380px]:grid-cols-4"}`}
              >
                {group.items.map((tool) => (
                  <ToolTile
                    key={tool.name}
                    tool={tool}
                    large={large}
                    reducedMotion={Boolean(reducedMotion)}
                    active={selectedTool === tool.name}
                    onSelect={() => setSelectedTool((current) => current === tool.name ? null : tool.name)}
                    variants={tileVariants}
                  />
                ))}
              </motion.div>
              <div aria-live="polite" className="min-h-5 pt-2 text-center text-[11px] leading-5 text-white/50 md:hidden">
                {group.items.find((tool) => tool.name === selectedTool)?.note ?? ""}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
