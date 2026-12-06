// 3D sets for "The Window Tax", all built from shapes and painted in code (no models, no images):
// a bright Georgian street with Smirkman's red-brick townhouse (twelve sash windows) and colourful
// neighbours, the same street in autumn and today, and one room inside (window, fireplace, table)
// that is lit by day, by one candle, or by the fire.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rng } from "../test/cabin3d/textures";
import { Box, Cyl, Edges } from "../../world3d/kit";
import { glowTexture, plasterTexture, rugTexture, skyTexture, woodTexture } from "../../world3d/textures";

type P3 = [number, number, number];

const canvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d") as CanvasRenderingContext2D] as const;
};
const tex = (c: HTMLCanvasElement, repeat: [number, number] = [1, 1]) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  return t;
};
const shade = (hex: string, k: number) => `#${new THREE.Color(hex).multiplyScalar(k).getHexString()}`;

// ---------------- Textures painted in code ----------------

/** Brick wall: `rows` courses of bricks with pale mortar. One texture tile = 2 m x 2 m. */
export const brickTexture = (base: string, seed: number, repeat: [number, number] = [1, 1], mortar = "#E8D9C4") => {
  const [c, g] = canvas(1024, 1024);
  const r = rng(seed);
  g.fillStyle = mortar;
  g.fillRect(0, 0, 1024, 1024);
  const rows = 16, bw = 1024 / 6, bh = 1024 / rows;
  for (let y = 0; y < rows; y++) {
    const off = y % 2 ? bw / 2 : 0;
    for (let x = -1; x < 7; x++) {
      g.fillStyle = shade(base, 0.82 + r() * 0.3);
      const px = x * bw + off + 5, py = y * bh + 5;
      g.fillRect(px, py, bw - 10, bh - 10);
      g.fillStyle = "rgba(255,240,220,0.12)";
      g.fillRect(px, py, bw - 10, 6);
      g.fillStyle = "rgba(40,10,0,0.12)";
      g.fillRect(px, py + bh - 18, bw - 10, 8);
    }
  }
  return tex(c, repeat);
};

/** Round cobblestones with dark gaps. One tile = 3 m. */
const cobbleTexture = (base: string, repeat: [number, number]) => {
  const [c, g] = canvas(1024, 1024);
  const r = rng(77);
  g.fillStyle = shade(base, 0.45);
  g.fillRect(0, 0, 1024, 1024);
  const n = 14, s = 1024 / n;
  for (let y = 0; y < n; y++)
    for (let x = -1; x <= n; x++) {
      const cx = x * s + (y % 2 ? s / 2 : 0) + (r() - 0.5) * 8, cy = y * s + s / 2 + (r() - 0.5) * 8;
      g.fillStyle = shade(base, 0.8 + r() * 0.35);
      g.beginPath();
      g.ellipse(cx, cy, s * 0.44, s * 0.4, r(), 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.16)";
      g.beginPath();
      g.ellipse(cx - s * 0.1, cy - s * 0.12, s * 0.2, s * 0.12, 0, 0, Math.PI * 2);
      g.fill();
    }
  return tex(c, repeat);
};

/** Big pale flagstones for the pavement. */
const flagTexture = (repeat: [number, number]) => {
  const [c, g] = canvas(512, 512);
  const r = rng(5);
  g.fillStyle = "#6E6A64";
  g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < 2; x++) {
      g.fillStyle = shade("#D9D2C3", 0.9 + r() * 0.15);
      g.fillRect(x * 256 + 5, y * 256 + 5, 246, 246);
    }
  return tex(c, repeat);
};

/** Sash window glass: blue sky reflection with a white diagonal glint. */
const glassTexture = () => {
  const [c, g] = canvas(256, 512);
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#3E86D6");
  grad.addColorStop(0.6, "#7CC8FF");
  grad.addColorStop(1, "#BFE6FF");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 512);
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.beginPath();
  g.moveTo(40, 512);
  g.lineTo(110, 512);
  g.lineTo(256, 230);
  g.lineTo(256, 120);
  g.closePath();
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.35)";
  g.beginPath();
  g.moveTo(130, 512);
  g.lineTo(150, 512);
  g.lineTo(256, 300);
  g.lineTo(256, 262);
  g.closePath();
  g.fill();
  return tex(c);
};

/** Slate roof. */
const slateTexture = () => {
  const [c, g] = canvas(512, 512);
  const r = rng(9);
  for (let y = 0; y < 8; y++)
    for (let x = -1; x < 9; x++) {
      g.fillStyle = shade("#4F5B6B", 0.85 + r() * 0.3);
      g.fillRect(x * 64 + (y % 2) * 32, y * 64, 62, 62);
    }
  return tex(c, [4, 1]);
};

// ---------------- Street ----------------

export const FACADE_Z = -3.5;
const FLOOR_H = 3.0;
const BASE = 0.45; // ground floor raised above the pavement

export type HouseSpec = {
  id: string;
  x: number;
  w: number;
  floors: number;
  bays: number[];
  doorX: number;
  wall: string;
  kind: "brick" | "plaster";
  door: string;
  trim?: string;
  flowers?: string;
};

export type Win = { idx: number; x: number; y: number; w: number; h: number; floor: number };

