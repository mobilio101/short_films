// 3D sets for "Why the Sea Ends at 3 Miles": the sea, the coast with its fort on a cliff, Smirkman's
// sailing ship, a row of buoys that marks the edge of the country's sea, a coast-guard boat, and a
// 1702 study with a window over the sea. Every texture is painted in code.
//
// World layout: the coast runs along the x axis. Land is z < 0 (cliff top at y = CLIFF), the sea is
// z > 0. The fort sits on the cliff at x = 0. "Three miles" (one cannon shot) is z = LINE3; twelve
// miles is z = LINE12. Smirkman's ship anchors just past the line, at SHIP.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Box, Cyl, Edges } from "../../world3d/kit";
import { plasterTexture, seaTexture, skyTexture, woodTexture } from "../../world3d/textures";

export type P3 = [number, number, number];

export const CLIFF = 5; // cliff top height
export const WALK = 6.1; // fort wall-walk height (gunners stand here)
export const LINE3 = 30; // the cannon-shot line ("three miles")
export const LINE12 = 120; // twelve nautical miles (4 x the cannon shot)
export const SHIP: P3 = [3, 0, 36]; // Smirkman's anchored ship
export const DECK = 1.25; // deck height above the water
export const MUZZLE: P3 = [0, WALK + 0.55, 0.9]; // centre cannon's muzzle

// ---------------------------------------------------------------- textures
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
const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0), seed / 4294967296);

/** Big sandstone blocks for the fort walls. */
const stoneTexture = (base: string, seed: number, repeat: [number, number]) => {
  const [c, g] = canvas(512, 512);
  g.fillStyle = "#8E7A5E";
  g.fillRect(0, 0, 512, 512);
  const r = rng(seed);
  const col = new THREE.Color(base);
  const rows = 6;
  const rh = 512 / rows;
  for (let y = 0; y < rows; y++) {
    let x = y % 2 ? -50 : 0;
    while (x < 512) {
      const w = 90 + r() * 60;
      const k = 0.88 + r() * 0.2;
      g.fillStyle = `#${col.clone().multiplyScalar(k).getHexString()}`;
      g.beginPath();
      g.roundRect(x + 5, y * rh + 5, w - 10, rh - 10, 8);
      g.fill();
      g.fillStyle = "rgba(255,255,255,0.12)";
      g.fillRect(x + 8, y * rh + 8, w - 20, 6);
      x += w;
    }
  }
  return tex(c, repeat);
};

/** Layered cliff rock: warm ochre bands with cracks. */
const rockTexture = () => {
  const [c, g] = canvas(512, 512);
  const r = rng(17);
  const bands = ["#D9A35E", "#C98E4E", "#E3B26C", "#CF9555", "#B97F43"];
  for (let i = 0; i < 12; i++) {
    g.fillStyle = bands[i % bands.length];
    g.fillRect(0, i * 44, 512, 46);
  }
  g.strokeStyle = "rgba(80,40,10,0.45)";
  g.lineWidth = 4;
  for (let i = 0; i < 40; i++) {
    const x = r() * 512, y = r() * 512;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (r() - 0.5) * 30, y + 20 + r() * 40);
    g.stroke();
  }
  return tex(c, [16, 1]);
};

/** Bright grass with darker tufts. */
const grassTexture = () => {
  const [c, g] = canvas(512, 512);
  g.fillStyle = "#5CC46A";
  g.fillRect(0, 0, 512, 512);
  const r = rng(5);
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(30,120,50,0.35)" : "rgba(170,240,120,0.35)";
    g.fillRect(r() * 512, r() * 512, 4, 10 + r() * 8);
  }
  return tex(c, [30, 10]);
};

/** Sail canvas: cream with a red band and seams. */
const sailTexture = (band: string) => {
  const [c, g] = canvas(256, 256);
  g.fillStyle = "#FFF8E6";
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = band;
  g.fillRect(0, 150, 256, 46);
  g.strokeStyle = "rgba(120,100,70,0.35)";
  g.lineWidth = 3;
  for (let x = 32; x < 256; x += 32) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 256);
    g.stroke();
  }
  return tex(c);
};

