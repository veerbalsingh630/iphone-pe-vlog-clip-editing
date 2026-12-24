"""
THE UNKNOWN ERA - original sound design & score generator.

Everything here is synthesized from scratch (no samples, no copyrighted
music):

  public/music/dark-cinematic-score.wav   60 s score, D minor, rising to a
                                           climax, auto-ducked under narration
  public/sound-effects/*.wav              impacts, braams, whooshes, risers,
                                           glitches, servos, data chatter ...

Run:  tts/.venv/bin/python scripts/generate_sound_design.py
(needs numpy + scipy; the Kokoro venv already has them)
"""
from __future__ import annotations

import json
import os

import numpy as np
from scipy import signal
import soundfile as sf

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MUSIC_DIR = os.path.join(ROOT, "public", "music")
SFX_DIR = os.path.join(ROOT, "public", "sound-effects")
rng = np.random.default_rng(7)


# ----------------------------------------------------------------- helpers
def tt(seconds: float) -> np.ndarray:
    return np.arange(int(seconds * SR)) / SR


def note(name: str) -> float:
    names = {"C": -9, "C#": -8, "Db": -8, "D": -7, "D#": -6, "Eb": -6, "E": -5, "F": -4,
             "F#": -3, "Gb": -3, "G": -2, "G#": -1, "Ab": -1, "A": 0, "A#": 1, "Bb": 1, "B": 2}
    pitch, octave = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((names[pitch] + (octave - 4) * 12) / 12)


def lp(x, fc, order=2):
    sos = signal.butter(order, min(fc, SR / 2 - 100) / (SR / 2), "low", output="sos")
    return signal.sosfilt(sos, x, axis=0)


def hp(x, fc, order=2):
    sos = signal.butter(order, fc / (SR / 2), "high", output="sos")
    return signal.sosfilt(sos, x, axis=0)


def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], "band", output="sos")
    return signal.sosfilt(sos, x, axis=0)


def sweep_filter(x, fcs, kind="low", block=512, q_order=2):
    """Time-varying Butterworth filter (cutoff per block), mono."""
    out = np.zeros_like(x)
    zi = None
    n_blocks = int(np.ceil(len(x) / block))
    fcs = np.interp(np.linspace(0, 1, n_blocks), np.linspace(0, 1, len(fcs)), fcs)
    for b in range(n_blocks):
        fc = float(np.clip(fcs[b], 30, SR / 2 - 200))
        sos = signal.butter(q_order, fc / (SR / 2), kind, output="sos")
        if zi is None:
            zi = signal.sosfilt_zi(sos) * 0
        seg = x[b * block:(b + 1) * block]
        y, zi = signal.sosfilt(sos, seg, zi=zi)
        out[b * block:(b + 1) * block] = y
    return out


def saw(freq, t, detune_cents=0.0):
    f = freq * 2 ** (detune_cents / 1200)
    return signal.sawtooth(2 * np.pi * f * t + rng.uniform(0, 2 * np.pi))


def env_adsr(n, a, d, s, r, sr=SR):
    a, d, r = int(a * sr), int(d * sr), int(r * sr)
    sus = max(0, n - a - d - r)
    e = np.concatenate([
        np.linspace(0, 1, max(a, 1)),
        np.linspace(1, s, max(d, 1)),
        np.full(sus, s),
        np.linspace(s, 0, max(r, 1)),
    ])
    return np.pad(e, (0, max(0, n - len(e))))[:n]