/** World positions of a house's windows; index 0.. goes along the ground floor, then up. */
export const houseWindows = (s: HouseSpec): Win[] => {
  const out: Win[] = [];
  let idx = 0;
  for (let f = 0; f < s.floors; f++) {
    const top = f === s.floors - 1 && s.floors > 2;
    const h = top ? 1.35 : 1.75;
    const y = BASE + f * FLOOR_H + 0.95 + h / 2;
    for (const b of s.bays) {
      if (f === 0 && Math.abs(b - s.doorX) < 0.7) continue;
      out.push({ idx: idx++, x: s.x + b, y, w: 0.95, h, floor: f });
    }
  }
  return out;
};
export const houseHeight = (s: HouseSpec) => BASE + s.floors * FLOOR_H + 0.5;

/** Smirkman's house: four bays, three floors, the door in the middle = twelve windows. */
export const SMIRK_HOUSE: HouseSpec = { id: "smirk", x: 0, w: 7.2, floors: 3, bays: [-2.7, -1.4, 1.4, 2.7], doorX: 0, wall: "#C8553D", kind: "brick", door: "#1FC2B0", trim: "#FFFDF4", flowers: "#FF4F7B" };
/** The three windows Smirkman bricks up (12 -> 9): ground floor left of the door, and both outer top windows. */
export const SMIRK_BRICKED = [1, 8, 11];
export const NEIGHBOURS: HouseSpec[] = [
  { id: "l1", x: -6.6, w: 6, floors: 2, bays: [-1.6, 0, 1.6], doorX: 1.6, wall: "#F3E3C3", kind: "plaster", door: "#1FC2B0", flowers: "#FFC928" },
  { id: "l2", x: -12.4, w: 5.6, floors: 2, bays: [-1.3, 1.3], doorX: 0, wall: "#F6C85F", kind: "plaster", door: "#F2363B" },
  { id: "l3", x: -18.2, w: 6, floors: 3, bays: [-1.5, 0, 1.5], doorX: 0, wall: "#9C4A33", kind: "brick", door: "#2D7FF9", flowers: "#2BC46B" },
  { id: "r1", x: 6.6, w: 6, floors: 2, bays: [-1.6, 0, 1.6], doorX: -1.6, wall: "#A9D8F0", kind: "plaster", door: "#FFC928", flowers: "#F2363B" },
  { id: "r2", x: 12.4, w: 5.6, floors: 2, bays: [-1.3, 1.3], doorX: 0, wall: "#F4A7B9", kind: "plaster", door: "#2BC46B" },
  { id: "r3", x: 18.2, w: 6, floors: 3, bays: [-1.5, 0, 1.5], doorX: 0, wall: "#B5563A", kind: "brick", door: "#8B5CF6", flowers: "#FFC928" },
];

/** One course of new bricks for filling a window, plain or offset by half a brick. */
const courseTexture = (odd: boolean) => {
  const [c, g] = canvas(256, 64);
  const r = rng(odd ? 3 : 4);
  g.fillStyle = "#BDB3A6";
  g.fillRect(0, 0, 256, 64);
  for (let x = -1; x < 4; x++) {
    g.fillStyle = shade("#E0734A", 0.88 + r() * 0.24);
    g.fillRect(x * 86 + (odd ? 43 : 0) + 4, 5, 78, 54);
    g.fillStyle = "rgba(255,240,220,0.18)";
    g.fillRect(x * 86 + (odd ? 43 : 0) + 4, 5, 78, 8);
  }
  return tex(c);
};

/**
 * A sash window on a facade. `fill` (0..1) bricks it up course by course from the sill; `old` makes the
 * bricks match the old wall (for today's street). `lit` shows a warm glow from inside.
 */
