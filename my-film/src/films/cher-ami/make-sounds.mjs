// Sounds made only for Cher Ami, from pure maths (no samples, no downloads).
// Lives in the film folder so the shared scripts/make-sfx.mjs stays untouched.
// Run from my-film/:  node src/films/cher-ami/make-sounds.mjs  -> public/sfx/ca-*.wav
import fs from "node:fs";
import path from "node:path";
import { Buffer } from "node:buffer";
import process from "node:process";
import { fileURLToPath } from "node:url";

const SR = 44100;
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "public", "sfx");
fs.mkdirSync(OUT, { recursive: true });

let seed = 1918;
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

// Wing flaps: short bursts of low band-passed noise, about 9 per second, fading out.
{
  const d = buf(1.2);
  const f = svf();
  for (let k = 0; k < 10; k++) {
    const at = Math.round((k / 9) * SR);
    const amp = 1 - k * 0.07;
    for (let i = 0; i < 0.07 * SR && at + i < d.length; i++) {
      const t = i / SR;
      d[at + i] += amp * f(white(), 700 + 400 * Math.sin(t * 60), 1.4).band * Math.sin(Math.PI * (t / 0.07));
    }
  }
  writeWav("ca-flap", d, 0.9);
}

// Falling shell: a whistle gliding down from 1400 Hz to 500 Hz, growing louder.
{
  const len = 1.3;
  const d = buf(len);
  let ph = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / SR;
    const fr = 1400 - 900 * (t / len);
    ph += (2 * Math.PI * fr) / SR;
    d[i] = (Math.sin(ph) + 0.04 * white()) * (0.25 + 0.75 * (t / len)) * Math.min(1, (len - t) * 30);
  }
  writeWav("ca-whistle", d, 0.6);
}

// Distant rifle crack: a sharp noise click with a short ringing tail and a low thump.
{
  const d = buf(0.6);
  const f = svf();
  let ph = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (90 * Math.exp(-t * 10) + 50)) / SR;
    d[i] = f(white(), 2600, 0.9).high * Math.exp(-t * 45) + 0.5 * Math.sin(ph) * Math.exp(-t * 14) + 0.15 * white() * Math.exp(-t * 8);
  }
  writeWav("ca-shot", d, 0.8);
}

// Pigeon coo: two soft low notes with a throaty wobble (a sine through a gentle tremolo).
{
  const d = buf(1.1);
  let ph = 0;
  const notes = [[0.0, 0.32, 330, 300], [0.42, 0.95, 360, 290]];
  for (let i = 0; i < d.length; i++) {
    const t = i / SR;
    for (const [a, b, f0, f1] of notes) {
      if (t < a || t > b) continue;
      const u = (t - a) / (b - a);
      ph += (2 * Math.PI * (f0 + (f1 - f0) * u)) / SR;
      const env = Math.sin(Math.PI * u) ** 0.7;
      const wob = 0.6 + 0.4 * Math.sin(2 * Math.PI * 28 * t);
      d[i] = env * wob * (Math.sin(ph) + 0.3 * Math.sin(2 * ph));
    }
  }
  writeWav("ca-coo", d, 0.7);
}

// Flight wind: a slowly swelling bed of low-passed noise (loops cleanly enough under the montage).
{
  const d = buf(4);
  const f = svf();
  for (let i = 0; i < d.length; i++) {
    const t = i / SR;
    const swell = 0.6 + 0.4 * Math.sin(2 * Math.PI * 0.5 * t);
    d[i] = f(white(), 380 + 200 * swell, 0.8).low * swell;
  }
  writeWav("ca-wind", d, 0.8);
}