def exp_decay(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def reverb_ir(seconds=3.0, damp=5000, predelay=0.012):
    n = int(seconds * SR)
    ir = np.zeros((n, 2))
    for ch in range(2):
        noise = rng.standard_normal(n)
        decay = np.exp(-6.9 * np.arange(n) / n)  # -60 dB at the end
        ir[:, ch] = lp(noise * decay, damp)
    ir[: int(predelay * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum(axis=0, keepdims=True))
    return ir


IR_HALL = None


def reverb(x, wet=0.3, seconds=3.0, damp=5000):
    global IR_HALL
    ir = reverb_ir(seconds, damp) if (seconds != 3.0 or damp != 5000) else (
        IR_HALL if IR_HALL is not None else reverb_ir())
    if IR_HALL is None and seconds == 3.0 and damp == 5000:
        IR_HALL = ir
    x = stereo(x)
    tail = len(ir)
    y = np.zeros((len(x) + tail - 1, 2))
    for ch in range(2):
        y[:, ch] = signal.fftconvolve(x[:, ch], ir[:, ch])
    dry = np.pad(x, ((0, tail - 1), (0, 0)))
    return dry * (1 - wet) + y * wet * 0.5


def stereo(x):
    return x if x.ndim == 2 else np.stack([x, x], axis=1)


def pan(x, p):
    """p in [-1, 1]"""
    x = x if x.ndim == 1 else x.mean(axis=1)
    l, r = np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)
    return np.stack([x * l, x * r], axis=1) * np.sqrt(2)


def widen(x, ms=9):
    x = stereo(x)
    d = int(ms / 1000 * SR)
    r = np.concatenate([np.zeros(d), x[:-d, 1]]) if d else x[:, 1]
    return np.stack([x[:, 0], r], axis=1)


def soft_clip(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


def normalize(x, peak=0.89):
    m = np.abs(x).max()
    return x / m * peak if m > 0 else x


def fade(x, fin=0.005, fout=0.05):
    x = x.copy()
    a, b = int(fin * SR), int(fout * SR)
    if a:
        x[:a] *= np.linspace(0, 1, a)[:, None] if x.ndim == 2 else np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)[:, None] if x.ndim == 2 else np.linspace(1, 0, b)
    return x


def write(path, x, peak=0.89):
    x = normalize(stereo(x), peak)
    sf.write(path, x.astype(np.float32), SR, subtype="PCM_16")


def place(buf, x, at):
    i = int(at * SR)
    x = stereo(x)
    end = min(len(buf), i + len(x))
    if end > i:
        buf[i:end] += x[: end - i]


# ----------------------------------------------------------------- SFX
def sfx_braam(seconds=4.0, root="D1"):
    t = tt(seconds)
    f0 = note(root)
    voices = []
    for mult, amp in [(1, 1.0), (2, 0.8), (3, 0.45), (1.5, 0.5), (4, 0.25)]:
        for c in (-9, 0, 8):
            voices.append(amp * saw(f0 * mult, t, c))
    x = np.sum(voices, axis=0) / 8
    cut = np.concatenate([np.linspace(2600, 380, int(0.9 * SR)), np.full(len(t) - int(0.9 * SR), 380)])
    x = sweep_filter(x, cut[::256], "low")
    x = soft_clip(x * 2.2, 1.6)
    e = env_adsr(len(t), 0.02, 0.4, 0.55, seconds - 0.5) * exp_decay(len(t), 2.2)
    sub = np.sin(2 * np.pi * f0 * t) * exp_decay(len(t), 1.6) * 0.9
    return widen(reverb(x * e + sub, 0.35), 11)


def sfx_impact(seconds=3.5, low=28, high=95):
    t = tt(seconds)
    f = low + (high - low) * np.exp(-t * 9)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * exp_decay(len(t), 0.9)
    click = lp(rng.standard_normal(len(t)), 3500) * exp_decay(len(t), 0.012) * 1.4
    crack = bp(rng.standard_normal(len(t)), 300, 2500) * exp_decay(len(t), 0.18) * 0.5
    x = soft_clip(body * 1.3 + click + crack, 1.3)
    return widen(reverb(x, 0.4, 3.5, 3000), 13)


def sfx_whoosh(seconds=0.9, lo=300, hi=6000, rise=True):
    t = tt(seconds)
    n = rng.standard_normal(len(t))
    shape = np.sin(np.pi * np.clip(t / seconds, 0, 1)) ** 1.6
    fcs = np.geomspace(lo, hi, 64) if rise else np.geomspace(hi, lo, 64)
    x = sweep_filter(n, fcs, "low") * shape
    x = hp(x, 120)
    l = x * np.linspace(1.2, 0.6, len(t))
    r = x * np.linspace(0.6, 1.2, len(t))
    return reverb(np.stack([l, r], axis=1), 0.18, 1.2)


def sfx_riser(seconds=2.5):
    t = tt(seconds)
    n = rng.standard_normal(len(t))
    fcs = np.geomspace(200, 9000, 128)
    x = sweep_filter(n, fcs, "low") * (t / seconds) ** 2.2
    f = 110 * 2 ** (3.0 * (t / seconds) ** 1.5)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / seconds) ** 2.5 * 0.35
    tone2 = np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * (t / seconds) ** 3 * 0.2
    x = x * 0.8 + tone + tone2
    x = fade(stereo(x), 0.01, 0.01)
    return widen(reverb(x, 0.25, 2.0), 7)