export const SashWindow: React.FC<{ win: Win; fill?: number; old?: string; z?: number; glass: THREE.Texture; courses: THREE.Texture[] }> = ({ win, fill = 0, old, z = FACADE_Z, glass, courses }) => {
  const { x, y, w, h } = win;
  const n = 8;
  const rows = Math.round(fill * n);
  const oldMap = useMemo(() => (old ? brickTexture(old, 31, [w / 2, h / 2], "#D5C6B0") : null), [old, w, h]);
  const t = 0.09;
  return (
    <group>
      {/* glass and sash bars */}
      {rows < n && !oldMap && (
        <>
          <mesh position={[x, y, z + 0.012]}>
            <planeGeometry args={[w, h]} />
            <meshStandardMaterial map={glass} roughness={0.3} emissive="#3E86D6" emissiveIntensity={0.18} />
          </mesh>
          <Box size={[0.05, h, 0.04]} position={[x, y, z + 0.03]} color="#FFFDF4" ink={3} />
          <Box size={[w, 0.06, 0.05]} position={[x, y, z + 0.04]} color="#FFFDF4" ink={3} />
          <Box size={[w, 0.04, 0.04]} position={[x, y + h / 4, z + 0.03]} color="#FFFDF4" ink={2} />
          <Box size={[w, 0.04, 0.04]} position={[x, y - h / 4, z + 0.03]} color="#FFFDF4" ink={2} />
        </>
      )}
      {/* new bricks, course by course */}
      {!oldMap &&
        Array.from({ length: rows }).map((_, i) => (
          <Box key={i} size={[w, h / n, 0.07]} position={[x, y - h / 2 + (i + 0.5) * (h / n), z + 0.05]} color="#FFFFFF" map={courses[i % 2]} ink={2} />
        ))}
      {oldMap && (
        <mesh position={[x, y, z + 0.02]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial map={oldMap} roughness={1} />
        </mesh>
      )}
      {/* white frame and stone sill */}
      <Box size={[w + 2 * t, t, 0.1]} position={[x, y + h / 2 + t / 2, z + 0.05]} color="#FFFDF4" ink={4} />
      <Box size={[t, h, 0.1]} position={[x - w / 2 - t / 2, y, z + 0.05]} color="#FFFDF4" ink={4} />
      <Box size={[t, h, 0.1]} position={[x + w / 2 + t / 2, y, z + 0.05]} color="#FFFDF4" ink={4} />
      <Box size={[w + 0.36, 0.12, 0.26]} position={[x, y - h / 2 - 0.06, z + 0.12]} color="#E9E1D2" ink={4} />
      {/* lintel */}
      <Box size={[w + 0.3, 0.2, 0.08]} position={[x, y + h / 2 + 0.2, z + 0.04]} color="#EFE6D6" ink={3} />
    </group>
  );
};

/** A townhouse facade with door, steps, cornice, roof and chimneys. */
export const House: React.FC<{
  s: HouseSpec;
  fills?: Record<number, number>;
  oldBricks?: boolean;
  frame: number;
  glass: THREE.Texture;
  courses: THREE.Texture[];
  slate: THREE.Texture;
}> = ({ s, fills = {}, oldBricks = false, glass, courses, slate }) => {
  const H = houseHeight(s);
  const wallMap = useMemo(
    () => (s.kind === "brick" ? brickTexture(s.wall, s.x * 7 + 11, [s.w / 2, H / 2]) : plasterTexture(s.wall, Math.abs(Math.round(s.x)) + 2)),
    [s.kind, s.wall, s.x, s.w, H],
  );
  const wins = houseWindows(s);
  const trim = s.trim ?? "#FFFDF4";
  return (
    <group>
      <Box size={[s.w, H, 6]} position={[s.x, H / 2, FACADE_Z - 3]} color={s.kind === "brick" ? "#FFFFFF" : s.wall} map={wallMap} ink={6} />
      {/* string course between floors and plinth */}
      <Box size={[s.w, BASE, 0.12]} position={[s.x, BASE / 2, FACADE_Z + 0.06]} color="#D9D0C0" ink={4} />
      {Array.from({ length: s.floors - 1 }).map((_, f) => (
        <Box key={f} size={[s.w, 0.12, 0.1]} position={[s.x, BASE + (f + 1) * FLOOR_H, FACADE_Z + 0.05]} color={trim} ink={3} />
      ))}
      {/* cornice, roof, chimneys */}
      <Box size={[s.w + 0.2, 0.3, 0.5]} position={[s.x, H - 0.15, FACADE_Z + 0.05]} color={trim} ink={5} />
      <mesh position={[s.x, H + 0.7, FACADE_Z - 2]} rotation={[-0.55, 0, 0]} castShadow>
        <boxGeometry args={[s.w, 0.15, 3.6]} />
        <meshStandardMaterial map={slate} color="#FFFFFF" />
      </mesh>
      {[-1, 1].map((d) => (
        <group key={d}>
          <Box size={[0.8, 1.6, 0.6]} position={[s.x + d * (s.w / 2 - 0.6), H + 1.3, FACADE_Z - 2.6]} color={s.kind === "brick" ? shade(s.wall, 0.9) : "#C8553D"} ink={5} />
          {[-0.18, 0.18].map((px) => (
            <Cyl key={px} r={0.09} h={0.35} position={[s.x + d * (s.w / 2 - 0.6) + px, H + 2.25, FACADE_Z - 2.6]} color="#E07B39" ink={3} />
          ))}
        </group>
      ))}
      {/* door, fanlight and steps */}
      <Box size={[1.25, 2.6, 0.08]} position={[s.x + s.doorX, BASE + 1.3, FACADE_Z + 0.03]} color={trim} ink={4} />
      <Box size={[1.0, 2.25, 0.1]} position={[s.x + s.doorX, BASE + 1.13, FACADE_Z + 0.06]} color={s.door} ink={5} />
      {[0.55, 1.55].map((yy) => (
        <Box key={yy} size={[0.7, 0.6, 0.04]} position={[s.x + s.doorX, BASE + yy, FACADE_Z + 0.12]} color={shade(s.door, 0.85)} ink={3} />
      ))}
      <Cyl r={0.05} h={0.04} position={[s.x + s.doorX + 0.32, BASE + 1.1, FACADE_Z + 0.15]} rotation={[Math.PI / 2, 0, 0]} color="#FFC928" ink={2} />
      <Box size={[1.6, 0.22, 0.5]} position={[s.x + s.doorX, 0.37, FACADE_Z + 0.27]} color="#E9E1D2" ink={4} />
      <Box size={[1.8, 0.22, 0.5]} position={[s.x + s.doorX, 0.15, FACADE_Z + 0.65]} color="#E9E1D2" ink={4} />
      {wins.map((w) => (
        <group key={w.idx}>
          <SashWindow win={w} fill={fills[w.idx] ?? 0} old={oldBricks && (fills[w.idx] ?? 0) >= 1 ? s.wall : undefined} glass={glass} courses={courses} />
          {s.flowers && w.floor === 1 && (fills[w.idx] ?? 0) < 1 && (
            <group>
              <Box size={[w.w + 0.1, 0.22, 0.24]} position={[w.x, w.y - w.h / 2 - 0.22, FACADE_Z + 0.32]} color="#8A5A34" ink={3} />
              {[-0.3, -0.1, 0.1, 0.3].map((fx) => (
                <mesh key={fx} position={[w.x + fx, w.y - w.h / 2 - 0.05, FACADE_Z + 0.34]}>
                  <sphereGeometry args={[0.1, 10, 8]} />
                  <meshStandardMaterial color={s.flowers} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      ))}
    </group>
  );
};

/** Black iron railings in front of a house. */
const Railings: React.FC<{ x0: number; x1: number }> = ({ x0, x1 }) => (
  <group>
    <Box size={[x1 - x0, 0.05, 0.05]} position={[(x0 + x1) / 2, 0.95, FACADE_Z + 0.95]} color="#1E1E1E" ink={0} />
    {Array.from({ length: Math.round((x1 - x0) / 0.18) + 1 }).map((_, i) => (
      <Cyl key={i} r={0.02} h={0.95} position={[x0 + i * 0.18, 0.55, FACADE_Z + 0.95]} color="#1E1E1E" ink={0} seg={6} />
    ))}
  </group>
);

/** An old street lamp on the pavement. */
export const StreetLamp: React.FC<{ position: P3 }> = ({ position }) => (
  <group position={position}>
    <Cyl r={0.07} h={3.2} position={[0, 1.6, 0]} color="#1E1E1E" ink={3} />
    <Box size={[0.4, 0.5, 0.4]} position={[0, 3.45, 0]} color="#FFE9A8" ink={4} />
    <Cyl r={0.02} r2={0.3} h={0.22} position={[0, 3.8, 0]} color="#1E1E1E" ink={3} seg={4} />
  </group>
);

/** A round tree in a pavement pit; `autumn` turns it orange. */
export const StreetTree: React.FC<{ position: P3; autumn?: boolean }> = ({ position, autumn }) => (
  <group position={position}>
    <Cyl r={0.14} h={3} position={[0, 1.5, 0]} color="#7A4B2A" ink={4} />
    {[
      [0, 3.6, 0, 1.3],
      [-0.7, 3.1, 0.2, 0.9],
      [0.75, 3.2, -0.1, 0.95],
    ].map(([x, y, z, r], i) => (
      <group key={i} position={[x, y, z]}>
        <mesh castShadow>
          <icosahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color={autumn ? ["#FF8A1F", "#F2363B", "#FFC928"][i] : ["#2BC46B", "#3FD27C", "#23A85B"][i]} flatShading />
        </mesh>
      </group>
    ))}
  </group>
);

/** Fallen leaves scattered on the cobbles (autumn). */
const Leaves: React.FC = () => {
  const leaves = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: 70 }).map(() => ({ x: -12 + r() * 24, z: -3.3 + r() * 9, a: r() * 6, c: ["#FF8A1F", "#F2363B", "#FFC928"][Math.floor(r() * 3)] }));
  }, []);
  return (
    <group>
      {leaves.map((l, i) => (
        <mesh key={i} position={[l.x, 0.17 * (l.z < -2 ? 1 : 0) + 0.02, l.z]} rotation={[-Math.PI / 2, 0, l.a]}>
          <circleGeometry args={[0.09, 5]} />
          <meshStandardMaterial color={l.c} />
        </mesh>
      ))}
    </group>
  );
};

/** A small modern car (for today's street). */
const Car: React.FC<{ position: P3; color: string }> = ({ position, color }) => (
  <group position={position}>
    <Box size={[3.6, 0.7, 1.6]} position={[0, 0.6, 0]} color={color} ink={5} />
    <Box size={[2.0, 0.6, 1.4]} position={[-0.2, 1.2, 0]} color="#BFE6FF" ink={5} />
    {[-1.2, 1.2].map((x) =>
      [-0.8, 0.8].map((z) => <Cyl key={`${x}${z}`} r={0.32} h={0.25} position={[x, 0.32, z]} rotation={[Math.PI / 2, 0, 0]} color="#1E1E1E" ink={3} />),
    )}
  </group>
);

/** Rooftops and a church spire far away, for the haze to fade. */
const Skyline: React.FC = () => (
  <group position={[0, 0, -34]}>
    {[-30, -20, -11, 8, 17, 27].map((x, i) => (
      <Box key={x} size={[8, 8 + (i % 3) * 3, 4]} position={[x, 4 + (i % 3) * 1.5, 0]} color={["#E7B9A0", "#C9D9E8", "#EAD9A8"][i % 3]} ink={4} />
    ))}
    <Box size={[3, 14, 3]} position={[-2, 7, 0]} color="#E8DCC6" ink={5} />
    <Cyl r={0.05} r2={2.0} h={7} position={[-2, 17.5, 0]} color="#5D6B7E" seg={4} ink={5} />
  </group>
);

export type Season = "summer" | "autumn" | "today";

/**
 * The whole street. `fills` maps house id -> window index -> brick fill (0..1).
 */
export const Street: React.FC<{ frame: number; season?: Season; fills?: Record<string, Record<number, number>> }> = ({ frame, season = "summer", fills = {} }) => {
  const glass = useMemo(() => glassTexture(), []);
  const courses = useMemo(() => [courseTexture(false), courseTexture(true)], []);
  const slate = useMemo(() => slateTexture(), []);
  const cobbles = useMemo(() => cobbleTexture(season === "today" ? "#8E8A86" : "#A89A86", [20, 6]), [season]);
  const flags = useMemo(() => flagTexture([40, 1]), []);
  const sky = useMemo(() => skyTexture(), []);
  const all = [SMIRK_HOUSE, ...NEIGHBOURS];
  return (
    <group>
      <mesh position={[0, 18, -60]}>
        <planeGeometry args={[220, 70]} />
        <meshBasicMaterial map={sky} fog={false} />
      </mesh>
      <Skyline />
      {/* road and pavement */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7]} receiveShadow>
        <planeGeometry args={[80, 18]} />
        <meshStandardMaterial map={cobbles} roughness={1} />
      </mesh>
      <Box size={[80, 0.17, 1.5]} position={[0, 0.085, FACADE_Z + 0.75]} color="#FFFFFF" map={flags} ink={0} />
      <Box size={[80, 0.18, 0.12]} position={[0, 0.09, FACADE_Z + 1.5]} color="#BDB7AA" ink={4} />
      {season === "today" && <Box size={[80, 0.005, 0.1]} position={[0, 0.01, FACADE_Z + 1.75]} color="#FFC928" ink={0} />}
      {season === "today" && <Box size={[80, 0.005, 0.1]} position={[0, 0.01, FACADE_Z + 1.95]} color="#FFC928" ink={0} />}
      {all.map((s) => (
        <House key={s.id} s={s} frame={frame} fills={fills[s.id]} oldBricks={season === "today"} glass={glass} courses={courses} slate={slate} />
      ))}
      <Railings x0={-3.4} x1={-0.95} />
      <Railings x0={0.95} x1={3.4} />
      <StreetLamp position={[4.4, 0.17, FACADE_Z + 1.3]} />
      <StreetLamp position={[-9.8, 0.17, FACADE_Z + 1.3]} />
      <StreetTree position={[-4.3, 0.17, FACADE_Z + 1.2]} autumn={season === "autumn"} />
      <StreetTree position={[10, 0.17, FACADE_Z + 1.2]} autumn={season === "autumn"} />
      {season === "autumn" && <Leaves />}
      {season === "today" && <Car position={[-7.5, 0, FACADE_Z + 2.9]} color="#2D7FF9" />}
      {season === "today" && <Car position={[9.5, 0, FACADE_Z + 2.9]} color="#FFC928" />}
    </group>
  );
};

/** Street lighting: a high morning sun from the camera side, so facades are bright. */
export const StreetLight: React.FC<{ warm?: boolean }> = ({ warm }) => (
  <>
    <ambientLight color="#FFF4E6" intensity={1.15} />
    <hemisphereLight color="#EAF6FF" groundColor="#C99A6A" intensity={0.9} />
    <directionalLight
      color={warm ? "#FFD9A0" : "#FFF1D2"}
      intensity={2.6}
      position={[8, 14, 10]}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-16}
      shadow-camera-right={16}
      shadow-camera-top={16}
      shadow-camera-bottom={-16}
      shadow-camera-far={60}
      shadow-bias={-0.0008}
    />
  </>
);

