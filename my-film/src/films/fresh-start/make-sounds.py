# Sounds only this film uses, made from pure maths (noise, oscillators, simple filters): no samples.
# Run from my-film/:  python3 src/films/fresh-start/make-sounds.py  -> public/sfx/fresh-start/*.wav
# Shared sounds (pop, whoosh, scribble, step, shimmer, puff, cricket, hum, roomtone) come from scripts/make-sfx.mjs.
import os, wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "public", "sfx", "fresh-start")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(14)


def lowpass(x, cut):
    a = np.exp(-2 * np.pi * cut / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def bandpass(x, lo, hi):
    return lowpass(x, hi) - lowpass(x, lo)


def write(name, x, gain=0.89):
    x = x / (np.max(np.abs(x)) or 1) * gain
    n = len(x)
    edge = np.minimum(1, np.minimum(np.arange(n), n - 1 - np.arange(n)) / 256)
    pcm = (np.clip(x * edge, -1, 1) * 32767).astype("<i2")
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(f"  {name}.wav {n / SR:.2f}s")


t = lambda sec: np.arange(int(sec * SR)) / SR

# fridge: low mains hum with a soft compressor rattle, loops
d = 6.0; tt = t(d)
hum = 0.5 * np.sin(2 * np.pi * 60 * tt) + 0.25 * np.sin(2 * np.pi * 120 * tt) + 0.1 * np.sin(2 * np.pi * 180 * tt)
hum *= 1 + 0.08 * np.sin(2 * np.pi * 0.5 * tt)
write("fridge", hum + 0.15 * lowpass(rng.standard_normal(len(tt)), 400), 0.5)

# night stream: band-limited noise that swells slowly, plus tiny bubbly blips, loops
d = 8.0; tt = t(d); n = len(tt)
bed = bandpass(rng.standard_normal(n), 250, 1600) * (0.7 + 0.3 * np.sin(2 * np.pi * tt / d))
blips = np.zeros(n)
for _ in range(160):
    s = rng.integers(0, n - 3000); f0 = rng.uniform(500, 1300); L = rng.integers(600, 2400)
    k = np.arange(L) / SR
    blips[s:s + L] += np.sin(2 * np.pi * (f0 + 2500 * k) * k) * np.exp(-k * 60) * rng.uniform(0.2, 0.6)
write("stream", bed + blips * 0.6, 0.6)

# chalk: scratchy band noise with stroke envelope (three strokes)
d = 1.6; tt = t(d); n = len(tt)
scr = bandpass(rng.standard_normal(n), 1800, 7000)
env = np.zeros(n)
for a, b in [(0.0, 0.45), (0.55, 1.0), (1.1, 1.55)]:
    m = (tt >= a) & (tt < b); ph = (tt[m] - a) / (b - a)
    env[m] = np.sin(np.pi * ph) ** 0.5 * (0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 37 * tt[m])))
write("chalk", scr * env, 0.7)

# box slide: cardboard friction, low noise sweep
d = 0.6; tt = t(d)
write("slide", lowpass(rng.standard_normal(len(tt)), 900) * np.sin(np.pi * tt / d) ** 0.7, 0.6)

# plop: a small thing landing in water
d = 0.35; tt = t(d)
f = 900 * np.exp(-tt * 9) + 200
plop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 14) + 0.3 * lowpass(rng.standard_normal(len(tt)), 2500) * np.exp(-tt * 30)
write("plop", plop, 0.7)