def sfx_reverse_swell(seconds=1.6):
    t = tt(seconds)
    n = bp(rng.standard_normal(len(t)), 200, 7000) * exp_decay(len(t), 0.5)
    ch = np.sin(2 * np.pi * note("D4") * t) * exp_decay(len(t), 0.7) * 0.4
    x = reverb(n * 0.6 + ch, 0.6, 2.0)[: len(t)]
    return fade(x[::-1], 0.02, 0.005)


def sfx_glitch(seconds=0.45, seed=1):
    g = np.random.default_rng(seed)
    n = int(seconds * SR)
    x = np.zeros(n)
    i = 0
    while i < n:
        seg = int(g.uniform(0.008, 0.05) * SR)
        kind = g.integers(0, 4)
        tt_ = np.arange(seg) / SR
        if kind == 0:
            s = signal.square(2 * np.pi * g.uniform(80, 1800) * tt_) * 0.5
        elif kind == 1:
            s = g.standard_normal(seg) * 0.6
        elif kind == 2:
            s = np.sin(2 * np.pi * g.uniform(900, 5000) * tt_) * 0.6
        else:
            s = np.zeros(seg)
        step = g.integers(1, 12)
        s = np.repeat(s[::step], step)[:seg]  # sample-rate crush
        s = np.round(s * 6) / 6  # bit crush
        x[i:i + seg] = s[: max(0, min(seg, n - i))]
        i += seg
    x = hp(x, 150) * env_adsr(n, 0.002, 0.05, 0.8, 0.05)
    return pan(x, float(g.uniform(-0.4, 0.4)))


def sfx_data_blips(seconds=2.2, seed=3, density=14):
    g = np.random.default_rng(seed)
    n = int(seconds * SR)
    x = np.zeros(n)
    for _ in range(int(seconds * density)):
        at = int(g.uniform(0, seconds - 0.1) * SR)
        dur = g.uniform(0.02, 0.09)
        tb = np.arange(int(dur * SR)) / SR
        fc = g.choice([880, 1320, 1760, 2093, 2637, 3136, 3520])
        mod = np.sin(2 * np.pi * fc * g.choice([0.5, 1.5, 2.0]) * tb) * g.uniform(0, 3)
        b = np.sin(2 * np.pi * fc * tb + mod) * exp_decay(len(tb), dur / 3)
        x[at:at + len(b)] += b * g.uniform(0.3, 0.8)
    chatter = bp(g.standard_normal(n), 2000, 6000) * 0.05 * (np.sin(2 * np.pi * 13 * np.arange(n) / SR) > 0.3)
    x = x + chatter
    return reverb(widen(x, 6), 0.2, 1.0)


def sfx_scanner(seconds=1.4):
    t = tt(seconds)
    f = 500 + 1800 * (0.5 - 0.5 * np.cos(2 * np.pi * t / seconds))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * t))
    x += 0.4 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
    x = x * env_adsr(len(t), 0.05, 0.1, 0.8, 0.3) * 0.5
    hum = np.sin(2 * np.pi * 120 * t) * 0.15 * env_adsr(len(t), 0.05, 0.1, 1, 0.2)
    return reverb(widen(x + hum, 4), 0.2, 1.0)