// ---------------- Inside: one room, three moods ----------------

export const ROOM_BACK = -2;
export const ROOM_W = 2.7; // half width
export const ROOM_H = 3.0;
export const TABLE_TOP = 0.74;
const WIN = { x: -0.95, w: 1.0, y0: 0.95, y1: 2.45 };
export const ROOM_WINDOW = { x: WIN.x, y: (WIN.y0 + WIN.y1) / 2, z: ROOM_BACK };
export const SILL = v(WIN.x, WIN.y0 + 0.06, ROOM_BACK + 0.14);
function v(x: number, y: number, z: number) {
  return new THREE.Vector3(x, y, z);
}

export type Mood = "day" | "dark" | "fire" | "dusty";
export type WinState = "glass" | "bricked" | "gap";

/** Dancing flame made of two glowing cones. */
const Flame: React.FC<{ position: P3; s?: number; frame: number }> = ({ position, s = 1, frame }) => {
  const k = 1 + Math.sin(frame * 0.9) * 0.08 + Math.sin(frame * 2.3) * 0.05;
  return (
    <group position={position} scale={[s, s * k, s]}>
      <mesh position={[0, 0.05, 0]}>
        <coneGeometry args={[0.035, 0.12, 12]} />
        <meshBasicMaterial color="#FFB21F" />
      </mesh>
      <mesh position={[0, 0.04, 0.005]}>
        <coneGeometry args={[0.018, 0.07, 10]} />
        <meshBasicMaterial color="#FFF6C8" />
      </mesh>
    </group>
  );
};