/** Simple flags painted in code. */
export type FlagKind = "red" | "uk" | "us" | "fr" | "nl" | "un";
const flagTexture = (k: FlagKind) => {
  const [c, g] = canvas(300, 200);
  if (k === "fr" || k === "nl") {
    const cols = k === "fr" ? ["#1F4FB5", "#FFFFFF", "#E2333A"] : ["#C8263A", "#FFFFFF", "#21468B"];
    cols.forEach((col, i) => {
      g.fillStyle = col;
      if (k === "fr") g.fillRect(i * 100, 0, 100, 200);
      else g.fillRect(0, (i * 200) / 3, 300, 200 / 3 + 1);
    });
  } else if (k === "us") {
    for (let i = 0; i < 13; i++) {
      g.fillStyle = i % 2 ? "#FFFFFF" : "#C8263A";
      g.fillRect(0, (i * 200) / 13, 300, 200 / 13 + 1);
    }
    g.fillStyle = "#24387D";
    g.fillRect(0, 0, 130, 108);
    g.fillStyle = "#FFFFFF";
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) g.fillRect(10 + x * 20 + (y % 2) * 8, 10 + y * 20, 7, 7);
  } else if (k === "uk") {
    g.fillStyle = "#24387D";
    g.fillRect(0, 0, 300, 200);
    g.lineCap = "butt";
    const diag = (w: number, col: string) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(300, 200);
      g.moveTo(300, 0);
      g.lineTo(0, 200);
      g.stroke();
    };
    diag(40, "#FFFFFF");
    diag(14, "#C8263A");
    g.fillStyle = "#FFFFFF";
    g.fillRect(125, 0, 50, 200);
    g.fillRect(0, 75, 300, 50);
    g.fillStyle = "#C8263A";
    g.fillRect(135, 0, 30, 200);
    g.fillRect(0, 85, 300, 30);
  } else if (k === "un") {
    g.fillStyle = "#4B92DB";
    g.fillRect(0, 0, 300, 200);
    g.strokeStyle = "#FFFFFF";
    g.lineWidth = 8;
    g.beginPath();
    g.arc(150, 100, 55, 0, Math.PI * 2);
    g.moveTo(95, 100);
    g.lineTo(205, 100);
    g.moveTo(150, 45);
    g.lineTo(150, 155);
    g.stroke();
  } else {
    g.fillStyle = "#F2363B";
    g.fillRect(0, 0, 300, 200);
    g.fillStyle = "#FFC928";
    g.beginPath();
    g.arc(150, 100, 45, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c);
};

// ---------------------------------------------------------------- sea and sky
export const SeaAndSky: React.FC<{ frame: number }> = ({ frame }) => {
  const sea = useMemo(() => seaTexture(), []);
  const sky = useMemo(() => skyTexture(), []);
  sea.offset.set(frame * 0.0008, frame * 0.0014);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 100]} receiveShadow>
        <planeGeometry args={[800, 800]} />
        <meshStandardMaterial map={sea} roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh>
        <sphereGeometry args={[340, 32, 16]} />
        <meshBasicMaterial map={sky} side={THREE.BackSide} fog={false} />
      </mesh>
    </group>
  );
};