def sfx_servo(seconds=0.8, f0=420, f1=760, seed=5):
    g = np.random.default_rng(seed)
    t = tt(seconds)
    shape = np.sin(np.pi * t / seconds) ** 0.6
    f = f0 + (f1 - f0) * np.sin(np.pi * t / seconds)
    whine = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.35
    whine = bp(whine, 300, 4000)
    gear = signal.square(2 * np.pi * np.cumsum(f / 8) / SR) * 0.15
    grit = bp(g.standard_normal(len(t)), 1500, 6000) * 0.08
    x = (whine + gear + grit) * shape
    clunk = sfx_clank(0.25, seed=seed)[:, 0] * 0.6
    x[: len(clunk)] += clunk[: len(x)]
    return reverb(widen(x, 5), 0.15, 0.8)


def sfx_clank(seconds=0.9, seed=2):
    g = np.random.default_rng(seed)
    t = tt(seconds)
    partials = [(1.0, 1.0), (2.76, 0.6), (5.4, 0.4), (8.93, 0.25), (13.3, 0.15)]
    f0 = g.uniform(180, 320)
    x = sum(a * np.sin(2 * np.pi * f0 * m * t) * exp_decay(len(t), 0.25 / m ** 0.5) for m, a in partials)
    x += lp(g.standard_normal(len(t)), 4000) * exp_decay(len(t), 0.01)
    return reverb(x * 0.6, 0.3, 1.5)


def sfx_sparks(seconds=2.6, seed=9):
    g = np.random.default_rng(seed)
    n = int(seconds * SR)
    x = np.zeros(n)
    for _ in range(int(seconds * 90)):
        at = int(g.uniform(0, seconds - 0.02) * SR)
        ln = int(g.uniform(0.001, 0.008) * SR)
        x[at:at + ln] += g.standard_normal(ln) * g.uniform(0.2, 1.0)
    buzz = bp(g.standard_normal(n), 2500, 9000) * 0.12 * (0.5 + 0.5 * np.sin(2 * np.pi * 60 * np.arange(n) / SR))
    x = hp(x, 1200) + buzz
    return reverb(widen(x * env_adsr(n, 0.05, 0.2, 0.9, 0.4), 7), 0.2, 1.0)


def sfx_heartbeat(seconds=1.2):
    t = tt(seconds)
    def thump(at, amp):
        tb = tt(0.35)
        f = 40 + 50 * np.exp(-tb * 30)
        b = np.sin(2 * np.pi * np.cumsum(f) / SR) * exp_decay(len(tb), 0.08) * amp
        y = np.zeros(len(t))
        i = int(at * SR)
        y[i:i + len(b)] = b[: len(y) - i]
        return y
    x = thump(0.0, 1.0) + thump(0.28, 0.7)
    return stereo(lp(x, 400))


def sfx_eye_ignite(seconds=1.6):
    t = tt(seconds)
    f = 80 * 2 ** (5 * (t / seconds) ** 0.5)
    zap = np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / seconds) ** 0.5
    hum = (np.sin(2 * np.pi * 110 * t) + 0.5 * np.sin(2 * np.pi * 220 * t + 0.3) + 0.3 * signal.sawtooth(2 * np.pi * 55 * t))
    hum *= np.clip((t - 0.5) / 0.3, 0, 1)
    crackle = hp(rng.standard_normal(len(t)), 3000) * 0.15 * (rng.random(len(t)) > 0.995)
    x = (zap * 0.6 + hum * 0.35 + crackle) * env_adsr(len(t), 0.01, 0.2, 0.9, 0.4)
    return reverb(widen(x, 6), 0.3, 1.8)


def sfx_hum(seconds=4.0):
    t = tt(seconds)
    x = sum(np.sin(2 * np.pi * 60 * h * t + h) / h for h in range(1, 9))
    fans = lp(rng.standard_normal(len(t)), 900) * 0.6
    x = x * 0.25 + fans * 0.35
    x *= env_adsr(len(t), 0.4, 0.1, 1, 0.6)
    return widen(x, 12)


