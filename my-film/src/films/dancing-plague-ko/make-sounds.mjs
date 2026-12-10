// Sounds made only for 춤 전염병 (역사 한 방울), from pure maths (no samples, no downloads).
// Lives in the film folder so the shared scripts/make-sfx.mjs stays untouched.
// Run from my-film/:  node src/films/dancing-plague-ko/make-sounds.mjs  -> public/sfx/dpk-*.wav
import fs from "node:fs";
import path from "node:path";
import { Buffer } from "node:buffer";
import process from "node:process";
import { fileURLToPath } from "node:url";

const SR = 44100;
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "public", "sfx");
fs.mkdirSync(OUT, { recursive: true });

let seed = 913;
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

// A frame drum (tabor): a short pitched thump plus a dry slap.
const tabor = (d, at, amp = 1) => {
  const f = svf();
  let ph = 0;
  for (let i = 0; i < 0.3 * SR && at + i < d.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * (110 + 60 * Math.exp(-t * 40))) / SR;
    d[at + i] += amp * (Math.sin(ph) * Math.exp(-t * 14) + f(white(), 1400, 1.5).band * Math.exp(-t * 45) * 0.9);
  }
};
// A shawm-like reed note: odd harmonics, a little buzz, slow attack.
const reed = (d, at, hz, sec, amp = 1) => {
  let ph = 0;
  for (let i = 0; i < sec * SR && at + i < d.length; i++) {
    const t = i / SR;
    ph += (2 * Math.PI * hz * (1 + 0.008 * Math.sin(t * 2 * Math.PI * 6))) / SR;
    const env = Math.min(1, t / 0.03) * Math.min(1, (sec - t) / 0.05);
    const tone = Math.sin(ph) * 0.6 + Math.sin(ph * 3) * 0.3 + Math.sin(ph * 5) * 0.15 + white() * 0.03;
    d[at + i] += amp * env * tone;
  }
};

// dpk-band: a 4-second loop, drum on every beat, reed tune in a minor mode (D dorian).
{
  const d = buf(4);
  const bpm = 132, beat = 60 / bpm;
  for (let b = 0; b * beat < 4; b++) tabor(d, Math.round(b * beat * SR), b % 2 ? 0.6 : 1);
  const tune = [294, 349, 392, 440, 392, 349, 330, 294, 294, 440, 392, 349, 330, 294];
  tune.forEach((hz, i) => reed(d, Math.round(i * (beat / 2) * 2 * SR * 0.5 + 0.02 * SR), hz, beat * 0.45, 0.45));
  writeWav("dpk-band", d, 0.9);
}

// dpk-feet: shuffling, stamping feet on stone (one second; loop it).
{
  const d = buf(1);
  const f = svf();
  for (let k = 0; k < 7; k++) {
    const at = Math.round((k / 7 + rnd() * 0.04) * SR);
    for (let i = 0; i < 0.12 * SR && at + i < d.length; i++) {
      const t = i / SR;
      d[at + i] += f(white(), 500 + 300 * rnd(), 0.9).band * Math.exp(-t * 35) * (0.6 + 0.4 * rnd());
    }
  }
  writeWav("dpk-feet", d, 0.7);
}

// dpk-crowd: many feet and a low murmur (three seconds; loop it).
{
  const d = buf(3);
  const f = svf(), g = svf();
  for (let i = 0; i < d.length; i++) {
    const t = i / SR;
    const murmur = g(white(), 350 + 120 * Math.sin(t * 3.1), 0.8).band * (0.5 + 0.3 * Math.sin(t * 5.3) + 0.2 * Math.sin(t * 7.9));
    d[i] += murmur * 0.6;
  }
  for (let k = 0; k < 60; k++) {
    const at = Math.round(rnd() * (d.length - 0.1 * SR));
    for (let i = 0; i < 0.08 * SR; i++) d[at + i] += f(white(), 600, 1).band * Math.exp(-(i / SR) * 50) * 0.5;
  }
  writeWav("dpk-crowd", d, 0.7);
}

// dpk-bubble: a hot drop bubbling (two seconds).
{
  const d = buf(2);
  for (let k = 0; k < 14; k++) {
    const at = Math.round(rnd() * 1.8 * SR);
    const hz = 300 + rnd() * 500;
    let ph = 0;
    for (let i = 0; i < 0.09 * SR; i++) {
      const t = i / SR;
      ph += (2 * Math.PI * hz * (1 + t * 12)) / SR;
      d[at + i] += Math.sin(ph) * Math.exp(-t * 40) * 0.6;
    }
  }
  writeWav("dpk-bubble", d, 0.6);
}
