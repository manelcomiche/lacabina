"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { messages } from "@/lib/i18n";
import { useT } from "@/lib/lang-context";
import { C, LEVEL_COLORS } from "./palette";
import { buildCabinLining, z } from "./geometry";
import { liningMaterial } from "./livery";

export type GaugeSpec = { id: string; label: string; level: 1 | 2 | 3 | 4 };

// Model-space (metres) layout of the instrument panel.
const PANEL_S = 1.585;
const PANEL_TILT = -0.2;
const PILOT_X = -0.27;
const D = 0.125; // dial diameter
const GW = 256;
const GH = 320;
const PH = (D * GH) / GW; // gauge plane height
const DIAL_DY = PH / 2 - D / 2; // dial centre above plane centre

// dial sweep: -135° .. +135° clockwise from 12 o'clock, split into four level sectors
const SWEEP = (135 * Math.PI) / 180;
const levelAngle = (level: number) => -SWEEP + (level - 0.5) * ((2 * SWEEP) / 4);

function monoFont() {
  if (typeof document === "undefined") return "monospace";
  const v = getComputedStyle(document.body).getPropertyValue("--font-mono").trim();
  return v ? `${v}, ui-monospace, monospace` : "ui-monospace, Menlo, Consolas, monospace";
}

type Kind = "level" | "asi" | "ai" | "alt" | "tc" | "hdg" | "vsi" | "small";

