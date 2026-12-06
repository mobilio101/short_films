# Sounds only this film uses, made from pure maths (noise, oscillators, simple filters): no samples.
# Run from my-film/:  python3 src/films/five-minutes/make-sounds.py  -> public/sfx/five-minutes/*.wav
# Shared sounds (slam, impact, puff, whoosh, tick, type, creak, click, roomtone, shimmer) come from scripts/make-sfx.mjs.
import os, wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "public", "sfx", "five-minutes")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(5)


def lowpass(x, cut):
    a = np.exp(-2 * np.pi * cut / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def write(name, x, gain=0.89):
    x = x / (np.max(np.abs(x)) or 1) * gain
    n = len(x)
    edge = np.minimum(1, np.minimum(np.arange(n), n - 1 - np.arange(n)) / 64)
    pcm = (np.clip(x * edge, -1, 1) * 32767).astype("<i2")
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(f"  {name}.wav {n / SR:.2f}s")


t = lambda sec: np.arange(int(sec * SR)) / SR

# rain on glass: soft filtered noise bed plus many tiny drops (short high pings)
d = 8.0
bed = lowpass(rng.standard_normal(int(d * SR)), 1800) - lowpass(rng.standard_normal(int(d * SR)), 300) * 0.5
drops = np.zeros(int(d * SR))
for _ in range(900):
    s = rng.integers(0, len(drops) - 2000)
    f = rng.uniform(2500, 6000)
    tt = t(0.02)
    drops[s:s + len(tt)] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 260) * rng.uniform(0.2, 1)
rain = bed * 0.6 + drops * 0.35
rain[-SR:] = rain[-SR:] * np.linspace(1, 0, SR) + rain[:SR] * np.linspace(0, 1, SR)  # loops smoothly
write("rain", rain, 0.7)

# morning bird: two short chirps, a sine sweeping down with a little vibrato
x = np.zeros(int(1.2 * SR))
for start, f0, f1 in [(0.05, 4200, 2900), (0.3, 4600, 3100), (0.75, 3900, 2600)]:
    tt = t(0.14)
    f = np.linspace(f0, f1, len(tt)) + 120 * np.sin(2 * np.pi * 40 * tt)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = int(start * SR)
    x[s:s + len(tt)] += np.sin(ph) * np.sin(np.pi * tt / 0.14) ** 2
write("bird", x, 0.6)

# kitchen timer crank: a quick run of small ratchet clicks
x = np.zeros(int(0.9 * SR))
for k in range(16):
    s = int((0.02 + k * 0.05) * SR)
    tt = t(0.012)
    x[s:s + len(tt)] += rng.standard_normal(len(tt)) * np.exp(-tt * 500) + np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 400) * 0.6
write("crank", lowpass(x, 5000), 0.8)

# timer ticking (lighter and faster than the wall clock)
x = np.zeros(int(2.0 * SR))
for k in range(10):
    s = int(k * 0.2 * SR)
    tt = t(0.008)
    x[s:s + len(tt)] += np.sin(2 * np.pi * 3200 * tt) * np.exp(-tt * 700)
write("timertick", x, 0.6)

# gentle timer ring: a small bell, two partials, softly repeated
x = np.zeros(int(1.6 * SR))
for k in range(4):
    s = int(k * 0.22 * SR)
    tt = t(0.9)
    tone = np.sin(2 * np.pi * 1760 * tt) + 0.4 * np.sin(2 * np.pi * 4410 * tt) * np.exp(-tt * 9)
    seg = tone * np.exp(-tt * 5) * (0.9 ** k)
    x[s:s + len(tt)] += seg[: len(x) - s]
write("ring", x, 0.7)

# drawer sliding: low rumbling friction, then a soft stop
tt = t(0.6)
x = lowpass(rng.standard_normal(len(tt)), 500) * np.sin(np.pi * np.minimum(tt / 0.5, 1)) ** 0.5
x[int(0.5 * SR):] *= np.exp(-(tt[int(0.5 * SR):] - 0.5) * 40)
write("drawer", x, 0.7)

# the scribble ball appearing: a low soft thump with a tiny wobble
tt = t(0.5)
x = np.sin(2 * np.pi * (70 + 40 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 9) + 0.15 * lowpass(rng.standard_normal(len(tt)), 400) * np.exp(-tt * 14)
write("thud", x, 0.8)