/** A glowing halo (always faces the camera) for candles, fire and light leaks. */
export const Glow: React.FC<{ position: P3; color: string; size: number; opacity?: number }> = ({ position, color, size, opacity = 0.8 }) => {
  const map = useMemo(() => glowTexture(color), [color]);
  return (
    <sprite position={position} scale={[size, size, 1]}>
      <spriteMaterial map={map} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </sprite>
  );
};

/** The room. Window on the back wall (left), fireplace on the back wall (right), a door on the left wall. */
export const Room: React.FC<{ frame: number; mood: Mood; win: WinState; fire?: boolean; candle?: boolean; door?: number; beam?: number; dinner?: boolean }> = ({
  frame,
  mood,
  win,
  fire = false,
  candle = false,
  door = 0,
  beam = 1,
  dinner = false,
}) => {
  const floor = useMemo(() => woodTexture({ base: "#B9824F", planks: 8, seed: 21, repeat: [2, 2] }), []);
  const wall = useMemo(() => plasterTexture(mood === "fire" ? "#F2C88E" : "#B8E0D2", 7), [mood]);
  const rug = useMemo(() => rugTexture(), []);
  const old = useMemo(() => brickTexture("#C8553D", 12, [0.5, 0.75]), []);
  const sky = useMemo(() => skyTexture(), []);
  const W = ROOM_W, Hh = ROOM_H, B = ROOM_BACK;
  const flick = 1 + Math.sin(frame * 0.7) * 0.12 + Math.sin(frame * 1.9) * 0.08;
  const light =
    mood === "day" ? (
      <>
        <ambientLight color="#FFF4E6" intensity={1.0} />
        <hemisphereLight color="#EAF6FF" groundColor="#C99A6A" intensity={0.8} />
        <directionalLight color="#FFF1D2" intensity={2.4} position={[-3, 6, -8]} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
      </>
    ) : mood === "fire" ? (
      <>
        <ambientLight color="#FFD8A8" intensity={0.75} />
        <hemisphereLight color="#FFE3BF" groundColor="#7A3E1E" intensity={0.5} />
        <pointLight color="#FF9A3C" intensity={9 * flick} distance={9} decay={1.4} position={[1.3, 0.6, B + 0.9]} castShadow />
      </>
    ) : (
      <>
        <ambientLight color="#6F7FA8" intensity={mood === "dusty" ? 0.5 : 0.42} />
        <hemisphereLight color="#8FA0C8" groundColor="#2A1E16" intensity={0.25} />
      </>
    );
  return (
    <group>
      {light}
      {/* floor, rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 3]} receiveShadow>
        <planeGeometry args={[2 * W, 10]} />
        <meshStandardMaterial map={floor} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.006, 0.5]} receiveShadow>
        <planeGeometry args={[2.6, 1.8]} />
        <meshStandardMaterial map={rug} roughness={1} />
      </mesh>
      {/* back wall with a window hole */}
      <Box size={[WIN.x - WIN.w / 2 + W, Hh, 0.3]} position={[(-W + WIN.x - WIN.w / 2) / 2, Hh / 2, B - 0.15]} color="#FFFFFF" map={wall} />
      <Box size={[W - (WIN.x + WIN.w / 2), Hh, 0.3]} position={[(W + WIN.x + WIN.w / 2) / 2, Hh / 2, B - 0.15]} color="#FFFFFF" map={wall} />
      <Box size={[WIN.w, WIN.y0, 0.3]} position={[WIN.x, WIN.y0 / 2, B - 0.15]} color="#FFFFFF" map={wall} ink={0} />
      <Box size={[WIN.w, Hh - WIN.y1, 0.3]} position={[WIN.x, (Hh + WIN.y1) / 2, B - 0.15]} color="#FFFFFF" map={wall} ink={0} />
      {/* side walls and ceiling beam */}
      <Box size={[0.3, Hh, 10]} position={[-W - 0.15, Hh / 2, 3]} color="#FFFFFF" map={wall} />
      <Box size={[0.3, Hh, 10]} position={[W + 0.15, Hh / 2, 3]} color="#FFFFFF" map={wall} />
      <Box size={[2 * W, 0.2, 0.25]} position={[0, Hh - 0.1, 0.6]} color="#7A4B2A" />
      {/* skirting */}
      <Box size={[2 * W, 0.14, 0.04]} position={[0, 0.07, B + 0.02]} color="#7A4B2A" ink={3} />
      {/* the window: frame, sill and what fills it */}
      <Box size={[WIN.w + 0.16, 0.08, 0.32]} position={[WIN.x, WIN.y0 + 0.02, B + 0.08]} color="#FFFDF4" ink={4} />
      <Box size={[0.08, WIN.y1 - WIN.y0, 0.1]} position={[WIN.x - WIN.w / 2 - 0.02, (WIN.y0 + WIN.y1) / 2, B + 0.02]} color="#FFFDF4" ink={4} />
      <Box size={[0.08, WIN.y1 - WIN.y0, 0.1]} position={[WIN.x + WIN.w / 2 + 0.02, (WIN.y0 + WIN.y1) / 2, B + 0.02]} color="#FFFDF4" ink={4} />
      <Box size={[WIN.w + 0.16, 0.08, 0.1]} position={[WIN.x, WIN.y1, B + 0.02]} color="#FFFDF4" ink={4} />
      {win === "glass" ? (
        <>
          <mesh position={[WIN.x, (WIN.y0 + WIN.y1) / 2, B - 0.32]}>
            <planeGeometry args={[WIN.w + 0.2, WIN.y1 - WIN.y0 + 0.2]} />
            <meshBasicMaterial map={sky} fog={false} />
          </mesh>
          <Box size={[0.04, WIN.y1 - WIN.y0, 0.04]} position={[WIN.x, (WIN.y0 + WIN.y1) / 2, B - 0.12]} color="#FFFDF4" ink={2} />
          <Box size={[WIN.w, 0.05, 0.05]} position={[WIN.x, (WIN.y0 + WIN.y1) / 2, B - 0.12]} color="#FFFDF4" ink={2} />
          {mood === "day" && beam > 0 && <Beam from={[WIN.x, (WIN.y0 + WIN.y1) / 2, B]} w={WIN.w} h={WIN.y1 - WIN.y0} opacity={0.22 * beam} />}
        </>
      ) : (
        <>
          <mesh position={[WIN.x, (WIN.y0 + WIN.y1) / 2, B - 0.12]}>
            <planeGeometry args={[WIN.w, WIN.y1 - WIN.y0]} />
            <meshStandardMaterial map={old} roughness={1} />
          </mesh>
          {win === "gap" && (
            <>
              <mesh position={[WIN.x + 0.12, 1.95, B - 0.11]}>
                <planeGeometry args={[0.2, 0.08]} />
                <meshBasicMaterial color="#FFF6C8" fog={false} />
              </mesh>
              <Glow position={[WIN.x + 0.12, 1.95, B - 0.05]} color="#FFF1B0" size={0.6} opacity={0.9} />
              <Beam from={[WIN.x + 0.12, 1.95, B]} w={0.2} h={0.08} opacity={0.35} spread={0.7} />
            </>
          )}
        </>
      )}
      {/* fireplace */}
      <Box size={[1.3, Hh, 0.4]} position={[1.35, Hh / 2, B + 0.2]} color="#FFFFFF" map={wall} />
      <Box size={[1.5, 0.12, 0.55]} position={[1.35, 1.18, B + 0.32]} color="#7A4B2A" ink={4} />
      <Box size={[0.8, 0.8, 0.06]} position={[1.35, 0.4, B + 0.4]} color="#2A1E16" ink={5} />
      <Box size={[1.2, 0.06, 0.4]} position={[1.35, 0.03, B + 0.6]} color="#9A8F84" ink={3} />
      {[-0.45, 0.45].map((x) => (
        <Cyl key={x} r={0.06} h={0.18} position={[1.35 + x, 1.33, B + 0.32]} color={x < 0 ? "#2D7FF9" : "#FFC928"} ink={3} />
      ))}
      {fire && (
        <group>
          {[-0.15, 0.02, 0.17].map((x, i) => (
            <Flame key={x} position={[1.35 + x, 0.12, B + 0.48]} s={2.4 - i * 0.3} frame={frame + i * 7} />
          ))}
          <Box size={[0.5, 0.08, 0.1]} position={[1.35, 0.08, B + 0.48]} rotation={[0, 0.2, 0]} color="#5A3A22" ink={2} />
          <Glow position={[1.35, 0.35, B + 0.55]} color="#FF9A3C" size={1.6 * flick} opacity={0.75} />
        </group>
      )}
      {/* a dresser with plates for colour */}
      <Box size={[0.5, 1.9, 1.4]} position={[-W + 0.25, 0.95, -0.9]} color="#2D7FF9" ink={5} />
      {[0, 1, 2].map((i) => (
        <Cyl key={i} r={0.17} h={0.03} position={[-W + 0.52, 1.35, -1.35 + i * 0.42]} rotation={[0, 0, Math.PI / 2]} color={["#FFFDF4", "#FFC928", "#FF4F7B"][i]} ink={3} />
      ))}
      {/* the door in the left wall (opens inward) */}
      <group position={[-W + 0.02, 0, 1.0]} rotation={[0, door * 1.2, 0]}>
        <Box size={[0.08, 2.2, 1.0]} position={[0.04, 1.1, 0.5]} color="#1FC2B0" ink={5} />
      </group>
      {door > 0 && (
        <mesh position={[-W - 0.01, 1.1, 1.5]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.0, 2.2]} />
          <meshBasicMaterial color="#FFF1C8" fog={false} />
        </mesh>
      )}
      {/* table */}
      <Box size={[1.5, 0.08, 0.85]} position={[0.1, TABLE_TOP, 0.35]} color="#A0663A" ink={5} />
      {[-1, 1].map((dx) => [-1, 1].map((dz) => <Box key={`${dx}${dz}`} size={[0.07, TABLE_TOP, 0.07]} position={[0.1 + dx * 0.66, TABLE_TOP / 2, 0.35 + dz * 0.34]} color="#7A4B2A" ink={3} />))}
      {dinner &&
        [-0.45, 0.1, 0.65].map((x) => (
          <group key={x}>
            <Cyl r={0.15} h={0.02} position={[x, TABLE_TOP + 0.05, 0.45]} color="#FFFDF4" ink={3} />
            <Cyl r={0.08} h={0.04} position={[x, TABLE_TOP + 0.07, 0.45]} color="#C98E62" ink={2} />
          </group>
        ))}
      {candle && (
        <group>
          <Cyl r={0.04} h={0.22} position={[0.1, TABLE_TOP + 0.15, 0.2]} color="#FFFDF4" ink={3} />
          <Flame position={[0.1, TABLE_TOP + 0.27, 0.2]} frame={frame} s={1.1} />
          <pointLight color="#FFB25E" intensity={2.6 * flick} distance={3.5} decay={1.6} position={[0.1, TABLE_TOP + 0.4, 0.2]} />
          <Glow position={[0.1, TABLE_TOP + 0.32, 0.22]} color="#FFB25E" size={0.9 * flick} opacity={0.7} />
        </group>
      )}
    </group>
  );
};

