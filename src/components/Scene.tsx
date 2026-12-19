"use client";

// The 3D landscape behind every page. The shell loads this module lazily (next/dynamic, no SSR),
// so three.js stays out of the main bundle; everything it draws lives in components/three/.
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { Component, memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { GaugeSpec } from "./three/Cockpit";
import { Rig } from "./three/Rig";
import { RouteMap } from "./three/RouteMap";
import type { Layout, Variant } from "./three/variants";
import { Airfield, Clouds, Terrain, Town, Trees } from "./three/World";

/** Asks for frames while animation is on, at most `fps` per second (phones get 30 to save battery). */
function Driver({ motion, fps }: { motion: boolean; fps: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    if (!motion) return;
    let raf = 0;
    let last = 0;
    const step = 1000 / fps - 2;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < step) return;
      last = now;
      invalidate();
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [motion, fps, invalidate]);
  return null;
}

/** three.js 0.180 needs WebGL 2. Probe once; without it the page keeps its CSS sky. */
function hasWebGL2() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

// Device class, read once on the client (the scene is never server-rendered).
function device() {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency || 4;
  const low = coarse || cores <= 4;
  return {
    webgl: hasWebGL2(),
    dpr: Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75),
    fps: low ? 30 : 60,
    // Only automated browsers (screenshots for the study) need to read the canvas back.
    preserve: navigator.webdriver === true,
  };
}

/** Calls back once, after the first frame has been drawn (the canvas then fades in). */
function FirstFrame({ onDrawn }: { onDrawn: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(onDrawn);
  });
  return null;
}

/**
 * If WebGL fails anyway (context refused, driver crash), drop the canvas instead of taking
 * the page down: the CSS sky behind it is the fallback, and every scene has a text equivalent.
 */
class SceneBoundary extends Component<{ children: ReactNode; onFail?: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("LaCabina: 3D scene disabled", err);
    this.props.onFail?.();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function SceneImpl({
  variant,
  route,
  motion,
  onSelectRoute,
  layout = "side",
  panelFrac = 0.42,
  gauges,
  onUnavailable,
}: {
  variant: Variant;
  route: string | null;
  motion: boolean;
  onSelectRoute?: (id: string) => void;
  layout?: Layout;
  /** Fraction of the viewport width covered by the left panel in "side" layout. */
  panelFrac?: number;
  /** Instrument readings shown on the panel in the "cockpit" variant (0–6 items). */
  gauges?: GaugeSpec[];
  /** Called once if there is no WebGL 2 or the scene fails: the shell then gives the space back to the panel. */
  onUnavailable?: () => void;
}) {
  const band = layout === "band";
  const dev = useMemo(device, []);
  useEffect(() => {
    if (!dev.webgl) onUnavailable?.();
  }, [dev.webgl, onUnavailable]);
  // The canvas fades in over the CSS sky once its first frame is ready (instantly with animation off).
  const [drawn, setDrawn] = useState(false);
  const onDrawn = useCallback(() => setDrawn(true), []);
  const style = useMemo<React.CSSProperties>(
    () => ({ opacity: drawn ? 1 : 0, transition: motion ? "opacity 0.7s ease-out" : "none" }),
    [drawn, motion],
  );
  if (!dev.webgl) return null;
  return (
    <SceneBoundary onFail={onUnavailable}>
      <Canvas
        dpr={dev.dpr}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: dev.preserve, powerPreference: "default" }}
        camera={{ fov: 42, near: 0.5, far: 600 }}
        frameloop="demand"
        style={style}
      >
        <FirstFrame onDrawn={onDrawn} />
        <Driver motion={motion} fps={dev.fps} />
        <Rig variant={variant} route={route} motion={motion} layout={layout} panelFrac={panelFrac} gauges={gauges} />
        <Terrain />
        <Trees />
        <Town />
        <Airfield night={variant === "night"} />
        <Clouds visible={variant !== "map" && variant !== "night"} motion={motion} />
        <RouteMap visible={variant === "map"} selected={route} onSelect={onSelectRoute} compact={band} motion={motion} />
        {variant === "night" && <Stars radius={180} depth={40} count={band ? 900 : 1800} factor={5} fade speed={motion ? 0.6 : 0} />}
      </Canvas>
    </SceneBoundary>
  );
}

/** Default export: the shell loads it with next/dynamic. Memoised, so it re-renders only when a prop changes. */
const Scene = memo(SceneImpl);
export default Scene;
