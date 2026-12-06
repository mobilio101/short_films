// Sounds made only for The Dancing Plague, from pure maths (no samples, no downloads).
// Lives in the film folder so the shared scripts/make-sfx.mjs stays untouched.
// Run from my-film/:  node src/films/dancing-plague/make-sounds.mjs  -> public/sfx/dp-*.wav
import fs from "node:fs";
import path from "node:path";
import { Buffer } from "node:buffer";
import process from "node:process";
import { fileURLToPath } from "node:url";

const SR = 44100;
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "public", "sfx");
fs.mkdirSync(OUT, { recursive: true });

let seed = 1518;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const white = () => rnd() * 2 - 1;
const buf = (sec) => new Float32Array(Math.round(sec * SR));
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
const writeWav = (name, data, gain = 1) => {
  let peak = 0;
  for (const v of data) peak = Math.max(peak, Math.abs(v));
  const norm = peak > 0 ? (0.89 * gain) / peak : 0;
  const b = Buffer.alloc(44 + data.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + data.length * 2, 4); b.write("WAVE", 8);
  b.write("fmt ", 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(data.length * 2, 40);
  data.forEach((v, i) => {
    const edge = Math.min(1, i / 256, (data.length - 1 - i) / 256);
    b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * norm * edge)) * 32767), 44 + i * 2);
  });
  fs.writeFileSync(path.join(OUT, `${name}.wav`), b);
  process.stdout.write(`  ${name}.wav  ${(data.length / SR).toFixed(2)}s\n`);
};

// One drum hit: a low falling sine plus a burst of band-passed noise (the skin).
const addDrum = (d, at, amp = 1, pitch = 1) => {
  const f = svf();
  let ph = 0;
  const n = Math.round(0.35 * SR);
  for (let i = 0; i < n && at + i < d.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (70 + 90 * Math.exp(-t * 30)) * pitch) / SR;
    const body = Math.sin(ph) * Math.exp(-t * 9);
    const skin = f(white(), 900 * pitch, 1.2).band * Math.exp(-t * 28);
    d[at + i] += amp * (body * 0.9 + skin * 0.8);
  }
};
// One fife note: a breathy square-ish pipe tone with vibrato.
const addPipe = (d, at, hz, sec, amp = 1) => {
  const f = svf();
  let ph = 0;
  const n = Math.round(sec * SR);
  for (let i = 0; i < n && at + i < d.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * hz * (1 + 0.012 * Math.sin(t * 2 * Math.PI * 5.5))) / SR;
    const tone = Math.sin(ph) * 0.7 + Math.sin(ph * 2) * 0.22 + Math.sin(ph * 3) * 0.12;
    const breath = f(white(), hz * 2, 2).band * 0.15;
    const e = Math.min(1, t / 0.02) * Math.min(1, (sec - t) / 0.04);
    d[at + i] += amp * (tone + breath) * e;
  }
};

const sounds = {
  // A cheerful village tune, a little out of step: fife melody over a drum, 6 s.
  "dp-band"() {
    const d = buf(6.2);
    const beat = 0.36;
    const tune = [0, 2, 4, 2, 0, 4, 7, 7, 5, 4, 2, 4, 0, 2, -1, 0];
    const base = 587; // D5
    tune.forEach((st, i) => {
      const wobble = (rnd() - 0.5) * 0.05; // slightly wrong tempo
      addPipe(d, Math.round((i * beat + wobble + 0.05) * SR), base * Math.pow(2, st / 12), beat * 0.85, 0.5);
    });
    for (let i = 0; i < 17; i++) addDrum(d, Math.round((i * beat + (rnd() - 0.5) * 0.04) * SR), i % 4 === 0 ? 1 : 0.6);
    writeWav("dp-band", d, 0.9);
  },
  // One loud, wrong chord from the band (the punchline).
  "dp-chord"() {
    const d = buf(1.6);
    [392, 494, 587, 698].forEach((hz) => addPipe(d, 0, hz, 1.4, 0.35));
    addDrum(d, 0, 1.4, 0.9);
    addDrum(d, Math.round(0.02 * SR), 1, 1.3);
    writeWav("dp-chord", d, 0.95);
  },
  // Feet tapping on cobblestones: many short clicky knocks, uneven.
  "dp-feet"() {
    const d = buf(3);
    for (let k = 0; k < 26; k++) {
      const at = Math.round((k * 0.115 + rnd() * 0.04) * SR);
      const f = svf();
      const hz = 1200 + rnd() * 900;
      for (let i = 0; i < 0.06 * SR && at + i < d.length; i++) {
        const t = i / SR;
        d[at + i] += f(white(), hz, 3).band * Math.exp(-t * 90) * (0.6 + rnd() * 0.1) + Math.sin(t * 2 * Math.PI * 180) * Math.exp(-t * 60) * 0.4;
      }
    }
    writeWav("dp-feet", d, 0.8);
  },
  // Crowd murmur: low band-passed noise, slowly swelling (many voices, no words).
  "dp-crowd"() {
    const d = buf(4);
    const fs_ = [svf(), svf(), svf()];
    d.forEach((_, i) => {
      const t = i / SR;
      let v = 0;
      fs_.forEach((f, k) => {
        const swell = 0.6 + 0.4 * Math.sin(t * (1.3 + k * 0.7) + k);
        v += f(white(), 350 + k * 260 + 80 * Math.sin(t * (3 + k)), 4).band * swell;
      });
      d[i] = v;
    });
    writeWav("dp-crowd", d, 0.6);
  },
};

for (const [, make] of Object.entries(sounds)) make();
