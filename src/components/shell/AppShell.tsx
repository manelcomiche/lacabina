"use client";

// The frame around every page: the sky and the 3D scene behind it, the header, the page itself in
// <main>, the corner credit and the flight briefing. It decides the layout ("side" or "band") and
// the scene of each page, and shares openBriefing with the pages (shell-context.ts).
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { catalanPath, messages } from "@/lib/i18n";
import { useLang, useT } from "@/lib/lang-context";
import { cockpitGauges, useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { FlightBriefing, markBriefingSeen } from "../FlightBriefing";
import { ShellCtx } from "../shell-context";
import { SiteCredit } from "../SiteCredit";
import { resetMap } from "../three/map-view";
import { Header } from "./Header";
import { MapControls } from "./MapControls";
import { Menu } from "./Menu";
import { isReading, SCENE_ALT, variantOf } from "./scenes";
import { useLayoutMode } from "./useLayoutMode";
import { usePanelRight } from "./usePanelRight";

const Scene = dynamic(() => import("../Scene"), { ssr: false });

const T = messages({
  ca: {
    skip: "Salta al contingut",
    illustration: "Il·lustració: ",
    newStamp: (label: string) => `Segell nou al passaport: ${label}`,
  },
  en: {
    skip: "Skip to content",
    illustration: "Illustration: ",
    newStamp: (label: string) => `New stamp in your passport: ${label}`,
  },
});

export function AppShell({ children }: { children: React.ReactNode }) {
  // The page's Catalan path ("/en/check-in" → "/punt-de-partida"): steps and scenes are keyed by it.
  const path = catalanPath(usePathname());
  const lang = useLang();
  const t = useT(T);
  const { STAMPS } = useData();
  const reading = isReading(path);
  const variant = reading ? "hangar" : variantOf(path);
  const { ready, route, set, motion, threeD, stamps, tasks, log, lastStamp, clearLastStamp } = useStore();
  const { layout, width } = useLayoutMode();
  const [menu, setMenu] = useState(false);
  // Phones: the 3D strip folds away while the person scrolls the panel or types (see below).
  const [compact, setCompact] = useState(false);
  // three.js needs WebGL 2: without it there is no strip to keep (the CSS sky stays behind).
  const [noWebGL, setNoWebGL] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  // The flight path in the header shows the main steps; on an optional page, the steps done so far.
  const progress = useMemo(() => ({ stamps, log }), [stamps, log]);

  // The panel is always open: the 3D subject is framed in the free area beside it.
  const panelRight = usePanelRight(mainRef, path, layout);
  const panelFrac = layout === "side" && panelRight ? Math.min(0.62, (panelRight + 12) / width) : 0;

  // Stable props so the (memoised) 3D scene only re-renders when something it shows changes.
  // 4110 catalogue tasks and, for any other occupation, ILO tasks (lib/store.tsx).
  const gauges = useMemo(() => cockpitGauges(tasks, lang), [tasks, lang]);
  const onSelectRoute = useCallback((id: string) => set("route", id), [set]);
  const onNoWebGL = useCallback(() => setNoWebGL(true), []);
  // Wait for saved preferences before mounting WebGL (someone may have turned 3D off).
  const show3D = ready && threeD && !reading;
  const band = layout === "band";
  // A folded strip is under the panel: stop animating it (render on demand, nothing to draw).
  const sceneMotion = motion && !(band && compact);

  // Phones: scrolling the panel down or focusing a field folds the 3D strip so the content gets
  // the screen (and the keyboard leaves room to read); back at the top it opens again. A field
  // that takes focus is brought to the middle once the keyboard is up.
  useEffect(() => {
    setCompact(false);
    const root = mainRef.current;
    if (!band || !root) return;
    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && el.matches("input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select") && !!el.closest(".panel");
    const onScroll = (e: Event) => {
      const t = e.target;
      if (!(t instanceof HTMLElement) || !t.classList.contains("panel-body")) return;
      const y = t.scrollTop;
      setCompact((c) => {
        if (!c) return y > 40;
        // Once folded, open again only at the top of content that still overflows (a short panel
        // that now fits must not bounce between the two states).
        return !(y <= 2 && t.scrollHeight - t.clientHeight > 2 && !isField(document.activeElement));
      });
    };
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onFocusIn = (e: FocusEvent) => {
      if (!isField(e.target)) return;
      setCompact(true);
      const el = e.target as HTMLElement;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => el.isConnected && el.scrollIntoView({ block: "center", behavior: document.documentElement.dataset.motion === "0" ? "auto" : "smooth" }), 320);
    };
    root.addEventListener("scroll", onScroll, true);
    root.addEventListener("focusin", onFocusIn);
    return () => {
      root.removeEventListener("scroll", onScroll, true);
      root.removeEventListener("focusin", onFocusIn);
      if (timer) clearTimeout(timer);
    };
  }, [band, path]);

  // The map starts centred on every stage. After client-side navigation, focus goes to the new
  // page's heading so keyboard and screen-reader users start at the top of the new content (WCAG 2.4.3).
  const firstPath = useRef(true);
  useEffect(() => {
    resetMap();
    if (firstPath.current) {
      firstPath.current = false;
      return;
    }
    const target = mainRef.current?.querySelector<HTMLElement>("h1") ?? mainRef.current;
    if (!target) return;
    if (target !== mainRef.current) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }, [path]);

  // A new stamp: the passport button lights up and a note shows under it for a few seconds,
  // then the store forgets it. Screen readers hear it from the live region at the end.
  useEffect(() => {
    if (!lastStamp) return;
    const timer = setTimeout(clearLastStamp, 5000);
    return () => clearTimeout(timer);
  }, [lastStamp, clearLastStamp]);
  // The note only goes where there is landscape under it: beside the panel on wide screens, over
  // the 3D strip on phones (not when the strip has folded away or there is none).
  const tipRoom = band ? show3D && !noWebGL && !compact : !panelRight || panelRight < width - 320;

  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // Flight briefing: optional, one screen. It opens with ?briefing on any page, or from the menu
  // and the home page; it never opens by itself (a first visit goes straight to the question).
  const [briefing, setBriefing] = useState(false);
  const briefingReturn = useRef<HTMLElement | null>(null);
  const briefingOpen = useRef(false);
  briefingOpen.current = briefing;
  const briefingPath = useRef<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    const first = briefingPath.current === null;
    const moved = !first && briefingPath.current !== path;
    briefingPath.current = path;
    // Following a link inside the briefing (e.g. to the privacy page) leaves it behind.
    if (moved && briefingOpen.current) {
      markBriefingSeen();
      setBriefing(false);
      return;
    }
    if (first && new URLSearchParams(window.location.search).has("briefing")) setBriefing(true);
  }, [ready, path]);
  const openBriefing = useCallback(() => {
    const a = document.activeElement;
    // Inside the menu the opener disappears with it: come back to the menu button instead.
    briefingReturn.current = a instanceof HTMLElement && a !== document.body ? (menuRef.current?.contains(a) ? menuBtnRef.current : a) : null;
    setMenu(false);
    setBriefing(true);
  }, []);
  const shell = useMemo(() => ({ openBriefing }), [openBriefing]);
  const closeBriefing = useCallback(() => {
    markBriefingSeen();
    setBriefing(false);
    // Back to whatever opened it; when it opened by itself, to the page heading.
    requestAnimationFrame(() => {
      const back = briefingReturn.current?.isConnected ? briefingReturn.current : null;
      briefingReturn.current = null;
      const target = back ?? mainRef.current?.querySelector<HTMLElement>("h1");
      if (!back && target) target.tabIndex = -1;
      target?.focus({ preventScroll: true });
    });
  }, []);

  return (
    <ShellCtx.Provider value={shell}>
      <div
        className="shell"
        data-variant={variant}
        data-layout={layout}
        data-compact={band && compact ? "1" : "0"}
        data-3d={reading || noWebGL || (ready && !threeD) ? "0" : "1"}
        data-page={reading ? "reading" : path === "/" ? "home" : undefined}
      >
        <a className="skip-link" href="#contingut">
          {t.skip}
        </a>
        <div className="sky" data-v={variant} />
        {show3D && (
          <div className="canvas-wrap" aria-hidden="true">
            <Scene
              variant={variant}
              route={route}
              motion={sceneMotion}
              onSelectRoute={onSelectRoute}
              layout={layout}
              panelFrac={panelFrac}
              gauges={gauges}
              onUnavailable={onNoWebGL}
            />
          </div>
        )}
        <div className="grain" />

        {show3D && !noWebGL && variant === "map" && !(band && compact) && <MapControls />}

        <Header
          path={path}
          progress={progress}
          tipRoom={tipRoom}
          menu={<Menu open={menu} onOpenChange={setMenu} wrapRef={menuRef} buttonRef={menuBtnRef} path={path} progress={progress} onBriefing={openBriefing} />}
        />

        <main ref={mainRef} id="contingut" tabIndex={-1} className="stage">
          {children}
          {show3D && (
            <p className="sr-only">
              {t.illustration}
              {SCENE_ALT[lang][variant]}
            </p>
          )}
        </main>

        {layout === "side" && <SiteCredit className="corner" />}

        <FlightBriefing open={briefing} onClose={closeBriefing} />
        {/* Always mounted, so screen readers announce the change (WCAG 4.1.3). */}
        <div className="sr-only" role="status">
          {lastStamp ? t.newStamp(STAMPS[lastStamp].label) : ""}
        </div>
      </div>
    </ShellCtx.Provider>
  );
}