function drawGauge(ctx: CanvasRenderingContext2D, kind: Kind, label: string, level: number) {
  const cx = GW / 2;
  const cy = GW / 2;
  const R = GW / 2 - 6;
  const font = monoFont();
  // transparent outside the bezel: the lit panel shows through, no darker square behind each dial
  ctx.clearRect(0, 0, GW, GH);
  // bezel
  const bez = ctx.createLinearGradient(0, 0, 0, GW);
  bez.addColorStop(0, "#4A5163");
  bez.addColorStop(1, "#0C0F15");
  ctx.fillStyle = bez;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#121722";
  ctx.beginPath();
  ctx.arc(cx, cy, R - 9, 0, Math.PI * 2);
  ctx.fill();
  const a = (th: number) => th - Math.PI / 2; // clock angle -> canvas angle
  ctx.lineCap = "butt";

  if (kind === "level") {
    const step = (2 * SWEEP) / 4;
    for (let i = 0; i < 4; i++) {
      const on = i + 1 === level;
      ctx.strokeStyle = LEVEL_COLORS[i];
      ctx.globalAlpha = on ? 1 : 0.55;
      ctx.lineWidth = on ? 20 : 14;
      ctx.beginPath();
      ctx.arc(cx, cy, R - 26, a(-SWEEP + i * step + 0.03), a(-SWEEP + (i + 1) * step - 0.03));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // ticks
    ctx.strokeStyle = C.cream;
    for (let i = 0; i <= 40; i++) {
      const th = -SWEEP + (i / 40) * 2 * SWEEP;
      const major = i % 10 === 0;
      const r0 = R - (major ? 62 : 50);
      const r1 = R - 40;
      ctx.lineWidth = major ? 5 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a(th)) * r0, cy + Math.sin(a(th)) * r0);
      ctx.lineTo(cx + Math.cos(a(th)) * r1, cy + Math.sin(a(th)) * r1);
      ctx.stroke();
    }
    ctx.fillStyle = C.cream;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `500 22px ${font}`;
    for (let i = 1; i <= 4; i++) {
      const th = levelAngle(i);
      ctx.globalAlpha = i === level ? 1 : 0.6;
      ctx.fillText(String(i), cx + Math.cos(a(th)) * (R - 80), cy + Math.sin(a(th)) * (R - 80));
    }
    ctx.globalAlpha = 1;
  } else if (kind === "ai") {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R - 12, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = C.sky;
    ctx.fillRect(0, 0, GW, cy + 6);
    ctx.fillStyle = "#8A5A35";
    ctx.fillRect(0, cy + 6, GW, GW);
    ctx.strokeStyle = C.cream;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, cy + 6);
    ctx.lineTo(GW, cy + 6);
    for (let i = -2; i <= 2; i++) {
      if (!i) continue;
      ctx.moveTo(cx - 22, cy + 6 + i * 20);
      ctx.lineTo(cx + 22, cy + 6 + i * 20);
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = C.orange;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 70, cy);
    ctx.lineTo(cx - 24, cy);
    ctx.lineTo(cx - 12, cy + 12);
    ctx.moveTo(cx + 70, cy);
    ctx.lineTo(cx + 24, cy);
    ctx.lineTo(cx + 12, cy + 12);
    ctx.stroke();
  } else {
    // generic instrument: cream ticks + numbers around 300°
    const sweep = kind === "hdg" ? Math.PI : (150 * Math.PI) / 180;
    const n = kind === "small" ? 8 : 36;
    ctx.strokeStyle = C.cream;
    for (let i = 0; i <= n; i++) {
      const th = -sweep + (i / n) * 2 * sweep;
      const major = i % (n / 4 > 4 ? 6 : 2) === 0;
      const r0 = R - (major ? 40 : 30);
      ctx.lineWidth = major ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a(th)) * r0, cy + Math.sin(a(th)) * r0);
      ctx.lineTo(cx + Math.cos(a(th)) * (R - 18), cy + Math.sin(a(th)) * (R - 18));
      ctx.stroke();
    }
    if (kind === "asi") {
      ctx.lineWidth = 9;
      [
        [C.teal, -1.9, 0.6],
        [C.mustard, 0.6, 1.6],
      ].forEach(([c, t0, t1]) => {
        ctx.strokeStyle = c as string;
        ctx.beginPath();
        ctx.arc(cx, cy, R - 14, a(t0 as number), a(t1 as number));
        ctx.stroke();
      });
    }
    ctx.fillStyle = C.cream;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `500 ${kind === "small" ? 30 : 24}px ${font}`;
    const labels = kind === "hdg" ? ["N", "3", "6", "E", "12", "15", "S", "21", "24", "W", "30", "33"] : kind === "small" ? ["E", "", "F"] : ["0", "1", "2", "3", "4", "5", "6"];
    labels.forEach((t, i) => {
      const th = kind === "hdg" ? (i / labels.length) * Math.PI * 2 : -sweep + (i / (labels.length - 1)) * 2 * sweep;
      ctx.fillText(t, cx + Math.cos(a(th)) * (R - 62), cy + Math.sin(a(th)) * (R - 62));
    });
  }

  // label strip under the dial
  ctx.fillStyle = C.cream;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = 30;
  const text = label.toUpperCase();
  do {
    ctx.font = `600 ${size}px ${font}`;
    size -= 1;
  } while (ctx.measureText(text).width > GW - 12 && size > 14);
  ctx.fillText(text, cx, GW + (GH - GW) / 2 + 2);
}

// Painted on the instrument faces. R3F's <Canvas> bridges the React context, so the page language reaches here.
const T = messages({
  ca: { generic: ["Velocitat", "Actitud", "Altitud", "Gir", "Rumb", "Variòmetre"], fuelL: "Comb. E", fuelR: "Comb. D" },
  en: { generic: ["Airspeed", "Attitude", "Altitude", "Turn", "Heading", "Vert. speed"], fuelL: "Fuel L", fuelR: "Fuel R" },
});
type Texts = (typeof T)["ca"];
const GENERIC_KINDS: Kind[] = ["asi", "ai", "alt", "tc", "hdg", "vsi"];

type Dial = { key: string; kind: Kind; label: string; level: number; x: number; y: number; scale: number };