/** A sunbeam from a window opening into the room (a soft see-through wedge). */
const Beam: React.FC<{ from: P3; w: number; h: number; opacity: number; spread?: number }> = ({ from, w, h, opacity, spread = 1 }) => {
  const geo = useMemo(() => {
    const [x, y, z] = from;
    const dx = 0.9 * spread, dy = -y + 0.02, dz = 2.6;
    const a = [x - w / 2, y + h / 2, z], b = [x + w / 2, y + h / 2, z], c = [x + w / 2, y - h / 2, z], d = [x - w / 2, y - h / 2, z];
    const sp = 1 + spread;
    const a2 = [x - (w / 2) * sp + dx, y + h / 2 + dy * 0.75, z + dz], b2 = [x + (w / 2) * sp + dx, y + h / 2 + dy * 0.75, z + dz];
    const c2 = [x + (w / 2) * sp + dx, 0.02, z + dz], d2 = [x - (w / 2) * sp + dx, 0.02, z + dz];
    const pts = [a, b, c, d, a2, b2, c2, d2].flat();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    g.setIndex([0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]);
    return g;
  }, [from, w, h, spread]);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color="#FFF3C4" transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </mesh>
  );
};

/** Dust motes drifting in a beam. */
export const Dust: React.FC<{ frame: number; center: P3; n?: number }> = ({ frame, center, n = 26 }) => {
  const motes = useMemo(() => {
    const r = rng(8);
    return Array.from({ length: n }).map(() => [r() - 0.5, r(), r() - 0.5, r() * 6] as const);
  }, [n]);
  return (
    <group position={center}>
      {motes.map(([x, y, z, p], i) => (
        <mesh key={i} position={[x * 0.9 + Math.sin(frame / 40 + p) * 0.08, (y * 1.6 + frame * 0.002) % 1.6, z * 1.2]}>
          <sphereGeometry args={[0.008, 6, 4]} />
          <meshBasicMaterial color="#FFF6D8" fog={false} />
        </mesh>
      ))}
    </group>
  );
};