/** A white foam ring around something sitting in the water. */
export const Foam: React.FC<{ position: P3; size: [number, number]; frame: number; opacity?: number }> = ({ position, size, frame, opacity = 0.8 }) => (
  <mesh position={[position[0], 0.03, position[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[size[0] * (1 + 0.03 * Math.sin(frame / 7)), size[1], 1]}>
    <ringGeometry args={[0.9, 1.0, 48]} />
    <meshBasicMaterial color="#FFFFFF" transparent opacity={opacity} />
  </mesh>
);

// ---------------------------------------------------------------- coast and fort
const Cannon: React.FC<{ position: P3; size?: number; recoil?: number; droop?: number }> = ({ position, size = 1, recoil = 0, droop = 0 }) => (
  <group position={[position[0], position[1], position[2] - recoil]} scale={size}>
    {/* carriage */}
    <Box size={[0.7, 0.35, 0.9]} position={[0, 0.22, -0.2]} color="#9C5A2C" ink={4} />
    {[-0.38, 0.38].map((x) => (
      <Cyl key={x} r={0.22} h={0.1} position={[x, 0.2, -0.05]} rotation={[0, 0, Math.PI / 2]} color="#6B3A1E" ink={4} seg={14} />
    ))}
    {/* barrel, pointing +z */}
    <group position={[0, 0.5, 0.1]} rotation={[Math.PI / 2 - 0.08 + droop, 0, 0]}>
      <Cyl r={0.17} r2={0.24} h={1.5} position={[0, 0, 0]} color="#2B2D33" ink={4} seg={16} />
      <Cyl r={0.21} h={0.12} position={[0, 0.72, 0]} color="#2B2D33" ink={4} seg={16} />
      <mesh position={[0, 0.79, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.12, 16]} />
        <meshBasicMaterial color="#000000" side={THREE.DoubleSide} />
      </mesh>
    </group>
  </group>
);

/** A fort: thick sandstone walls on the cliff edge, a tower with a flag and cannons in the gaps. */
export const Fort: React.FC<{ x?: number; frame: number; recoil?: number; bigGun?: boolean; droop?: number; flag?: FlagKind }> = ({ x = 0, frame, recoil = 0, bigGun = false, droop = 0, flag = "red" }) => {
  const stone = useMemo(() => stoneTexture("#E4C690", 3, [3, 1]), []);
  const stone2 = useMemo(() => stoneTexture("#E4C690", 8, [1, 2]), []);
  const flagT = useMemo(() => flagTexture(flag), [flag]);
  const wallTop = WALK + 1.0;
  const W = 10;
  return (
    <group position={[x, 0, 0]}>
      {/* wall-walk platform */}
      <Box size={[W, WALK - CLIFF, 6]} position={[0, (CLIFF + WALK) / 2, -3.5]} color="#D8B880" map={stone} ink={5} />
      {/* front wall with merlons */}
      <Box size={[W, 0.45, 0.9]} position={[0, WALK + 0.22, 0.05]} color="#E4C690" map={stone} ink={6} />
      {[-4.4, -2.6, -0.95, 0.95, 2.6, 4.4].map((mx) => (
        <Box key={mx} size={[1.1, 0.85, 0.9]} position={[mx, WALK + 0.42 + 0.42, 0.05]} color="#E4C690" map={stone} ink={6} />
      ))}
      {/* front face down to the cliff */}
      <Box size={[W + 0.4, WALK - CLIFF + 0.2, 0.5]} position={[0, (CLIFF + WALK) / 2, 0.55]} color="#D8B880" map={stone} ink={6} />
      {/* side walls */}
      {[-1, 1].map((d) => (
        <Box key={d} size={[0.9, 1.3, 6.4]} position={[d * (W / 2 + 0.2), WALK + 0.65, -3.3]} color="#E4C690" map={stone} ink={6} />
      ))}
      {/* round tower */}
      <group position={[W / 2 - 0.6, 0, -3.8]}>
        <Cyl r={1.6} h={wallTop + 2.6 - CLIFF} position={[0, (CLIFF + wallTop + 2.6) / 2, 0]} color="#E4C690" map={stone2} ink={6} seg={20} />
        <Cyl r={1.9} r2={1.7} h={0.7} position={[0, wallTop + 2.95, 0]} color="#E4C690" map={stone2} ink={6} seg={20} />
        <Cyl r={0.06} h={4} position={[0, wallTop + 5.2, 0]} color="#2B2B2B" ink={3} seg={8} />
        <mesh position={[0.95, wallTop + 6.5, 0]} rotation={[0, 0, Math.sin(frame / 10) * 0.04]}>
          <planeGeometry args={[1.8, 1.2, 8, 1]} />
          <meshStandardMaterial map={flagT} side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      </group>
      {/* cannons in the gaps */}
      {[-1.78, 0, 1.78].map((cx, i) => (
        <Cannon key={cx} position={[cx, WALK, 0.3]} recoil={i === 1 ? recoil : 0} size={bigGun && i === 1 ? 1.6 : 1} droop={i === 1 ? droop : 0} />
      ))}
      {/* cannonball pile and a red powder barrel: colour accents */}
      {[
        [-3.4, 0.16, -1.2],
        [-3.1, 0.16, -1.25],
        [-3.25, 0.4, -1.22],
      ].map((p, i) => (
        <mesh key={i} position={[p[0], WALK + p[1], p[2]]} castShadow>
          <sphereGeometry args={[0.16, 14, 10]} />
          <meshStandardMaterial color="#26282E" roughness={0.6} />
        </mesh>
      ))}
      <Cyl r={0.32} h={0.7} position={[3.3, WALK + 0.35, -1.4]} color="#D7263D" ink={4} seg={16} />
    </group>
  );
};

/** The coast: a long cliff with grass on top, a beach strip, a lighthouse, houses and hills. */
export const Coast: React.FC<{ frame: number; forts?: { x: number; big?: boolean; flag?: FlagKind }[]; recoil?: number; droop?: number; houses?: boolean }> = ({
  frame,
  forts = [{ x: 0 }],
  recoil = 0,
  droop = 0,
  houses = true,
}) => {
  const rock = useMemo(() => rockTexture(), []);
  const grass = useMemo(() => grassTexture(), []);
  return (
    <group>
      {/* cliff body */}
      <mesh position={[0, CLIFF / 2 - 0.5, -60]} receiveShadow castShadow>
        <boxGeometry args={[600, CLIFF + 1, 120]} />
        <meshStandardMaterial map={rock} roughness={1} />
      </mesh>
      <Edges geometry={useMemo(() => new THREE.BoxGeometry(600, CLIFF + 1, 120).translate(0, CLIFF / 2 - 0.5, -60), [])} width={6} />
      {/* grass top */}
      <mesh position={[0, CLIFF + 0.01, -60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[600, 120]} />
        <meshStandardMaterial map={grass} roughness={1} />
      </mesh>
      {/* a sandy beach at the cliff foot, with surf */}
      <mesh position={[0, 0.06, 1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[600, 3.2]} />
        <meshStandardMaterial color="#F6DDA4" roughness={1} />
      </mesh>
      <mesh position={[0, 0.07, 3.3 + Math.sin(frame / 14) * 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[600, 0.35]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      {forts.map((f, i) => (
        <Fort key={i} x={f.x} frame={frame} recoil={i === 0 ? recoil : 0} droop={i === 0 ? droop : 0} bigGun={f.big} flag={f.flag} />
      ))}
      {/* lighthouse */}
      <group position={[34, CLIFF, -4]}>
        {[0, 1, 2, 3].map((i) => (
          <Cyl key={i} r={1.3 - i * 0.12} r2={1.36 - i * 0.12} h={2} position={[0, 1 + i * 2, 0]} color={i % 2 ? "#FFFFFF" : "#F2363B"} ink={6} seg={20} />
        ))}
        <Cyl r={0.9} h={1.2} position={[0, 8.6, 0]} color="#FFE27A" emissive="#FFD34A" ink={5} seg={16} />
        <Cyl r={1.1} r2={0.1} h={1.1} position={[0, 9.75, 0]} color="#2B2B2B" ink={5} seg={16} />
      </group>
      {/* village houses (colour accents) */}
      {houses &&
        [
          [-22, "#FF8A1F", "#2D7FF9"],
          [-27, "#FFF3D6", "#F2363B"],
          [-33, "#7CC8FF", "#8B5CF6"],
          [-17, "#FFC928", "#2BC46B"],
          [20, "#FF4F7B", "#1FC2B0"],
          [25, "#FFF3D6", "#2D7FF9"],
        ].map(([hx, wall, roof], i) => (
          <group key={i} position={[hx as number, CLIFF, -9 - (i % 2) * 4]}>
            <Box size={[4, 3, 4]} position={[0, 1.5, 0]} color={wall as string} ink={6} />
            <mesh position={[0, 3.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[3.2, 1.8, 4]} />
              <meshStandardMaterial color={roof as string} roughness={0.8} />
            </mesh>
            <Box size={[0.9, 1.4, 0.05]} position={[0, 0.7, 2.02]} color="#5A3A22" ink={4} />
          </group>
        ))}
      {/* green hills behind */}
      {[
        [-90, 16, 40],
        [-30, 22, 46],
        [40, 18, 44],
        [110, 24, 50],
      ].map(([hx, h, r], i) => (
        <mesh key={i} position={[hx, CLIFF, -70 - (i % 2) * 10]} scale={[1, h / r, 0.6]}>
          <sphereGeometry args={[r, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={i % 2 ? "#3FA866" : "#58B977"} roughness={1} />
        </mesh>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- the line of buoys
/** Red-and-white buoys marking where the country's sea ends. `zOf(x)` gives the line. */
export const BuoyLine: React.FC<{ frame: number; zOf: (x: number) => number; x0?: number; x1?: number; step?: number; size?: number }> = ({ frame, zOf, x0 = -60, x1 = 60, step = 4, size = 1 }) => {
  const xs: number[] = [];
  for (let x = x0; x <= x1; x += step) xs.push(x);
  return (
    <group>
      {xs.map((x, i) => {
        const z = zOf(x);
        const bob = Math.sin(frame / 9 + i * 1.3) * 0.08;
        return (
          <group key={i} position={[x, bob, z]} scale={size} rotation={[Math.sin(frame / 11 + i) * 0.06, 0, 0]}>
            <Cyl r={0.42} r2={0.5} h={0.5} position={[0, 0.2, 0]} color="#F2363B" ink={4} seg={14} />
            <Cyl r={0.3} r2={0.42} h={0.4} position={[0, 0.65, 0]} color="#FFFFFF" ink={4} seg={14} />
            <Cyl r={0.06} h={0.9} position={[0, 1.3, 0]} color="#2B2B2B" ink={3} seg={6} />
            <mesh position={[0.25, 1.6, 0]}>
              <planeGeometry args={[0.5, 0.32]} />
              <meshStandardMaterial color="#FFC928" side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- Smirkman's ship
/** A sailing ship: bow +x, waterline y = 0, deck at DECK. About 10 m long. */
export const SailShip: React.FC<{ position: P3; rotation?: P3; frame: number; hull?: string; band?: string; sails?: boolean; barrels?: boolean; flag?: FlagKind; scale?: number }> = ({
  position,
  rotation = [0, 0, 0],
  frame,
  hull = "#D9452B",
  band = "#F2363B",
  sails = true,
  barrels = false,
  flag = "red",
  scale = 1,
}) => {
  const deck = useMemo(() => woodTexture({ base: "#D6A46A", planks: 7, seed: 9 }), []);
  const sail = useMemo(() => sailTexture(band), [band]);
  const flagT = useMemo(() => flagTexture(flag), [flag]);
  const L = 10, B = 3.0;
  const hullGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-L / 2, -B / 2);
    s.lineTo(L / 2 - 2.6, -B / 2);
    s.quadraticCurveTo(L / 2 - 0.5, -B / 4, L / 2, 0);
    s.quadraticCurveTo(L / 2 - 0.5, B / 4, L / 2 - 2.6, B / 2);
    s.lineTo(-L / 2, B / 2);
    s.lineTo(-L / 2, -B / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: DECK + 0.5, bevelEnabled: false, curveSegments: 10 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -0.5, 0);
    g.computeVertexNormals();
    return g;
  }, []);
  const stripeGeo = useMemo(() => {
    const s = new THREE.Shape();
    const e = 0.03;
    s.moveTo(-L / 2 - e, -B / 2 - e);
    s.lineTo(L / 2 - 2.6, -B / 2 - e);
    s.quadraticCurveTo(L / 2 - 0.5 + e, -B / 4 - e, L / 2 + e, 0);
    s.quadraticCurveTo(L / 2 - 0.5 + e, B / 4 + e, L / 2 - 2.6, B / 2 + e);
    s.lineTo(-L / 2 - e, B / 2 + e);
    s.lineTo(-L / 2 - e, -B / 2 - e);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false, curveSegments: 10 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, DECK - 0.36, 0);
    return g;
  }, []);
  const roll = Math.sin(frame / 22) * 0.025;
  const heave = Math.sin(frame / 17) * 0.06;
  return (
    <group position={[position[0], position[1] + heave, position[2]]} rotation={[rotation[0] + roll, rotation[1], rotation[2]]} scale={scale}>
      <mesh geometry={hullGeo} castShadow receiveShadow>
        <meshStandardMaterial color={hull} roughness={0.7} />
      </mesh>
      <Edges geometry={hullGeo} width={6} angle={30} />
      <mesh geometry={stripeGeo}>
        <meshStandardMaterial color="#FFC928" roughness={0.7} />
      </mesh>
      {/* deck */}
      <mesh position={[0, DECK + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[L - 2.4, B - 0.2]} />
        <meshStandardMaterial map={deck} roughness={0.9} />
      </mesh>
      {/* raised stern deck with gold windows */}
      <Box size={[2.2, 0.9, B]} position={[-L / 2 + 1.1, DECK + 0.45, 0]} color={hull} ink={6} />
      <Box size={[2.24, 0.16, B + 0.04]} position={[-L / 2 + 1.1, DECK + 0.95, 0]} color="#FFC928" ink={4} />
      {[-0.8, 0, 0.8].map((z) => (
        <Box key={z} size={[0.05, 0.35, 0.4]} position={[-L / 2 - 0.01, DECK + 0.4, z]} color="#FFE9A8" emissive="#FFC928" ink={3} />
      ))}
      {/* rails */}
      {[-1, 1].map((d) => (
        <Box key={d} size={[L - 3.2, 0.12, 0.12]} position={[-0.6, DECK + 0.55, d * (B / 2 - 0.06)]} color="#8B4A2B" ink={3} />
      ))}
      {[-1, 1].flatMap((d) => [-3.2, -1.8, -0.4, 1.0, 2.2].map((x) => <Box key={`${d}${x}`} size={[0.1, 0.55, 0.1]} position={[x, DECK + 0.27, d * (B / 2 - 0.06)]} color="#8B4A2B" ink={2} />))}
      {/* masts, yards and sails */}
      {[
        [1.4, 7.2, 2.6],
        [-1.6, 8.0, 3.0],
      ].map(([mx, mh, sw], i) => (
        <group key={i} position={[mx, DECK, 0]}>
          <Cyl r={0.12} r2={0.16} h={mh} position={[0, mh / 2, 0]} color="#8B4A2B" ink={4} seg={10} />
          {sails ? (
            [0, 1].map((k) => {
              const y0 = 2.2 + k * 2.6, w = sw - k * 0.6;
              const billow = 0.12 + 0.04 * Math.sin(frame / 15 + i);
              return (
                <group key={k}>
                  <Cyl r={0.06} h={w + 0.6} position={[0, y0 + 1.15, 0]} rotation={[Math.PI / 2, 0, 0]} color="#6B3A1E" ink={3} seg={8} />
                  <Box size={[0.04, 2.2, w]} position={[0.06 + billow, y0, 0]} color="#FFFFFF" map={sail} ink={4} />
                </group>
              );
            })
          ) : (
            <Cyl r={0.2} h={sw} position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]} color="#FFF3D6" ink={3} seg={10} />
          )}
          {i === 1 && (
            <mesh position={[0.6, mh + 0.25, 0]} rotation={[0, 0, Math.sin(frame / 9) * 0.05]}>
              <planeGeometry args={[1.2, 0.8]} />
              <meshStandardMaterial map={flagT} side={THREE.DoubleSide} />
            </mesh>
          )}
        </group>
      ))}
      {/* bowsprit */}
      <Cyl r={0.08} h={2.6} position={[L / 2 + 0.7, DECK + 0.6, 0]} rotation={[0, 0, -(Math.PI / 2 - 0.35)]} color="#8B4A2B" ink={3} seg={8} />
      {/* barrels: a few for colour, many for Rum Row */}
      {(barrels ? [-2.6, -1.9, -0.6, 0.1, 2.4, 3.0] : [2.6, 3.1]).map((x, i) => (
        <group key={i} position={[x, DECK, (i % 2 ? 0.7 : -0.6)]}>
          <Cyl r={0.3} r2={0.26} h={0.7} position={[0, 0.35, 0]} color={barrels ? "#B9733C" : i ? "#2D7FF9" : "#FFC928"} ink={4} seg={14} />
          <Cyl r={0.31} h={0.06} position={[0, 0.2, 0]} color="#2B2B2B" ink={0} seg={14} />
          <Cyl r={0.31} h={0.06} position={[0, 0.52, 0]} color="#2B2B2B" ink={0} seg={14} />
        </group>
      ))}
      {/* life ring on the stern rail */}
      <mesh position={[-L / 2 + 1.6, DECK + 1.25, -B / 2 - 0.02]}>
        <torusGeometry args={[0.3, 0.09, 10, 24]} />
        <meshStandardMaterial color="#FF8A1F" />
      </mesh>
    </group>
  );
};

/** A small 1920s coast-guard motor boat, bow +x. */
export const CoastGuardBoat: React.FC<{ position: P3; rotation?: P3; frame: number }> = ({ position, rotation = [0, 0, 0], frame }) => {
  const heave = Math.sin(frame / 13) * 0.05;
  const hullGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.6, -0.9);
    s.lineTo(1.4, -0.9);
    s.quadraticCurveTo(2.5, -0.4, 2.8, 0);
    s.quadraticCurveTo(2.5, 0.4, 1.4, 0.9);
    s.lineTo(-2.6, 0.9);
    s.lineTo(-2.6, -0.9);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.0, bevelEnabled: false, curveSegments: 8 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -0.35, 0);
    return g;
  }, []);
  return (
    <group position={[position[0], position[1] + heave, position[2]]} rotation={rotation}>
      <mesh geometry={hullGeo} castShadow>
        <meshStandardMaterial color="#F4F4F2" roughness={0.6} />
      </mesh>
      <Edges geometry={hullGeo} width={5} angle={30} />
      <Box size={[4.6, 0.18, 1.84]} position={[-0.3, 0.2, 0]} color="#24387D" ink={3} />
      <Box size={[1.4, 0.8, 1.2]} position={[-0.6, 1.05, 0]} color="#FFFFFF" ink={5} />
      <Box size={[1.5, 0.12, 1.3]} position={[-0.6, 1.5, 0]} color="#24387D" ink={4} />
      <Box size={[0.05, 0.35, 0.8]} position={[0.12, 1.1, 0]} color="#BFE6FF" ink={3} />
      <Cyl r={0.05} h={1.2} position={[-1.2, 2.0, 0]} color="#2B2B2B" ink={3} seg={6} />
    </group>
  );
};

// ---------------------------------------------------------------- 1702 study
/** A Dutch lawyer's study high above the sea: a big window, a desk, books, a candle and a globe. */
export const STUDY_Y = 10;
export const Study: React.FC<{ frame: number }> = ({ frame }) => {
  const wall = useMemo(() => plasterTexture("#F3E2C2", 7), []);
  const floor = useMemo(() => woodTexture({ base: "#B9733C", planks: 8, seed: 12, repeat: [2, 2] }), []);
  const y = STUDY_Y;
  const BZ = -1.5; // back wall
  const wx0 = -1.2, wx1 = 1.2, wy0 = y + 0.9, wy1 = y + 2.7;
  return (
    <group>
      {/* floor */}
      <mesh position={[0, y, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 6]} />
        <meshStandardMaterial map={floor} roughness={0.9} />
      </mesh>
      {/* back wall with a window hole (four boxes round it) */}
      <Box size={[8, wy0 - y, 0.3]} position={[0, (y + wy0) / 2, BZ]} map={wall} ink={5} />
      <Box size={[8, y + 6 - wy1, 0.3]} position={[0, (wy1 + y + 6) / 2, BZ]} map={wall} ink={5} />
      <Box size={[8.2, 0.3, 0.5]} position={[0, y + 3.4, BZ + 0.1]} color="#8B4A2B" ink={5} />
      <Box size={[4 + wx0, wy1 - wy0, 0.3]} position={[(-4 + wx0) / 2, (wy0 + wy1) / 2, BZ]} map={wall} ink={5} />
      <Box size={[4 - wx1, wy1 - wy0, 0.3]} position={[(4 + wx1) / 2, (wy0 + wy1) / 2, BZ]} map={wall} ink={5} />
      {/* window frame and cross */}
      <Box size={[wx1 - wx0 + 0.2, 0.12, 0.4]} position={[0, wy0, BZ]} color="#2D7FF9" ink={4} />
      <Box size={[wx1 - wx0 + 0.2, 0.12, 0.4]} position={[0, wy1, BZ]} color="#2D7FF9" ink={4} />
      <Box size={[0.1, wy1 - wy0, 0.12]} position={[0, (wy0 + wy1) / 2, BZ]} color="#2D7FF9" ink={3} />
      <Box size={[wx1 - wx0, 0.08, 0.12]} position={[0, (wy0 + wy1) / 2, BZ]} color="#2D7FF9" ink={3} />
      {/* side wall */}
      <Box size={[0.3, 6, 6]} position={[-4, y + 3, 1.4]} map={wall} ink={5} />
      {/* desk */}
      <Box size={[2.4, 0.12, 1.1]} position={[0.2, y + 0.8, -0.5]} color="#8B4A2B" ink={5} />
      {[-0.9, 1.3].map((x) => (
        <Box key={x} size={[0.12, 0.8, 0.9]} position={[x, y + 0.4, -0.5]} color="#6B3A1E" ink={4} />
      ))}
      {/* books, paper, inkpot, candle */}
      {[
        ["#F2363B", 0.22],
        ["#2BC46B", 0.18],
        ["#FFC928", 0.16],
      ].map(([c, h], i) => (
        <Box key={i} size={[0.5, h as number, 0.36]} position={[1.0, y + 0.86 + [0, 0.2, 0.37][i] + (h as number) / 2 - 0.0, -0.6]} color={c as string} ink={3} />
      ))}
      <Box size={[0.7, 0.01, 0.5]} position={[0.0, y + 0.87, -0.35]} color="#FFF8E6" ink={2} />
      <Cyl r={0.08} h={0.12} position={[-0.55, y + 0.92, -0.6]} color="#1E1E1E" ink={2} seg={10} />
      <Cyl r={0.05} h={0.3} position={[-0.75, y + 1.01, -0.75]} color="#FFF3D6" ink={2} seg={10} />
      <mesh position={[-0.75, y + 1.22 + Math.sin(frame / 3) * 0.01, -0.75]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshBasicMaterial color="#FFB02E" />
      </mesh>
      <pointLight position={[-0.75, y + 1.35, -0.6]} color="#FFC46B" intensity={3} distance={4} />
      {/* globe on a stand */}
      <group position={[2.6, y, -0.8]}>
        <Cyl r={0.05} h={0.9} position={[0, 0.45, 0]} color="#6B3A1E" ink={3} seg={8} />
        <mesh position={[0, 1.2, 0]} rotation={[0.3, frame / 40, 0]} castShadow>
          <sphereGeometry args={[0.35, 20, 14]} />
          <meshStandardMaterial color="#2D9BD6" roughness={0.7} />
        </mesh>
      </group>
      {/* a framed sea chart on the side wall */}
      <Box size={[0.05, 1.0, 1.4]} position={[-3.83, y + 2.0, 0.6]} color="#FFE9A8" ink={4} />
    </group>
  );
};