function layoutDials(gauges: GaugeSpec[] | undefined, t: Texts): Dial[] {
  const items =
    gauges && gauges.length
      ? gauges.slice(0, 6).map((g) => ({ key: g.id, kind: "level" as Kind, label: g.label, level: g.level }))
      : GENERIC_KINDS.map((kind, i) => ({ key: `g${i}`, kind, label: t.generic[i], level: 0 }));
  const n = items.length;
  const rows = n <= 3 ? [n] : [Math.ceil(n / 2), n - Math.ceil(n / 2)];
  const ys = rows.length === 1 ? [0.13] : [0.215, 0.04];
  const out: Dial[] = [];
  let k = 0;
  rows.forEach((count, r) => {
    for (let i = 0; i < count; i++, k++) {
      out.push({ ...items[k], x: PILOT_X + (i - (count - 1) / 2) * 0.15, y: ys[r], scale: 1 });
    }
  });
  // two small engine gauges on the right-hand side
  out.push({ key: "fuelL", kind: "small", label: t.fuelL, level: 0, x: 0.27, y: 0.2, scale: 0.6 });
  out.push({ key: "fuelR", kind: "small", label: t.fuelR, level: 0, x: 0.38, y: 0.2, scale: 0.6 });
  return out;
}

function Gauge({ dial, index, motion }: { dial: Dial; index: number; motion: boolean }) {
  const needle = useRef<THREE.Group>(null);
  const { tex, canvas } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = GW;
    canvas.height = GH;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { tex, canvas };
  }, []);
  useEffect(() => {
    const ctx = canvas.getContext("2d")!;
    drawGauge(ctx, dial.kind, dial.label, dial.level);
    tex.needsUpdate = true;
    let alive = true;
    // redraw once web fonts are ready so the label uses the app's mono face
    document.fonts?.ready.then(() => {
      if (!alive) return;
      drawGauge(ctx, dial.kind, dial.label, dial.level);
      tex.needsUpdate = true;
    });
    return () => {
      alive = false;
    };
  }, [canvas, tex, dial.kind, dial.label, dial.level]);
  useEffect(() => () => tex.dispose(), [tex]);

  const base = useMemo(() => {
    if (dial.kind === "level") return levelAngle(dial.level);
    if (dial.kind === "small") return 0.6 + index * 0.3;
    return -1.2 + ((index * 1.37) % 2.4);
  }, [dial.kind, dial.level, index]);
  useFrame(({ clock }, dt) => {
    if (!needle.current) return;
    const t = clock.elapsedTime;
    // a slight tremble while flying; steady with animation off
    const wobble = motion ? Math.sin(t * 1.3 + index * 1.7) * 0.035 + Math.sin(t * 3.1 + index) * 0.012 : 0;
    const target = -(base + wobble);
    needle.current.rotation.z = THREE.MathUtils.damp(needle.current.rotation.z, target, 3, Math.min(dt, 0.25));
  });
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const r = D / 2;
    s.moveTo(-0.007, -0.16 * r);
    s.lineTo(0.007, -0.16 * r);
    s.lineTo(0.0018, 0.8 * r);
    s.lineTo(-0.0018, 0.8 * r);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  useEffect(() => () => shape.dispose(), [shape]);

  return (
    <group position={[dial.x, dial.y - DIAL_DY * dial.scale, 0.006]} scale={dial.scale}>
      <mesh>
        <planeGeometry args={[D, PH]} />
        <meshBasicMaterial map={tex} toneMapped={false} transparent />
      </mesh>
      {dial.kind !== "ai" && (
        <group ref={needle} position={[0, DIAL_DY, 0.004]} rotation-z={-base}>
          <mesh geometry={shape}>
            <meshBasicMaterial color={dial.kind === "level" ? "#FFF8EA" : C.cream} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0, 0.002]}>
            <circleGeometry args={[0.009, 16]} />
            <meshBasicMaterial color="#0C0F15" />
          </mesh>
        </group>
      )}
      {/* glass reflection */}
      <mesh position={[0, DIAL_DY, 0.008]}>
        <circleGeometry args={[D / 2 - 0.004, 32]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.06} roughness={0.05} metalness={0.2} depthWrite={false} />
      </mesh>
    </group>
  );
}

function radioTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#11151D";
  g.fillRect(0, 0, 256, 256);
  const font = monoFont();
  const rows = [
    ["COM1", "121.50", "118.30"],
    ["NAV1", "113.20", "110.90"],
    ["XPDR", "7000", "ALT"],
  ];
  rows.forEach(([name, a, b], i) => {
    const y = 12 + i * 82;
    g.fillStyle = "#2A303D";
    g.fillRect(8, y, 240, 70);
    g.fillStyle = "#07090D";
    g.fillRect(58, y + 12, 182, 46);
    g.fillStyle = C.cream;
    g.font = `500 12px ${font}`;
    g.textBaseline = "middle";
    g.fillText(name, 13, y + 35);
    g.fillStyle = "#FF9A4A";
    g.font = `500 21px ${font}`;
    g.fillText(a, 64, y + 35);
    g.fillStyle = "#C46A2E";
    g.fillText(b, 158, y + 35);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Yoke({ x }: { x: number }) {
  const tube = useMemo(() => {
    const pts = [
      [-0.15, 0.07],
      [-0.152, 0.0],
      [-0.12, -0.045],
      [-0.04, -0.055],
      [0.04, -0.055],
      [0.12, -0.045],
      [0.152, 0.0],
      [0.15, 0.07],
    ].map(([px, py]) => new THREE.Vector3(px, py, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.015, 8, false);
  }, []);
  useEffect(() => () => tube.dispose(), [tube]);
  const sYoke = 1.84;
  const yY = -0.085;
  return (
    <group>
      <mesh position={[x, yY, z((PANEL_S + sYoke) / 2)]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.016, 0.016, sYoke - PANEL_S, 10]} />
        <meshStandardMaterial color="#B9BEC7" metalness={0.8} roughness={0.25} />
      </mesh>
      <group position={[x, yY, z(sYoke)]} scale={0.9}>
        <mesh geometry={tube}>
          <meshStandardMaterial color="#1A1E27" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.03, 0]}>
          <boxGeometry args={[0.1, 0.06, 0.035]} />
          <meshStandardMaterial color="#1A1E27" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.03, 0.018]}>
          <circleGeometry args={[0.014, 16]} />
          <meshBasicMaterial color={C.orange} />
        </mesh>
      </group>
    </group>
  );
}