/** A leather ledger lying open on a table, its page painted with tally marks (`marks` drawn so far). */
export const ledgerTexture = (marks: number) => {
  const [c, g] = canvas(1024, 640);
  g.fillStyle = "#6B3A1E";
  g.fillRect(0, 0, 1024, 640);
  g.fillStyle = "#FFF6DC";
  g.fillRect(30, 30, 470, 580);
  g.fillRect(524, 30, 470, 580);
  g.strokeStyle = "rgba(60,90,160,0.35)";
  g.lineWidth = 3;
  for (let y = 110; y < 600; y += 54) {
    g.beginPath();
    g.moveTo(50, y);
    g.lineTo(480, y);
    g.moveTo(544, y);
    g.lineTo(974, y);
    g.stroke();
  }
  g.fillStyle = "#1a0f08";
  g.font = "bold 54px serif";
  g.fillText("WINDOWS", 120, 90);
  g.fillText("DUTY", 680, 90);
  g.strokeStyle = "#1a0f08";
  g.lineWidth = 12;
  g.lineCap = "round";
  for (let i = 0; i < marks; i++) {
    const grp = Math.floor(i / 5), k = i % 5;
    const gx = 600 + (grp % 3) * 120, gy = 160 + Math.floor(grp / 3) * 120;
    g.beginPath();
    if (k < 4) {
      g.moveTo(gx + k * 22, gy);
      g.lineTo(gx + k * 22 + 4, gy + 80);
    } else {
      g.moveTo(gx - 14, gy + 70);
      g.lineTo(gx + 86, gy + 8);
    }
    g.stroke();
  }
  return tex(c);
};

