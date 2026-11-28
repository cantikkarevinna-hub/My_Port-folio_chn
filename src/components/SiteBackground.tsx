"use client";

import { useEffect, useRef, useState } from "react";
import { contourPaths, contourViewBox } from "@/lib/contours.generated";

// UBAH DI SINI
const SHOW_CONTOURS = true;
const SHOW_PEAK_RINGS = true;
const SHOW_GRAIN = true;
const SHOW_LIGHT_LEAK = true;
const SHOW_VIEWFINDER = true;

const sections = [
  { id: "home", name: "HOME" },
  { id: "about", name: "ABOUT" },
  { id: "photography", name: "PHOTOGRAPHY" },
  { id: "portfolio", name: "PORTFOLIO" },
  { id: "contact", name: "CONTACT" },
];

export function HeroPeakRings() {
  if (!SHOW_PEAK_RINGS) return null;

  const radii = [140, 190, 245, 300, 360, 420, 470, 520];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 1000"
      className="site-peak-rings pointer-events-none absolute left-1/2 top-1/2 z-0 aspect-square w-[min(1000px,180vw)] -translate-x-1/2 -translate-y-1/2 overflow-visible"
    >
      <g className="site-peak-rings__orbit">
        {radii.map((radius, index) => (
          <ellipse
            key={radius}
            cx="500"
            cy="500"
            rx={radius}
            ry={Math.max(radius * (0.76 + index * 0.006), 320 + index * 25)}
            transform={`rotate(${(index % 2 === 0 ? -1 : 1) * (index * 2.3)} 500 500)`}
            fill="none"
            stroke={index < 2 ? "rgba(239,35,60,0.30)" : "rgba(255,255,255,0.07)"}
            strokeWidth="1"
          />
        ))}
      </g>
    </svg>
  );
}

function Viewfinder() {
  const [activeSection, setActiveSection] = useState("home");
  const [hasSections, setHasSections] = useState(false);

  useEffect(() => {
    const targets = sections
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    const frame = requestAnimationFrame(() => setHasSections(targets.length > 0));
    if (!targets.length) return () => cancelAnimationFrame(frame);

    const observer = new IntersectionObserver((entries) => {
      const current = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (current) setActiveSection(current.target.id);
    }, { rootMargin: "-44% 0px -44% 0px", threshold: [0, 0.5, 1] });

    targets.forEach((element) => observer.observe(element));
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  if (!SHOW_VIEWFINDER || !hasSections) return null;
  const sectionIndex = sections.findIndex(({ id }) => id === activeSection);
  const active = sections[Math.max(sectionIndex, 0)];

  return (
    <div aria-hidden="true" className="site-viewfinder">
      <span className="site-viewfinder__corner site-viewfinder__corner--tl" />
      <span className="site-viewfinder__corner site-viewfinder__corner--tr" />
      <span className="site-viewfinder__corner site-viewfinder__corner--bl" />
      <span className="site-viewfinder__corner site-viewfinder__corner--br" />
      <span className="site-viewfinder__readout">{String(Math.max(sectionIndex + 1, 1)).padStart(2, "0")} / 05&nbsp; · &nbsp;{active.name}</span>
    </div>
  );
}

export default function SiteBackground() {
  const contour = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const element = contour.current;
    if (!element) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = window.matchMedia("(max-width: 767px)");
    let frame = 0;
    const updateParallax = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const offset = Math.max(-40, Math.min(40, window.scrollY * 0.025));
        element.style.setProperty("--site-parallax-y", `${offset}px`);
      });
    };

    const updateMotion = () => {
      if (reducedMotion.matches || mobile.matches) {
        window.removeEventListener("scroll", updateParallax);
        cancelAnimationFrame(frame);
        element.style.setProperty("--site-parallax-y", "0px");
      } else {
        window.addEventListener("scroll", updateParallax, { passive: true });
      }
    };

    updateMotion();
    reducedMotion.addEventListener("change", updateMotion);
    mobile.addEventListener("change", updateMotion);
    return () => {
      window.removeEventListener("scroll", updateParallax);
      reducedMotion.removeEventListener("change", updateMotion);
      mobile.removeEventListener("change", updateMotion);
      cancelAnimationFrame(frame);
      element.style.removeProperty("--site-parallax-y");
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="site-background">
        {SHOW_LIGHT_LEAK && (
          <div className="site-light-leaks">
            <span className="site-light-leak site-light-leak--red" />
            <span className="site-light-leak site-light-leak--white" />
          </div>
        )}
        {SHOW_CONTOURS && (
          <svg ref={contour} className="site-contours" viewBox={contourViewBox} preserveAspectRatio="xMidYMid slice">
            <g className="site-contours__drift">
              {contourPaths.map((path, index) => (
                <path
                  key={index}
                  d={path.d}
                  vectorEffect="non-scaling-stroke"
                  className={`site-contours__line${path.accent ? " site-contours__line--accent" : ""}${path.mobileHidden ? " site-contours__line--mobile-hidden" : ""}`}
                />
              ))}
            </g>
          </svg>
        )}
        {SHOW_GRAIN && (
          <svg className="site-grain" xmlns="http://www.w3.org/2000/svg">
            <filter id="site-film-grain">
              <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
            </filter>
            <rect width="100%" height="100%" filter="url(#site-film-grain)" />
          </svg>
        )}
      </div>
      {SHOW_VIEWFINDER && <Viewfinder />}
    </>
  );
}