/** Warm wash from the lamp under the glareshield: bright at the top edge, gone by mid-panel. */
function washTexture() {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 64;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, "rgba(255,220,160,1)");
  gr.addColorStop(0.35, "rgba(255,210,150,0.35)");
  gr.addColorStop(1, "rgba(255,200,140,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 4, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Annunciator lamps above the radio stack: decorative, always the same state.
const LAMPS: { x: number; color: string; on: boolean }[] = [
  { x: 0.015, color: C.teal, on: true },
  { x: 0.07, color: C.mustard, on: false },
  { x: 0.125, color: C.orange, on: false },
];

/** Interior of the cabin, in model space (metres), rendered inside the aircraft group. */
export function Cockpit({ gauges, motion = true }: { gauges?: GaugeSpec[]; motion?: boolean }) {
  const lining = useMemo(() => buildCabinLining(), []);
  const liningMat = useMemo(() => liningMaterial(), []);
  useEffect(
    () => () => {
      lining.dispose();
      liningMat.dispose();
    },
    [lining, liningMat],
  );
  const panelGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.56, -0.22);
    s.lineTo(0.56, -0.22);
    s.lineTo(0.56, 0.29);
    s.quadraticCurveTo(0.3, 0.32, 0.0, 0.335);
    s.quadraticCurveTo(-0.3, 0.32, -0.56, 0.29);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
    g.translate(0, 0, -0.06);
    return g;
  }, []);
  useEffect(() => () => panelGeo.dispose(), [panelGeo]);
  const radio = useMemo(() => radioTexture(), []);
  useEffect(() => () => radio.dispose(), [radio]);
  const wash = useMemo(() => washTexture(), []);
  useEffect(() => () => wash.dispose(), [wash]);
  const t = useT(T);
  const key = JSON.stringify(gauges ?? []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const dials = useMemo(() => layoutDials(gauges, t), [key, t]);

  return (
    <group>
      <mesh geometry={lining} material={liningMat} />

      {/* instrument panel, tilted towards the pilot */}
      <group position={[0, 0, z(PANEL_S)]} rotation-x={PANEL_TILT}>
        <mesh geometry={panelGeo}>
          <meshStandardMaterial color={C.panel} roughness={0.75} emissive="#0E121A" emissiveIntensity={0.6} />
        </mesh>
        {dials.map((d, i) => (
          <Gauge key={d.key} dial={d} index={i} motion={motion} />
        ))}
        {/* radio stack */}
        <mesh position={[0.07, 0.13, 0.004]}>
          <planeGeometry args={[0.17, 0.17]} />
          <meshBasicMaterial map={radio} toneMapped={false} />
        </mesh>
        {/* annunciator lamps */}
        {LAMPS.map((l) => (
          <group key={l.x} position={[l.x, 0.245, 0.004]}>
            <mesh>
              <planeGeometry args={[0.042, 0.024]} />
              <meshBasicMaterial color="#0C0F15" />
            </mesh>
            <mesh position={[0, 0, 0.002]}>
              <planeGeometry args={[0.032, 0.014]} />
              <meshBasicMaterial color={l.color} toneMapped={false} transparent opacity={l.on ? 1 : 0.32} />
            </mesh>
          </group>
        ))}
        {/* lamp wash from under the glareshield */}
        <mesh position={[0, 0.24, 0.014]} renderOrder={3}>
          <planeGeometry args={[1.08, 0.16]} />
          <meshBasicMaterial map={wash} transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        {/* glove box + switch row */}
        <mesh position={[0.33, -0.02, 0.004]}>
          <planeGeometry args={[0.3, 0.13]} />
          <meshStandardMaterial color="#323A4B" roughness={0.6} />
        </mesh>
        <mesh position={[0.33, -0.02, 0.006]}>
          <planeGeometry args={[0.05, 0.012]} />
          <meshStandardMaterial color="#B9BEC7" metalness={0.8} roughness={0.3} />
        </mesh>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[-0.42 + i * 0.05, -0.13, 0.012]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.007, 0.007, 0.022, 8]} />
            <meshStandardMaterial color={i === 0 ? C.orange : "#C9CED6"} metalness={0.6} roughness={0.3} />
          </mesh>
        ))}
        {/* throttle + mixture knobs */}
        <mesh position={[0.07, -0.1, 0.04]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.006, 0.006, 0.08, 8]} />
          <meshStandardMaterial color="#B9BEC7" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.07, -0.1, 0.085]}>
          <sphereGeometry args={[0.018, 12, 8]} />
          <meshStandardMaterial color="#14171E" roughness={0.4} />
        </mesh>
        <mesh position={[0.13, -0.1, 0.06]}>
          <sphereGeometry args={[0.014, 12, 8]} />
          <meshStandardMaterial color="#B23A2A" roughness={0.4} />
        </mesh>
      </group>

      {/* glareshield */}
      <mesh position={[0, 0.355, z(PANEL_S - 0.08)]} scale={[0.45, 1, 1]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.12, 0.12, 1.08, 16, 1, false, Math.PI, Math.PI]} />
        <meshStandardMaterial color={C.panelDark} roughness={0.85} />
      </mesh>
      {/* magnetic compass on the glareshield */}
      <group position={[0, 0.4, z(PANEL_S - 0.1)]}>
        <mesh>
          <boxGeometry args={[0.07, 0.055, 0.06]} />
          <meshStandardMaterial color="#14171E" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.031]}>
          <planeGeometry args={[0.05, 0.03]} />
          <meshBasicMaterial color={C.cream} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[0.003, 0.03]} />
          <meshBasicMaterial color={C.orange} />
        </mesh>
      </group>

      <Yoke x={PILOT_X} />
      <Yoke x={-PILOT_X} />

      {/* door frames / centre post on the ceiling */}
      <mesh position={[0, 0.62, z(1.98)]}>
        <boxGeometry args={[1.0, 0.03, 0.06]} />
        <meshStandardMaterial color={C.interiorDark} roughness={0.8} />
      </mesh>
    </group>
  );
}