def sfx_shimmer(seconds=3.0):
    t = tt(seconds)
    freqs = [note("D5"), note("A5"), note("F6"), note("E6"), note("A6"), note("D7")]
    x = np.zeros(len(t))
    for i, f in enumerate(freqs):
        e = np.clip((t - i * 0.12) / 0.05, 0, 1) * np.exp(-np.clip(t - i * 0.12, 0, None) / 1.4)
        x += np.sin(2 * np.pi * f * t + i) * e * (1 + 0.3 * np.sin(2 * np.pi * 5 * t))
    return reverb(widen(x * 0.25, 8), 0.55, 3.0)


def sfx_city_ambience(seconds=7.5):
    t = tt(seconds)
    rumble = lp(rng.standard_normal(len(t)), 180) * 1.2
    rain = hp(rng.standard_normal(len(t)), 2500) * 0.18
    drops = np.zeros(len(t))
    for _ in range(400):
        i = int(rng.uniform(0, seconds - 0.01) * SR)
        ln = int(0.003 * SR)
        drops[i:i + ln] += rng.standard_normal(ln) * rng.uniform(0.05, 0.3)
    flyby_f = 140 + 60 * np.sin(2 * np.pi * t / seconds)
    flyby = signal.sawtooth(2 * np.pi * np.cumsum(flyby_f) / SR) * 0.06 * np.exp(-((t - 3.0) / 1.2) ** 2)
    x = rumble + rain + hp(drops, 1500) + lp(flyby, 1200)
    x *= env_adsr(len(t), 0.6, 0.1, 1, 1.0)
    return widen(x, 14)


def sfx_sub_drop(seconds=2.0):
    t = tt(seconds)
    f = 30 + 60 * np.exp(-t * 3)
    return stereo(np.sin(2 * np.pi * np.cumsum(f) / SR) * exp_decay(len(t), 0.7))


def sfx_tick(seconds=0.12):
    t = tt(seconds)
    x = np.sin(2 * np.pi * 2400 * t) * exp_decay(len(t), 0.006) + hp(rng.standard_normal(len(t)), 4000) * exp_decay(len(t), 0.003) * 0.6
    return stereo(x)


def sfx_type_on(seconds=1.0, seed=4):
    g = np.random.default_rng(seed)
    n = int(seconds * SR)
    x = np.zeros(n)
    k = 0.0
    while k < seconds - 0.05:
        i = int(k * SR)
        c = sfx_tick(0.04)[:, 0] * g.uniform(0.3, 0.7)
        x[i:i + len(c)] += c[: n - i]
        k += g.uniform(0.035, 0.07)
    return stereo(x)


