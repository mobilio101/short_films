// Sounds for "The Window Tax", generated from pure maths (noise, oscillators, filters): no samples,
// no downloads. Writes public/sfx/wt_*.wav. Run from my-film/: node src/films/window-tax/make-sfx.mjs
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const OUT = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "..", "..", "public", "sfx");
let seed = 1696;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0), seed / 4294967296);
const white = () => rnd() * 2 - 1;
const buf = (s) => new Float32Array(Math.round(s * SR));
const svf = () => {
  let low = 0, band = 0;
  return (x, cutoff, q = 0.7) => {
    const f = 2 * Math.sin((Math.PI * Math.min(cutoff, SR / 6)) / SR);
    low += f * band;
    const high = x - low - (1 / q) * band;
    band += f * high;
    return { low, band, high };
  };
};
const write = (name, d, gain = 1, loop = false) => {
  let peak = 0;
  for (const v of d) peak = Math.max(peak, Math.abs(v));
  const k = peak ? (0.89 * gain) / peak : 0;
  const b = Buffer.alloc(44 + d.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + d.length * 2, 4); b.write("WAVE", 8);
  b.write("fmt ", 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(d.length * 2, 40);
  d.forEach((v, i) => {
    const edge = loop ? 1 : Math.min(1, i / 64, (d.length - 1 - i) / 64);
    b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * k * edge)) * 32767), 44 + i * 2);
  });
  fs.writeFileSync(path.join(OUT, `${name}.wav`), b);
  console.log(`  ${name}.wav ${(d.length / SR).toFixed(2)}s`);
};

// Trowel scraping across a brick: band-passed noise with a gritty wobble.
{
  const d = buf(0.45), f = svf();
  d.forEach((_, i) => {
    const t = i / SR;
    const e = Math.min(1, t / 0.03) * Math.exp(-Math.max(0, t - 0.25) / 0.06);
    const grit = 0.6 + 0.4 * Math.sin(t * 2 * Math.PI * 38) * (rnd() > 0.3 ? 1 : 0.2);
    d[i] = f(white() * grit, 2600 + 900 * Math.sin(t * 9), 3).band * e;
  });
  write("wt_scrape", d, 0.9);
}
// A brick set down: low thud plus a short click of grit.
{
  const d = buf(0.35), f = svf();
  let ph = 0;
  d.forEach((_, i) => {
    const t = i / SR;
    ph += (2 * Math.PI * (120 * Math.exp(-t * 18) + 70)) / SR;
    const body = Math.sin(ph) * Math.exp(-t / 0.07);
    const grit = f(white(), 1800, 1.2).band * Math.exp(-t / 0.015);
    d[i] = body + grit * 0.7;
  });
  write("wt_thunk", d, 0.95);
}
// Wet mortar slapped on: a soft low-passed splat.
{
  const d = buf(0.3), f = svf();
  d.forEach((_, i) => {
    const t = i / SR;
    const e = Math.min(1, t / 0.004) * Math.exp(-t / 0.06);
    d[i] = f(white(), 900 - t * 1500, 1.5).low * e;
  });
  write("wt_slap", d, 0.85);
}
// Fire crackle (loop): warm rumble with random pops.
{
  const d = buf(4), f = svf(), g = svf();
  let pop = 0, pf = 0;
  d.forEach((_, i) => {
    if (rnd() < 0.0009) (pop = 1), (pf = 1500 + rnd() * 3000);
    pop *= 0.996;
    const roar = f(white(), 300, 0.6).low * 0.6;
    d[i] = roar + g(white(), pf, 2).band * pop * 1.6;
  });
  write("wt_fire", d, 0.7, true);
}
// Street air (loop): soft wind with a distant cart rumble.
{
  const d = buf(6), f = svf(), g = svf();
  d.forEach((_, i) => {
    const t = i / SR;
    const gust = 0.55 + 0.45 * Math.sin((t / 6) * 2 * Math.PI) ** 2;
    const wind = f(white(), 500 + 300 * gust, 0.8).band * gust;
    const cart = g(white(), 90, 0.9).low * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 3)) * 0.6;
    d[i] = wind + cart;
  });
  write("wt_street", d, 0.6, true);
}
