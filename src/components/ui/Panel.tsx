"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { SiteCredit } from "../SiteCredit";
import { StepEyebrow } from "./StepEyebrow";

// Whether the person has pressed a key or tapped since the page loaded (see Panel).
let userActed = false;
if (typeof window !== "undefined") {
  const acted = () => {
    userActed = true;
  };
  window.addEventListener("pointerdown", acted, { capture: true, once: true });
  window.addEventListener("keydown", acted, { capture: true, once: true });
}

/**
 * The page panel: eyebrow, heading, lede, content and an optional footer of actions. Always open:
 * the landscape shows beside it (wide screens) or above it (phones). A new stamp is announced by
 * the passport button in the header, never over the panel.
 */
export function Panel({
  eyebrow,
  title,
  lede,
  foot,
  children,
  className = "",
}: {
  /** Defaults to the step of the current page (StepEyebrow). */
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lede?: React.ReactNode;
  foot?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  const path = usePathname();
  // Some stages change step without changing URL (a new title in the same panel). If the button
  // that was pressed disappeared with the old step, focus falls to <body>: bring it to the new
  // heading instead, so keyboard and screen-reader users are not sent back to the top (WCAG 2.4.3).
  // A new step also starts at the top of the panel, never halfway down the old one.
  const h1 = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const lastTitle = useRef<string | null>(null);
  useEffect(() => {
    const text = h1.current?.textContent ?? "";
    if (lastTitle.current !== null && lastTitle.current !== text) {
      if (body.current) body.current.scrollTop = 0;
      const a = document.activeElement;
      // Only after the person has done something: a title that changes on its own while the
      // page loads (the saved journey arriving) must not draw a focus box around it.
      if (userActed && (!a || a === document.body || !a.isConnected)) h1.current?.focus({ preventScroll: true });
    }
    lastTitle.current = text;
  });
  return (
    <section className={`panel fade-in ${className}`}>
      {/* The heading scrolls with the content: on a phone every pixel goes to what the person reads. */}
      <div className="panel-body" ref={body}>
        <header className="panel-head">
          <div className="panel-top">
            <p className="eyebrow">{eyebrow ?? <StepEyebrow path={path} />}</p>
          </div>
          <h1 ref={h1} tabIndex={-1}>
            {title}
          </h1>
          {lede && <p className="lede">{lede}</p>}
        </header>
        {children}
        {/* Phones: the corner credit has no room, so it closes each panel instead. */}
        <SiteCredit className="in-panel" />
      </div>
      {foot && <footer className="panel-foot">{foot}</footer>}
    </section>
  );
}