# ----------------------------------------------------------------- score
def build_score(duration=60.0, speech=None):
    n = int(duration * SR)
    t = np.arange(n) / SR
    mix = np.zeros((n, 2))

    def intensity(x):
        pts = [(0, 0.35), (6.8, 0.45), (7, 0.5), (17.8, 0.6), (18, 0.7), (31.8, 0.85), (32, 0.4),
               (40, 0.45), (46.8, 0.7), (47, 0.75), (56.0, 1.0), (56.25, 0.08), (57.85, 0.08), (57.95, 0.85), (60, 0.5)]
        xs, ys = zip(*pts)
        return np.interp(x, xs, ys)

    I = intensity(t)

    # 1. sub drone on D
    sub = np.sin(2 * np.pi * note("D1") * t) * 0.55 + np.sin(2 * np.pi * note("D2") * t + 1) * 0.18
    sub *= (0.6 + 0.4 * I)
    mix += stereo(sub)

    # 2. chord pad (detuned saw stacks, filter follows intensity)
    chords = [
        (0.0, ["D2", "A2", "F3", "A3"]),
        (7.0, ["D2", "A2", "F3", "C4"]),
        (10.5, ["Bb1", "F2", "D3", "F3"]),
        (14.2, ["G1", "D2", "Bb2", "D3"]),
        (16.2, ["A1", "E2", "C#3", "E3"]),
        (18.0, ["D2", "A2", "F3", "A3"]),
        (21.5, ["Bb1", "F2", "D3", "F3"]),
        (25.0, ["G1", "D2", "Bb2", "D3"]),
        (28.5, ["A1", "E2", "C#3", "A3"]),
        (32.0, ["D2", "Eb3", "A3", "D4"]),
        (37.5, ["Eb2", "Bb2", "G3", "D4"]),
        (42.8, ["D2", "A2", "Eb3", "F3"]),
        (47.0, ["Bb1", "F2", "D3", "F3"]),
        (49.4, ["G1", "D2", "Bb2", "D3"]),
        (51.6, ["D2", "A2", "F3", "A3"]),
        (54.0, ["A1", "E2", "C#3", "E3"]),
        (56.25, []),
        (57.95, ["D1", "D2", "A2", "F3", "A3", "D4"]),
        (60.0, []),
    ]
    pad = np.zeros(n)
    for (start, notes), (end, _) in zip(chords[:-1], chords[1:]):
        if not notes:
            continue
        i0, i1 = int(start * SR), min(n, int((end + 1.2) * SR))
        seg_t = t[i0:i1] - start
        seg = np.zeros(i1 - i0)
        for nm in notes:
            for c in (-7, 0, 6):
                seg += saw(note(nm), seg_t, c)
        seg /= len(notes) * 3
        e = env_adsr(len(seg), 0.6 if start < 57 else 0.01, 0.3, 0.9, 1.2)
        pad[i0:i1] += seg * e
    cut = 280 + 2200 * I ** 1.6
    pad = sweep_filter(pad, cut[::512], "low")
    mix += widen(pad * 0.55, 14)

    # 3. pulse ostinato (D2 plucks), 8ths -> 16ths
    bpm = 96
    beat = 60 / bpm
    ost = np.zeros(n)
    pluck_t = tt(0.22)
    def pluck(freq):
        return lp(signal.sawtooth(2 * np.pi * freq * pluck_t), 900) * exp_decay(len(pluck_t), 0.06)
    sections = [(7.0, 18.0, 2, 0.35), (18.0, 32.0, 4, 0.6), (40.5, 46.9, 2, 0.35), (47.0, 56.2, 4, 0.75)]
    seq = ["D2", "D2", "F2", "D2", "A2", "D2", "C3", "D2"]
    for s0, s1, sub_div, amp in sections:
        step = beat / sub_div
        k = 0
        x = s0
        while x < s1 - 0.05:
            f = note(seq[k % len(seq)])
            p = pluck(f) * amp * (1.0 if k % sub_div == 0 else 0.6)
            i = int(x * SR)
            ost[i:i + len(p)] += p[: max(0, n - i)]
            k += 1
            x += step
    mix += pan(ost, -0.15) * 0.5 + pan(ost, 0.2) * 0.3

    # 4. percussion: taiko-like low hits + clock ticks
    def tom(amp=1.0):
        tb = tt(0.9)
        f = 55 + 80 * np.exp(-tb * 25)
        b = np.sin(2 * np.pi * np.cumsum(f) / SR) * exp_decay(len(tb), 0.25)
        b += lp(rng.standard_normal(len(tb)), 1200) * exp_decay(len(tb), 0.02) * 0.5
        return b * amp
    perc = np.zeros(n)
    for s0, s1 in [(18.0, 31.8), (47.0, 56.2)]:
        x = s0
        k = 0
        while x < s1:
            hit = tom(1.0 if k % 4 == 0 else 0.55)
            i = int(x * SR)
            perc[i:i + len(hit)] += hit[: max(0, n - i)]
            k += 1
            x += beat * (1 if k % 4 not in (3,) else 0.5)
    mix += reverb(perc * 0.55, 0.3, 2.5, 3000)[:n]
    ticks = np.zeros(n)
    x = 7.0
    while x < 18.0:
        tk = sfx_tick()[:, 0] * 0.25
        i = int(x * SR)
        ticks[i:i + len(tk)] += tk
        x += beat / 2
    mix += pan(ticks, 0.35)

    # 5. unsettling high strings (scene 4) and shimmer (scene 1)
    hs = np.zeros(n)
    for s0, s1, f_list in [(0.0, 7.0, ["D6", "A6"]), (32.0, 47.0, ["D5", "Eb5", "A5"]), (47.0, 56.2, ["D5", "F5", "A5"])]:
        i0, i1 = int(s0 * SR), int(s1 * SR)
        seg_t = t[i0:i1] - s0
        seg = np.zeros(i1 - i0)
        for j, nm in enumerate(f_list):
            vib = 1 + 0.004 * np.sin(2 * np.pi * (5.2 + j * 0.3) * seg_t)
            trem = 0.7 + 0.3 * np.sin(2 * np.pi * (7 + j) * seg_t)
            seg += np.sin(2 * np.pi * np.cumsum(note(nm) * vib) / SR) * trem
        swell = 0.5 - 0.5 * np.cos(2 * np.pi * np.clip(seg_t / (s1 - s0), 0, 1))
        hs[i0:i1] += seg * swell * env_adsr(len(seg), 1.0, 0.1, 1, 1.0)
    mix += reverb(widen(hs * 0.07, 9), 0.5)[:n]

    mix = soft_clip(mix * 0.9, 1.1)

    # 6. sidechain-style ducking under narration
    if speech:
        g = np.ones(n)
        for a, b in speech:
            i0, i1 = int(max(0, a - 0.12) * SR), int(min(duration, b + 0.25) * SR)
            g[i0:i1] = 0.55
        k = int(0.18 * SR)
        g = np.convolve(g, np.ones(k) / k, mode="same")
        mix *= g[:, None]

    # silence the final "question" gap except a breath of sub
    gap = (t > 56.25) & (t < 57.93)
    mix[gap] *= 0.25
    mix = fade(mix, 0.5, 0.4)
    return normalize(mix, 0.8)