/** The open ledger on a stand (for the extreme close-up of the intro). */
export const Ledger: React.FC<{ marks: number; position: P3 }> = ({ marks, position }) => {
  const map = useMemo(() => ledgerTexture(marks), [marks]);
  const geo = useMemo(() => new THREE.BoxGeometry(1.0, 0.04, 0.62), []);
  return (
    <group position={position}>
      <mesh geometry={geo} position={[0, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#6B3A1E" />
      </mesh>
      <Edges geometry={geo} width={5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]}>
        <planeGeometry args={[1.0, 0.62]} />
        <meshStandardMaterial map={map} roughness={1} />
      </mesh>
    </group>
  );
};

/** A goose-feather quill, standing in 3D (for the intro close-up). */
export const Quill3D: React.FC<{ position: P3; rotation?: P3 }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <Cyl r={0.006} r2={0.003} h={0.5} position={[0, 0.25, 0]} color="#3A2A1A" ink={2} seg={6} />
    <mesh position={[0.03, 0.34, 0]} rotation={[0, 0, -0.12]}>
      <boxGeometry args={[0.07, 0.34, 0.006]} />
      <meshStandardMaterial color="#FFFDF4" />
    </mesh>
    <mesh position={[0.03, 0.34, 0.004]} rotation={[0, 0, -0.12]}>
      <boxGeometry args={[0.012, 0.34, 0.004]} />
      <meshStandardMaterial color="#C8B89A" />
    </mesh>
  </group>
);