def speech_spans():
    path = os.path.join(ROOT, "src", "data", "narration.json")
    if not os.path.exists(path):
        return None
    words = json.load(open(path))["words"]
    spans = []
    for w in words:
        if spans and w["start"] - spans[-1][1] < 0.35:
            spans[-1][1] = w["end"]
        else:
            spans.append([w["start"], w["end"]])
    return spans


def main():
    os.makedirs(MUSIC_DIR, exist_ok=True)
    os.makedirs(SFX_DIR, exist_ok=True)
    fx = {
        "braam": sfx_braam(),
        "braam-final": sfx_braam(5.5, "D1"),
        "impact": sfx_impact(),
        "impact-soft": sfx_impact(2.5, 34, 70),
        "whoosh": sfx_whoosh(),
        "whoosh-fast": sfx_whoosh(0.45, 500, 8000),
        "whoosh-down": sfx_whoosh(1.0, 200, 5000, rise=False),
        "riser": sfx_riser(),
        "riser-long": sfx_riser(4.0),
        "reverse-swell": sfx_reverse_swell(),
        "glitch": sfx_glitch(0.45, 1),
        "glitch-2": sfx_glitch(0.3, 2),
        "glitch-3": sfx_glitch(0.6, 3),
        "data-blips": sfx_data_blips(),
        "data-blips-2": sfx_data_blips(2.5, 8, 22),
        "scanner": sfx_scanner(),
        "servo": sfx_servo(),
        "servo-2": sfx_servo(1.1, 300, 620, 6),
        "servo-3": sfx_servo(0.6, 600, 980, 7),
        "clank": sfx_clank(),
        "sparks": sfx_sparks(),
        "heartbeat": sfx_heartbeat(),
        "eye-ignite": sfx_eye_ignite(),
        "hum": sfx_hum(),
        "shimmer": sfx_shimmer(),
        "city-ambience": sfx_city_ambience(),
        "sub-drop": sfx_sub_drop(),
        "type-on": sfx_type_on(),
    }
    for name, x in fx.items():
        write(os.path.join(SFX_DIR, f"{name}.wav"), x)
        print(f"sfx  {name:15s} {len(x) / SR:5.2f}s")
    score = build_score(60.0, speech_spans())
    sf.write(os.path.join(MUSIC_DIR, "dark-cinematic-score.wav"), score.astype(np.float32), SR, subtype="PCM_16")
    print("music dark-cinematic-score.wav 60.00s")


if __name__ == "__main__":
    main()
