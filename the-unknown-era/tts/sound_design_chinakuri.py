"""
Sound design + score for "चिनाकुरी: ज़मीन के नीचे का सच" (VEERBAL LODHI).
(Synth toolkit derived from tts/sound_design_degree.py; new beds, hits and score.)

Everything is synthesised here with numpy/scipy (no samples, no stock audio, no copyrighted music):
  * score   : restrained, dark score in D phrygian (low string-like pads, drones, a bansuri-like flute
              voice for the human moments, pulses and toms for tension) with strategic silences
  * ambience: one bed per shot from the shot list's `amb` tag (mine air and drips, deep rumble,
              colliery yard, night crickets and generators, fire, water, court room, village ...)
  * sfx     : transition sounds + per-shot hits (pick strikes, cage, explosions, sirens, bells ...)
Music and ambience are side-chain ducked under the Kokoro narration so the voice stays clear.

Inputs : src/chinakuri/data/cues.json (scripts/export-chinakuri-cues.tsx), src/chinakuri/data/voice-manifest.json,
         public/chinakuri/audio/ch*.wav (narration, for ducking)
Output : public/chinakuri/audio/bed.wav (44.1 kHz stereo, 16-bit)

usage: tts/.venv/bin/python tts/sound_design_chinakuri.py [--until SECONDS]
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
CUES = json.loads((ROOT / 'src/chinakuri/data/cues.json').read_text())
MAN = json.loads((ROOT / 'src/chinakuri/data/voice-manifest.json').read_text())
TOTAL = float(MAN['total'])
UNTIL = TOTAL
if '--until' in sys.argv:
    UNTIL = float(sys.argv[sys.argv.index('--until') + 1])
N = int(SR * TOTAL)
FPS = CUES['fps']

music = np.zeros((2, N), np.float32)
amb = np.zeros((2, N), np.float32)
sfx = np.zeros((2, N), np.float32)

RNG = np.random.default_rng(1234)


# ----------------------------------------------------------------------------- helpers
def secs(n):
    return np.arange(n, dtype=np.float32) / SR


def note(name):
    names = {'C': -9, 'C#': -8, 'Db': -8, 'D': -7, 'D#': -6, 'Eb': -6, 'E': -5, 'F': -4, 'F#': -3, 'Gb': -3, 'G': -2, 'G#': -1, 'Ab': -1, 'A': 0, 'A#': 1, 'Bb': 1, 'B': 2}
    p, o = (name[:-1], int(name[-1]))
    return 440.0 * 2 ** ((names[p] + (o - 4) * 12) / 12)


def chord(names):
    return [note(n) for n in names.split()]


def panlr(x, pan):
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)])


def add(buf, x, t0, gain=1.0, pan=0.0):
    if x.ndim == 1:
        x = panlr(x, pan)
    i0 = int(round(t0 * SR))
    if i0 >= N:
        return
    if i0 < 0:
        x = x[:, -i0:]
        i0 = 0
    n = min(x.shape[1], N - i0)
    buf[:, i0:i0 + n] += (x[:, :n] * gain).astype(np.float32)


def sos(kind, f, order=2):
    if isinstance(f, (list, tuple)):
        wn = [min(0.999, max(1e-4, v / (SR / 2))) for v in f]
    else:
        wn = min(0.999, max(1e-4, f / (SR / 2)))
    return signal.butter(order, wn, btype=kind, output='sos')


def filt(x, kind, f, order=2):
    return signal.sosfilt(sos(kind, f, order), x, axis=-1).astype(np.float32)


def white(n, seed=None):
    r = RNG if seed is None else np.random.default_rng(seed)
    return r.standard_normal(n).astype(np.float32)


def pink(n, seed=None):
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    y = signal.lfilter(b, a, white(n, seed)).astype(np.float32)
    return y / (np.std(y) + 1e-9)


def brown(n, seed=None):
    y = signal.lfilter([1], [1, -0.997], white(n, seed)).astype(np.float32)
    y -= signal.lfilter([1], [1, -0.9999], y)
    return y / (np.std(y) + 1e-9)


def osc(freq, n, kind='sine', phase=0.0):
    """freq: scalar or per-sample array"""
    if np.isscalar(freq):
        ph = 2 * np.pi * freq * secs(n) + phase
    else:
        ph = 2 * np.pi * np.cumsum(freq) / SR + phase
    if kind == 'sine':
        return np.sin(ph).astype(np.float32)
    if kind == 'tri':
        return (2 / np.pi * np.arcsin(np.sin(ph))).astype(np.float32)
    if kind == 'saw':  # band-limited-ish additive saw
        out = np.zeros(n, np.float32)
        for k in range(1, 12):
            out += np.sin(ph * k).astype(np.float32) / k
        return out * 0.6
    if kind == 'square':
        out = np.zeros(n, np.float32)
        for k in range(1, 12, 2):
            out += np.sin(ph * k).astype(np.float32) / k
        return out * 0.8
    raise ValueError(kind)


def env_adsr(n, a=0.01, d=0.1, s=0.7, r=0.2):
    t = secs(n)
    dur = n / SR
    e = np.ones(n, np.float32) * s
    ai = t < a
    e[ai] = t[ai] / max(a, 1e-4)
    di = (t >= a) & (t < a + d)
    e[di] = 1 - (1 - s) * (t[di] - a) / max(d, 1e-4)
    ri = t > dur - r
    e[ri] *= np.clip((dur - t[ri]) / max(r, 1e-4), 0, 1)
    return e


def fade(x, fi=0.05, fo=0.05):
    n = x.shape[-1]
    e = np.ones(n, np.float32)
    a = int(fi * SR)
    b = int(fo * SR)
    if a > 0:
        e[:a] = np.linspace(0, 1, a)
    if b > 0:
        e[-b:] = np.minimum(e[-b:], np.linspace(1, 0, b))
    return x * e


def sweep_filter(x, f0, f1, kind='bandpass', q=0.6, chunk=512):
    """time-varying filter by chunks (short sounds only)"""
    out = np.zeros_like(x)
    n = len(x)
    zi = None
    for i in range(0, n, chunk):
        k = i / max(1, n - 1)
        f = f0 * (f1 / f0) ** k
        if kind == 'bandpass':
            s = sos('bandpass', [f / (1 + q), f * (1 + q)])
        else:
            s = sos(kind, f)
        seg = x[i:i + chunk]
        if zi is None or zi.shape[0] != s.shape[0]:
            zi = np.zeros((s.shape[0], 2))
        y, zi = signal.sosfilt(s, seg, zi=zi)
        out[i:i + chunk] = y
    return out


# ----------------------------------------------------------------------------- instruments
def pad_voice(f, n, bright=1800, detune=0.004, vib=0.0025, seed=0, harm=7):
    t = secs(n)
    r = np.random.default_rng(seed)
    out = np.zeros(n, np.float32)
    for dt in (-detune, 0, detune):
        fm = f * (1 + dt) * (1 + vib * np.sin(2 * np.pi * (4.6 + r.random()) * t + r.random() * 6))
        ph = 2 * np.pi * np.cumsum(fm) / SR + r.random() * 6
        for h in range(1, harm + 1):
            out += (np.sin(ph * h) / h ** 1.25).astype(np.float32)
    out = filt(out, 'lowpass', bright, 2)
    return out / 3


def pad(chords, dur, start, end, gain=0.08, bright=1600, octave=1.0, att=1.8, rel=2.2, seed=0, pan_spread=0.5, buf=None):
    buf = music if buf is None else buf
    t = start
    i = 0
    while t < end - 0.05:
        c = chords[i % len(chords)]
        d = min(dur, end - t)
        n = int((d + rel) * SR)
        for k, f in enumerate(c):
            v = pad_voice(f * octave, n, bright, seed=seed + i * 7 + k)
            e = env_adsr(n, att, 0.5, 0.85, rel)
            pan = (k / max(1, len(c) - 1) - 0.5) * 2 * pan_spread
            add(buf, v * e, t, gain / np.sqrt(len(c)), pan)
        t += d
        i += 1


def pluck(f, dur=1.2, kind='piano', amp=1.0):
    n = int(dur * SR)
    t = secs(n)
    if kind == 'piano':
        x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 3.2)
    elif kind == 'bell':
        x = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 2.2)
    else:  # synth arp
        x = osc(f, n, 'tri') * np.exp(-t * 7)
    x = x.astype(np.float32)
    x[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
    return x * amp


def arp(notes, bpm, start, end, gain=0.05, kind='synth', step=0.25, echo=True, pan=0.0, accent=None):
    beat = 60 / bpm
    t = start
    i = 0
    while t < end:
        f = notes[i % len(notes)]
        x = pluck(f, 0.9 if kind != 'piano' else 2.0, kind)
        g = gain * (1.25 if accent and i % accent == 0 else 1.0)
        add(music, x, t, g, pan + 0.25 * np.sin(i * 0.9))
        if echo:
            add(music, x, t + beat * 0.75, g * 0.35, -pan - 0.4)
            add(music, x, t + beat * 1.5, g * 0.15, pan + 0.4)
        t += beat * step
        i += 1


def bass_pulse(freqs, bpm, start, end, gain=0.12, step=0.5, cutoff=420, decay=9.0, pattern=None):
    beat = 60 / bpm
    t = start
    i = 0
    while t < end:
        if pattern is None or pattern[i % len(pattern)]:
            f = freqs[(i // 8) % len(freqs)]
            n = int(beat * step * 1.6 * SR)
            x = osc(f, n, 'saw') * np.exp(-secs(n) * decay)
            x = filt(x, 'lowpass', cutoff, 2)
            add(music, x, t, gain)
        t += beat * step
        i += 1


def drone(f, start, end, gain=0.08, bright=600, wobble=0.08, seed=3, buf=None):
    buf = music if buf is None else buf
    n = int((end - start) * SR)
    if n <= 0:
        return
    t = secs(n)
    x = pad_voice(f, n, bright, detune=0.006, vib=0.001, seed=seed, harm=5)
    x += 0.6 * osc(f / 2, n, 'sine')
    x *= (1 + wobble * np.sin(2 * np.pi * 0.11 * t + seed)).astype(np.float32)
    x = fade(x, min(3, (end - start) / 3), min(3, (end - start) / 3))
    add(buf, x, start, gain, 0)


def tom(f0=90, dur=0.9, amp=1.0, noise_amt=0.35):
    n = int(dur * SR)
    t = secs(n)
    f = f0 * (1 + 1.6 * np.exp(-t / 0.03))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.28)
    nz = filt(white(n), 'lowpass', 900) * np.exp(-t / 0.05) * noise_amt
    return ((x + nz) * amp).astype(np.float32)


def toms(start, end, bpm, gain=0.18, pattern=(1, 0, 0, 1, 0, 0, 1, 0), f0=80):
    beat = 60 / bpm
    t = start
    i = 0
    while t < end:
        if pattern[i % len(pattern)]:
            add(music, tom(f0 * (1.0 if i % 8 else 0.8)), t, gain * (1.3 if i % 8 == 0 else 1), RNG.uniform(-0.3, 0.3))
        t += beat / 2
        i += 1


def ticks(start, end, bpm, gain=0.03, pan=0.3):
    beat = 60 / bpm
    t = start
    i = 0
    while t < end:
        n = int(0.03 * SR)
        x = filt(white(n), 'highpass', 4000) * np.exp(-secs(n) * 180) + 0.4 * osc(3200 if i % 2 else 2600, n) * np.exp(-secs(n) * 220)
        add(music, x, t, gain, pan if i % 2 else -pan)
        t += beat
        i += 1


def swell(start, dur, gain=0.12, f0=200, f1=6000, buf=None):
    buf = music if buf is None else buf
    n = int(dur * SR)
    x = sweep_filter(white(n), f0, f1, 'bandpass', 0.5)
    e = np.linspace(0, 1, n, dtype=np.float32) ** 2.2
    tone = osc(np.linspace(110, 440, n), n, 'saw') * 0.15
    add(buf, (x + filt(tone, 'lowpass', 2000)) * e, start, gain, 0)


# ----------------------------------------------------------------------------- sfx
def heartbeat():
    def thump(f0, dur, amp):
        n = int(dur * SR)
        t = secs(n)
        f = f0 * (1 + 0.6 * np.exp(-t / 0.02))
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09) * amp).astype(np.float32)

    a = thump(55, 0.35, 1.0)
    b = thump(48, 0.35, 0.7)
    out = np.zeros(int(0.7 * SR), np.float32)
    out[: len(a)] += a
    o = int(0.22 * SR)
    out[o:o + len(b)] += b
    return filt(out, 'lowpass', 180)


def boom(dur=4.0, f0=48, amp=1.0, crack=0.25):
    n = int(dur * SR)
    t = secs(n)
    f = f0 * (1 + 1.2 * np.exp(-t / 0.08))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 1.1)
    rumble = filt(brown(n), 'lowpass', 160) * np.exp(-t / 1.4) * 0.6
    ck = filt(white(n), 'highpass', 1500) * np.exp(-t / 0.03) * crack
    return ((x + rumble + ck) * amp).astype(np.float32)


def whoosh(dur=0.5, up=True, amp=1.0):
    n = int(dur * SR)
    x = sweep_filter(pink(n), 300 if up else 4000, 4000 if up else 300, 'bandpass', 0.7)
    t = np.linspace(0, 1, n, dtype=np.float32)
    e = np.clip(np.sin(np.pi * t), 0, 1) ** 1.5
    return x * e * amp


def glitch(dur=0.3, amp=1.0, seed=0):
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    out = np.zeros(n, np.float32)
    i = 0
    while i < n:
        seg = int(r.uniform(0.01, 0.05) * SR)
        kind = r.integers(0, 3)
        if kind == 0:
            s = osc(r.uniform(300, 3000), seg, 'square') * 0.5
        elif kind == 1:
            s = white(seg) * 0.6
            s = np.round(s * 4) / 4  # bit crush
        else:
            s = np.zeros(seg, np.float32)
        out[i:i + seg] = s[: max(0, min(seg, n - i))]
        i += seg
    return filt(out, 'bandpass', [200, 9000]) * amp


def riser(dur=1.6, amp=1.0):
    n = int(dur * SR)
    x = sweep_filter(white(n), 300, 9000, 'bandpass', 0.4)
    tone = osc(np.geomspace(80, 880, n), n, 'saw') * 0.2
    e = np.linspace(0, 1, n, dtype=np.float32) ** 2.5
    return (x + filt(tone, 'lowpass', 3000)) * e * amp


def slam():
    n = int(0.6 * SR)
    t = secs(n)
    thud = np.sin(2 * np.pi * 90 * t * (1 + 0.5 * np.exp(-t / 0.01))) * np.exp(-t / 0.07)
    knock = filt(white(n), 'bandpass', [400, 2500]) * np.exp(-t / 0.02) * 0.6
    return (thud + knock).astype(np.float32)


def cannon():
    b = boom(3.0, 55, 0.9, 0.5)
    return filt(b, 'lowpass', 1200)


def beep(f=1250, dur=0.12):
    n = int(dur * SR)
    return osc(f, n) * env_adsr(n, 0.005, 0.02, 0.8, 0.04)


def title_hit():
    n = int(5 * SR)
    t = secs(n)
    b = boom(5.0, 42, 1.0, 0.35)
    ring = (osc(220, n) + 0.5 * osc(331, n) + 0.3 * osc(587, n)) * np.exp(-t / 1.4) * 0.12
    return b + ring.astype(np.float32)


def _burst(dur, lo, hi, decay, amp=1.0, seed=None):
    n = int(dur * SR)
    return filt(white(n, seed), 'bandpass', [lo, hi]) * np.exp(-secs(n) * decay) * amp


def h_ping():
    x = pluck(note('A5'), 1.4, 'bell', 0.8)
    y = pluck(note('E6'), 1.0, 'bell', 0.3)
    x[: len(y)] += y
    return x


def h_stamp():
    x = tom(150, 0.35, 1.0, 0.6)
    b = _burst(0.08, 600, 4000, 60, 0.6)
    x[: len(b)] += b
    return x


def h_thud():
    return tom(70, 0.6, 1.0, 0.3)



def reverb(x, secs_=2.6, wet=0.22, seed=7, lp=5000):
    n = int(secs_ * SR)
    t = secs(n)
    r = np.random.default_rng(seed)
    out = np.empty_like(x)
    for c in range(2):
        ir = r.standard_normal(n).astype(np.float32) * np.exp(-t * 6.9 / secs_)
        ir = filt(ir, 'lowpass', lp)
        ir /= np.sqrt(np.sum(ir ** 2))
        out[c] = signal.oaconvolve(x[c], ir, mode='full')[: x.shape[1]].astype(np.float32)
    return x * (1 - wet) + out * wet * 1.8


def narration_env():
    """0..1 envelope of the narration on the timeline (100 Hz), for side-chain ducking"""
    rate = 100
    env = np.zeros(int(TOTAL * rate) + 1, np.float32)
    for ch in MAN['chapters']:
        x, sr = sf.read(ROOT / 'public' / ch['file'], dtype='float32')
        if x.ndim > 1:
            x = x.mean(axis=1)
        hop = sr // rate
        m = len(x) // hop
        rms = np.sqrt(np.mean(x[: m * hop].reshape(m, hop) ** 2, axis=1))
        i0 = int(round(ch['start'] * rate))
        n = min(m, len(env) - i0)
        env[i0:i0 + n] = np.maximum(env[i0:i0 + n], rms[:n])
    env = np.clip(env / (np.percentile(env[env > 0.001], 90) + 1e-9), 0, 1)
    # attack fast, release slow
    out = np.zeros_like(env)
    v = 0.0
    for i, e in enumerate(env):
        v = v + (e - v) * (0.6 if e > v else 0.04)
        out[i] = v
    return out, rate




# ============================================================================= Chinakuri sounds
def env_lin(n, a, r):
    e = np.ones(n, np.float32)
    na, nr = int(a * SR), int(r * SR)
    if na + nr > n:  # a short sound: shrink attack and release to fit
        k = n / max(1, na + nr)
        na, nr = int(na * k), int(nr * k)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def drip(seed=0):
    r = np.random.default_rng(seed)
    n = int(0.25 * SR)
    t = secs(n)
    f = r.uniform(900, 1700) * (1 + 0.8 * np.exp(-t / 0.01))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035)
    return x.astype(np.float32)


def creak(dur=1.4, seed=0):
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    t = secs(n)
    f0 = r.uniform(180, 320)
    stick = (np.sin(2 * np.pi * (14 + 10 * t) * t) > 0.2).astype(np.float32)
    x = filt(white(n, seed) * (0.3 + stick), 'bandpass', [f0, f0 * 2.6])
    x += 0.4 * osc(f0 * (1 + 0.15 * np.sin(2 * np.pi * 0.7 * t)), n, 'saw') * stick * 0.2
    return fade(x * np.sin(np.pi * t / dur), 0.05, 0.2)


def h_pick():
    n = int(1.2 * SR)
    t = secs(n)
    x = tom(260, 0.3, 0.8, 0.8)
    ring = (osc(2310, n) + 0.6 * osc(3480, n) + 0.4 * osc(5120, n)) * np.exp(-t / 0.18) * 0.25
    b = _burst(0.12, 1500, 7000, 40, 0.7)
    out = ring.astype(np.float32)
    out[: len(x)] += x
    out[: len(b)] += b
    return out


def h_spark():
    n = int(0.9 * SR)
    out = np.zeros(n, np.float32)
    r = np.random.default_rng(5)
    for _ in range(40):
        i = int(r.uniform(0, 0.6) * SR)
        b = _burst(0.01, 3000, 12000, 400, r.uniform(0.3, 1))
        out[i:i + len(b)] += b[: n - i]
    return out + h_pick()[:n] * 0.5


def h_cage():
    n = int(5 * SR)
    t = secs(n)
    gate = slam() * 1.2
    rope = filt(white(n, 3), 'bandpass', [400, 1200]) * (0.25 + 0.2 * np.sin(2 * np.pi * 7 * t)) * env_lin(n, 0.5, 1.5) * 0.4
    fall = sweep_filter(pink(n, 4), 1800, 200, 'bandpass', 0.6) * env_lin(n, 0.8, 1.2) * 0.6
    out = rope + fall
    out[: len(gate)] += gate
    return out.astype(np.float32)


def h_explosion():
    b = boom(6.0, 38, 1.0, 0.6)
    n = len(b)
    t = secs(n)
    debris = np.zeros(n, np.float32)
    r = np.random.default_rng(11)
    for _ in range(60):
        i = int(r.uniform(0.2, 3.5) * SR)
        x = _burst(0.05, 300, 4000, 60, r.uniform(0.1, 0.5))
        debris[i:i + len(x)] += x[: n - i]
    roar = filt(brown(n, 12), 'lowpass', 500) * np.exp(-t / 2.0) * 0.5
    return b + debris + roar


def h_boomfar():
    return filt(boom(4.0, 44, 0.9, 0.2), 'lowpass', 300) * 1.3


def h_rumble():
    n = int(3.5 * SR)
    return filt(brown(n, 21), 'lowpass', 90) * env_lin(n, 0.4, 1.8) * 1.4


def h_siren(dur=5.0):
    n = int(dur * SR)
    t = secs(n)
    f = 700 + 230 * np.sin(2 * np.pi * 0.45 * t)
    x = osc(f, n, 'square') * 0.25 + osc(f, n) * 0.5
    x = filt(x, 'lowpass', 2200) * env_lin(n, 0.8, 1.5)
    return x * 0.5


def h_rewind():
    n = int(2.6 * SR)
    t = secs(n)
    whir = osc(np.geomspace(1400, 90, n), n, 'saw') * 0.12
    nz = sweep_filter(white(n, 8), 6000, 300, 'bandpass', 0.6) * 0.6
    clicks = np.zeros(n, np.float32)
    p = 0.0
    while p < 2.4:
        i = int(p * SR)
        c = _burst(0.01, 2000, 8000, 300, 0.6)
        clicks[i:i + len(c)] += c[: n - i]
        p += 0.03 + 0.12 * (p / 2.4)
    return (filt(whir, 'lowpass', 2500) + nz + clicks) * env_lin(n, 0.1, 0.6)


def h_bell():
    x = pluck(note('A3'), 6.0, 'bell', 0.9)
    y = pluck(note('E4') * 1.004, 5.0, 'bell', 0.3)
    x[: len(y)] += y
    return x


def h_heartbeat():
    hb = heartbeat()
    out = np.zeros(int(4.2 * SR), np.float32)
    for k in range(4):
        i = int(k * 1.0 * SR)
        out[i:i + len(hb)] += hb * (1 - 0.15 * k)
    return out * 1.6


def h_card():
    x = tom(55, 1.2, 1.0, 0.2)
    b = pluck(note('D5'), 3.0, 'bell', 0.18)
    out = np.zeros(int(3 * SR), np.float32)
    out[: len(x)] += x
    out[: len(b)] += b
    return out


def h_wind(dur=4.0):
    n = int(dur * SR)
    t = secs(n)
    return sweep_filter(pink(n, 31), 300, 900, 'bandpass', 0.5) * np.sin(np.pi * t / dur) ** 1.5 * 0.8


def h_tick():
    n = int(0.08 * SR)
    return (osc(1900, n) * np.exp(-secs(n) * 90) + _burst(0.08, 3000, 9000, 160, 0.4)).astype(np.float32)


def chuff_train(dur=3.4, bpm=260):
    n = int(dur * SR)
    out = np.zeros(n, np.float32)
    beat = 60 / bpm
    p, k = 0.0, 0
    while p < dur - 0.3:
        i = int(p * SR)
        c = _burst(0.22, 200, 2400, 14, 0.7 if k % 2 == 0 else 0.45, seed=k)
        out[i:i + len(c)] += c[: n - i]
        p += beat
        k += 1
    m = int(1.4 * SR)
    tw = secs(m)
    whistle = (osc(740, m) + 0.6 * osc(880, m) + 0.3 * osc(1110, m)) * env_lin(m, 0.08, 0.5) * 0.15
    whistle += filt(white(m, 3), 'bandpass', [700, 1300]) * env_lin(m, 0.08, 0.5) * 0.08
    out[int(0.6 * SR):int(0.6 * SR) + m] += whistle[: n - int(0.6 * SR)]
    return out * env_lin(n, 0.3, 0.8)


def h_horn():
    n = int(3.0 * SR)
    x = osc(98, n, 'saw') + 0.7 * osc(147, n, 'saw')
    return filt(x, 'lowpass', 700) * env_lin(n, 0.25, 0.9) * 0.35


def h_winder(dur=5.0):
    n = int(dur * SR)
    t = secs(n)
    chug = filt(white(n, 41), 'bandpass', [80, 500]) * (0.4 + 0.6 * (np.sin(2 * np.pi * 3.2 * t) > 0.6)) * 0.5
    squeal = osc(2400 * (1 + 0.01 * np.sin(2 * np.pi * 5 * t)), n) * 0.03 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t))
    hum = osc(55, n) * 0.25 + osc(110, n) * 0.1
    return (chug + squeal + hum) * env_lin(n, 0.6, 1.2)


def h_fan(dur=4.5, slow=False):
    n = int(dur * SR)
    t = secs(n)
    rate = 3.0 if not slow else np.maximum(0.2, 3.0 * (1 - t / dur))
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(rate, (n,))) / SR
    x = filt(pink(n, 51), 'bandpass', [150, 1800]) * (0.55 + 0.45 * np.sin(ph))
    hum = osc((110 if not slow else 110 * np.maximum(0.25, 1 - t / dur)), n) * 0.12
    return (x * 0.6 + hum) * env_lin(n, 0.5, 0.8)


def h_fanstop():
    x = h_fan(4.5, slow=True)
    c = slam()
    x[int(3.8 * SR):int(3.8 * SR) + len(c)] += c[: len(x) - int(3.8 * SR)] * 0.7
    return x


def h_alarm():
    out = np.zeros(int(2.2 * SR), np.float32)
    for k in range(7):
        b = beep(2600, 0.14)
        i = int(k * 0.3 * SR)
        out[i:i + len(b)] += b
    return out * 0.6


def h_hiss(dur=4.0):
    n = int(dur * SR)
    t = secs(n)
    return filt(white(n, 61), 'highpass', 2500) * np.sin(np.pi * t / dur) * 0.35


def h_outburst():
    n = int(3.0 * SR)
    t = secs(n)
    rise = filt(white(n, 62), 'bandpass', [800, 7000]) * (t / 3.0) ** 2 * 0.7
    out = rise + h_rumble()[:n] * 0.6
    th = tom(45, 1.2, 1.0, 0.4)
    i = int(2.2 * SR)
    out[i:i + len(th)] += th[: n - i]
    return out


def h_fireroar(dur=5.0):
    n = int(dur * SR)
    t = secs(n)
    roar = filt(brown(n, 71), 'lowpass', 600) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.8 * t))
    crackle = np.zeros(n, np.float32)
    r = np.random.default_rng(72)
    for _ in range(int(dur * 40)):
        i = int(r.uniform(0, dur - 0.05) * SR)
        c = _burst(0.006, 2000, 9000, 600, r.uniform(0.1, 0.7))
        crackle[i:i + len(c)] += c[: n - i]
    return (roar * 0.8 + crackle * 0.6) * env_lin(n, 0.2, 1.5)


def h_rush():
    n = int(3.2 * SR)
    return whoosh(3.2, True, 1.0) * 1.2 + h_rumble()[:n] * 0.6


def h_bellalarm():
    out = np.zeros(int(4.5 * SR), np.float32)
    k = 0
    p = 0.0
    while p < 4.0:
        b = pluck(note('C6') * (1 + 0.003 * (k % 2)), 0.5, 'bell', 0.5)
        i = int(p * SR)
        out[i:i + len(b)] += b[: len(out) - i]
        p += 0.11
        k += 1
    return filt(out, 'bandpass', [400, 5000]) * env_lin(len(out), 0.05, 1.0)


def h_debris():
    n = int(2.8 * SR)
    out = np.zeros(n, np.float32)
    r = np.random.default_rng(81)
    for _ in range(26):
        i = int(r.uniform(0, 2.2) * SR)
        x = tom(r.uniform(60, 140), 0.4, r.uniform(0.2, 0.6), 0.6)
        out[i:i + len(x)] += x[: n - i]
    gravel = filt(white(n, 82), 'bandpass', [600, 5000]) * env_lin(n, 0.05, 1.5) * 0.15
    return out + gravel


def h_steps():
    out = np.zeros(int(5.0 * SR), np.float32)
    for k in range(8):
        x = _burst(0.09, 300, 3500, 45, 0.6, seed=k) + tom(110, 0.1, 0.3, 0.2)[: int(0.09 * SR)]
        i = int((0.2 + k * 0.58) * SR)
        out[i:i + len(x)] += x[: len(out) - i]
    return out


def h_breath():
    n = int(5.0 * SR)
    t = secs(n)
    cyc = np.sin(2 * np.pi * t / 2.5)
    x = filt(white(n, 91), 'bandpass', [500, 3000]) * np.clip(cyc, 0, 1) ** 1.5 * 0.4
    x += filt(white(n, 92), 'bandpass', [250, 1500]) * np.clip(-cyc, 0, 1) ** 1.5 * 0.3
    for k in range(2):
        c = _burst(0.02, 1500, 6000, 200, 0.4)
        i = int((1.25 + k * 2.5) * SR)
        x[i:i + len(c)] += c
    return x


def h_water(dur=5.0):
    n = int(dur * SR)
    t = secs(n)
    x = filt(pink(n, 101), 'bandpass', [300, 2600]) * (0.6 + 0.4 * filt(white(n, 102), 'lowpass', 8) * 3)
    return x * env_lin(n, 0.6, 1.5) * 0.6


def h_pump(dur=5.0):
    n = int(dur * SR)
    t = secs(n)
    x = filt(white(n, 111), 'bandpass', [60, 400]) * (0.4 + 0.6 * (np.sin(2 * np.pi * 1.6 * t) > 0.3)) * 0.6 + osc(48, n) * 0.2
    return x * env_lin(n, 0.5, 1.0)


def h_drone():
    n = int(8 * SR)
    t = secs(n)
    x = osc(36.7, n) * 0.6 + pad_voice(73.4, n, 400, seed=5, harm=4) * 0.5
    return x * env_lin(n, 3.0, 3.0)


HITS = {
    'drone': (h_drone, 0.35),
    'cage': (h_cage, 0.32),
    'pick': (h_pick, 0.22),
    'spark': (h_spark, 0.3),
    'hit': (lambda: boom(3.0, 46, 0.8, 0.2), 0.45),
    'boom': (h_explosion, 1.05),
    'boomFar': (h_boomfar, 0.6),
    'rumble': (h_rumble, 0.4),
    'siren': (h_siren, 0.12),
    'whoosh': (lambda: whoosh(0.9, True, 1.0), 0.2),
    'rewind': (h_rewind, 0.22),
    'bell': (h_bell, 0.16),
    'heartbeat': (h_heartbeat, 0.35),
    'title': (title_hit, 0.65),
    'card': (h_card, 0.22),
    'wind': (h_wind, 0.2),
    'tick': (h_tick, 0.12),
    'train': (chuff_train, 0.2),
    'horn': (h_horn, 0.18),
    'winder': (h_winder, 0.2),
    'fan': (h_fan, 0.2),
    'air': (lambda: h_wind(3.0), 0.15),
    'alarm': (h_alarm, 0.12),
    'creak': (lambda: creak(1.6, 3), 0.18),
    'hiss': (h_hiss, 0.15),
    'outburst': (h_outburst, 0.65),
    'fireRoar': (h_fireroar, 0.3),
    'rush': (h_rush, 0.5),
    'fanStop': (h_fanstop, 0.22),
    'bellAlarm': (h_bellalarm, 0.12),
    'debris': (h_debris, 0.3),
    'steps': (h_steps, 0.2),
    'breath': (h_breath, 0.22),
    'thud': (h_thud, 0.35),
    'water': (h_water, 0.25),
    'stamp': (h_stamp, 0.3),
    'pump': (h_pump, 0.2),
}


# ----------------------------------------------------------------------------- ambience beds
def scatter(buf_n, fn, rate, seed, gain=1.0, pan=0.6):
    """add one-shot sounds at random times (Poisson, `rate` per second) into a stereo bed"""
    r = np.random.default_rng(seed)
    out = np.zeros((2, buf_n), np.float32)
    p = r.exponential(1 / rate)
    k = 0
    while p < buf_n / SR - 0.3:
        x = fn(seed + k)
        x = panlr(x, r.uniform(-pan, pan))
        i = int(p * SR)
        m = min(x.shape[1], buf_n - i)
        out[:, i:i + m] += x[:, :m] * gain * r.uniform(0.4, 1.0)
        p += r.exponential(1 / rate)
        k += 1
    return out


def bed(tag, dur, seed):
    n = int(dur * SR)
    t = secs(n)
    st = lambda x, w=0.0: np.stack([x, np.roll(x, int(0.011 * SR)) * (1 - w) + x * w])  # cheap width
    if tag == 'mine':
        x = st(filt(brown(n, seed), 'lowpass', 120) * 0.9 + filt(pink(n, seed + 1), 'bandpass', [700, 2600]) * 0.08)
        x += scatter(n, drip, 0.6, seed + 2, 0.18)
        x += scatter(n, lambda s: creak(1.2, s), 0.08, seed + 3, 0.25)
        return x
    if tag == 'deep':
        x = osc(36.7, n) * 0.5 + filt(brown(n, seed), 'lowpass', 80) * 0.9
        x *= (1 + 0.25 * np.sin(2 * np.pi * 0.07 * t)).astype(np.float32)
        return st(x) + scatter(n, drip, 0.25, seed + 2, 0.12)
    if tag in ('surface58', 'history'):
        wind = filt(pink(n, seed), 'lowpass', 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.05 * t + seed))
        x = st(wind * 0.5)
        if tag == 'surface58':
            x += scatter(n, lambda s: _burst(0.25, 150, 1500, 12, 0.5, seed=s), 0.5, seed + 4, 0.25)  # distant engine chuffs
            x += scatter(n, lambda s: slam(), 0.07, seed + 5, 0.12)
        else:
            crackle = np.zeros(n, np.float32)
            r = np.random.default_rng(seed)
            for _ in range(int(dur * 6)):
                i = int(r.uniform(0, max(0.01, dur - 0.01)) * SR)
                crackle[i:i + 30] += r.uniform(-0.4, 0.4)
            x += st(filt(crackle, 'highpass', 1500) * 0.6 + filt(white(n, seed + 9), 'highpass', 5000) * 0.02)
        return x
    if tag in ('night26', 'surface26'):
        hum = osc(50, n) * 0.18 + osc(100, n) * 0.08 + filt(pink(n, seed), 'lowpass', 300) * 0.4
        x = st(hum)
        if tag == 'night26':
            chirp = osc(4300, n) * (np.sin(2 * np.pi * 28 * t) > 0.3) * (np.sin(2 * np.pi * 0.9 * t + seed) > 0.4) * 0.02
            x += st(chirp.astype(np.float32), 0.5)
        else:
            x += st(filt(pink(n, seed + 2), 'lowpass', 600) * 0.3)
        return x
    if tag == 'fire':
        return st(h_fireroar(dur) * 0.8 + filt(brown(n, seed), 'lowpass', 90) * 0.5)
    if tag == 'water':
        return st(h_water(dur) * 0.9 + osc(48, n) * 0.1) + scatter(n, drip, 1.5, seed + 2, 0.2)
    if tag in ('court', 'room'):
        tone = filt(pink(n, seed), 'lowpass', 400) * 0.25
        x = st(tone)
        if tag == 'court':
            murmur = filt(white(n, seed + 3), 'bandpass', [300, 1100]) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t)) * 0.06
            x += st(murmur, 0.4)
        else:
            x += scatter(n, lambda s: h_tick() * 0.6, 1.0, seed + 6, 0.5, pan=0.1)
        return x
    if tag == 'village':
        wind = filt(pink(n, seed), 'lowpass', 900) * 0.25
        x = st(wind)
        bird = lambda s: (osc(np.linspace(2800, 3600, int(0.12 * SR)) * (1 + 0.1 * (s % 3)), int(0.12 * SR)) * env_lin(int(0.12 * SR), 0.01, 0.06) * 0.3)
        x += scatter(n, bird, 0.8, seed + 7, 0.15)
        return x
    if tag in ('void', 'memorial', 'map'):
        x = osc(55, n) * 0.12 + filt(pink(n, seed), 'lowpass', 250) * 0.15
        return st(x)
    return np.zeros((2, n), np.float32)


AMB_GAIN = {'mine': 0.2, 'deep': 0.22, 'surface58': 0.16, 'history': 0.12, 'surface26': 0.12, 'night26': 0.13, 'fire': 0.22, 'water': 0.2, 'court': 0.12, 'room': 0.1, 'village': 0.13, 'void': 0.08, 'memorial': 0.06, 'map': 0.07}


def build_ambience_and_sfx():
    shots = CUES['shots']
    for i, s in enumerate(shots):
        t0 = s['at'] / FPS
        t1 = (shots[i + 1]['at'] / FPS) if i + 1 < len(shots) else TOTAL
        if t0 > UNTIL:
            break
        tag = s['amb']
        if tag and tag in AMB_GAIN and t1 > t0:
            z = bed(tag, t1 - t0 + 0.4, seed=1000 + i)
            z = np.stack([fade(z[0], 0.2, 0.35), fade(z[1], 0.2, 0.35)])
            add(amb, z, t0 - 0.1, AMB_GAIN[tag])
        tr = s['tr']
        if tr in ('whip', 'whipL'):
            add(sfx, whoosh(0.45, True, 1.0), t0 - 0.25, 0.2, -0.4 if tr == 'whip' else 0.4)
        elif tr == 'flash':
            add(sfx, boom(2.0, 70, 0.7, 0.6), t0, 0.2)
        elif tr == 'dip':
            add(sfx, whoosh(0.9, False, 0.8), t0 - 0.5, 0.06)
        elif tr == 'wipe':
            add(sfx, whoosh(0.5, True, 0.8), t0 - 0.25, 0.14, 0.3)
        for at, kind in s['hits']:
            if kind in HITS:
                fn, g = HITS[kind]
                add(sfx, fn(), t0 + at / FPS, g, RNG.uniform(-0.15, 0.15))


# ----------------------------------------------------------------------------- the score
REF = json.loads((ROOT / 'src/chinakuri/data/timing-ref.json').read_text())['durations']


def _sent(id_):
    for ch in MAN['chapters']:
        for s in ch['sentences']:
            if s['id'] == id_:
                return ch['start'] + s['s'], ch['start'] + s['e']
    raise KeyError(id_)


def S(id_, plus=0.0):
    """time a sentence starts, plus an offset; an offset into the sentence is scaled from the reference
    narration's length of it to the current one, so it lands on about the same word"""
    a, b = _sent(id_)
    ref, cur = REF.get(id_, b - a), b - a
    if plus > 0:
        plus = plus * cur / ref if plus <= ref else cur + (plus - ref)
    return a + plus


def E(id_, plus=0.0):
    """time a sentence ends, plus an offset (scaled like S's when it reaches back into the sentence)"""
    a, b = _sent(id_)
    ref, cur = REF.get(id_, b - a), b - a
    if plus < 0 and -plus <= ref:
        plus = plus * cur / ref
    return b + plus


def CH(id_):
    for ch in MAN['chapters']:
        if ch['id'] == id_:
            return ch['start'], ch['start'] + ch['duration']
    raise KeyError(id_)


def flute_note(f, dur, amp=1.0, seed=0):
    """bansuri-like voice: soft sine with a little 2nd/3rd harmonic, breath noise and delayed vibrato"""
    n = int((dur + 0.4) * SR)
    t = secs(n)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.35) / 0.4, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    x = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    breath = filt(white(n, seed), 'bandpass', [f * 0.9, f * 2.5]) * 0.12
    e = env_adsr(n, 0.12, 0.2, 0.85, 0.35)
    return ((x + breath) * e * amp).astype(np.float32)


def melody(phrase, start, gain=0.07, octave=1.0, pan=0.15):
    """phrase: list of (note name or None for rest, beats); one beat = 0.6 s"""
    t = start
    for i, (nm, beats) in enumerate(phrase):
        d = beats * 0.6
        if nm:
            x = flute_note(note(nm) * octave, d, 1.0, seed=i)
            add(music, x, t, gain, pan)
        t += d
    return t


THEME_A = [('A4', 1), ('G4', 0.5), ('F4', 0.5), ('Eb4', 1.5), ('D4', 2.5), (None, 0.5), ('F4', 1), ('G4', 0.5), ('A4', 0.5), ('Bb4', 1), ('A4', 3)]
THEME_B = [('D5', 1.5), ('C5', 0.5), ('Bb4', 1), ('A4', 1), ('G4', 1), ('A4', 0.5), ('Bb4', 0.5), ('A4', 1.5), ('G4', 0.5), ('F4', 1), ('Eb4', 1), ('D4', 3)]

DM = [chord('D2 A2 D3 F3'), chord('Bb1 F2 Bb2 D3'), chord('G1 D2 G2 Bb2'), chord('A1 E2 A2 C#3')]
DARK = [chord('D2 A2 Eb3'), chord('D2 Ab2 D3'), chord('C2 G2 Eb3'), chord('D2 A2 D3')]
WARM = [chord('D2 A2 D3 F3'), chord('F2 C3 F3 A3'), chord('Bb1 F2 Bb2 D3'), chord('C2 G2 C3 E3')]


def silence_music(a, b, ramp=0.25):
    """strategic silence: fade the score out at a and keep it silent until b"""
    i0, i1 = int(a * SR), int(b * SR)
    r = int(ramp * SR)
    i0 = max(0, i0)
    music[:, i0:i0 + r] *= np.linspace(1, 0, r, dtype=np.float32)
    music[:, i0 + r:i1] = 0


def build_score():
    T = TOTAL
    # ── hook
    drone(note('D1'), 0.0, S('h6', -0.4), 0.09, bright=300)
    pad(DARK, 6.0, S('h3'), S('h6', -0.4), 0.05, bright=700)
    bass_pulse([note('D1')], 62, S('h4'), S('h6', -0.5), 0.06, step=1.0, cutoff=200, decay=6)
    bass_pulse([note('D1')], 96, S('h6', 2.5), S('h7', 6.3), 0.08, step=0.5, cutoff=260)
    swell(S('h7', 3.6), 3.0, 0.08)
    pad(DM, 5.0, S('h9'), S('h11'), 0.06, bright=1000)
    melody(THEME_A[:5], S('h10', 10.0), 0.05)
    drone(note('D2'), S('h11'), E('h14', 1.0), 0.05, bright=500)
    pad(DARK, 5.0, S('h12'), E('h14', 1.0), 0.04, bright=600)
    # title
    pad([chord('D2 A2 D3 F3 A3')], 7.0, E('h14', 0.3), CH('ch2')[0] - 0.2, 0.08, bright=1400)
    melody(THEME_A[:5], E('h14', 1.5), 0.06)

    # ── ch2 history: warmer, plucked arps
    a, b = CH('ch2')
    pad(WARM, 6.0, a + 0.2, b, 0.05, bright=1300)
    arp([note(n) for n in 'D4 A4 F4 A4 D5 A4 F4 A4'.split()], 70, S('b4'), S('b10'), 0.025, kind='piano', step=0.5)
    toms(S('b10'), S('b11'), 140, 0.08, pattern=(1, 0, 1, 0, 1, 0, 1, 1), f0=90)
    arp([note(n) for n in 'D4 F4 A4 C5'.split()], 84, S('b11'), b, 0.022, kind='piano', step=0.5)

    # ── ch3 life inside
    a, b = CH('ch3')
    drone(note('D1'), a + 0.2, S('l7'), 0.06, bright=320)
    bass_pulse([note('D1'), note('C1')], 80, S('l2'), S('l7'), 0.05, step=1.0, cutoff=240)
    pad(DM, 6.0, S('l3'), S('l7'), 0.04, bright=900)
    pad(DARK, 5.0, S('l7'), S('l14'), 0.05, bright=700)
    ticks(S('l9'), S('l11'), 96, 0.02)
    silence_music(S('l10', 4.0), S('l11', -0.2))
    pad(WARM, 5.0, S('l14'), b + 1.0, 0.045, bright=1100)
    melody(THEME_A, S('l14', 0.5), 0.05)

    # ── ch4 before: slow rising tension
    a, b = CH('ch4')
    drone(note('D1'), a + 0.2, b + 2.0, 0.07, bright=300)
    pad(DARK, 7.0, S('p4'), b + 2.0, 0.05, bright=600)
    ticks(S('p5'), S('p9'), 60, 0.018)
    ticks(S('p9'), b, 84, 0.022)
    swell(b - 2.5, 3.5, 0.08)

    # ── ch5 disaster
    a, b = CH('ch5')
    bass_pulse([note('D1')], 100, S('d2'), S('d6'), 0.08, step=0.5, cutoff=300)
    toms(S('d4'), S('d6', -0.2), 100, 0.1, pattern=(1, 0, 0, 1, 0, 0, 1, 0), f0=70)
    pad(DARK, 4.0, S('d2'), S('d6', -0.2), 0.05, bright=900)
    swell(S('d6', -2.6), 2.4, 0.1)
    silence_music(S('d6', -0.15), S('d8'))
    drone(note('D1'), S('d8'), S('d11'), 0.08, bright=400)
    pad(DARK, 5.0, S('d9'), S('d11'), 0.05, bright=600)
    pad(DM, 6.0, S('d12', -0.5), b + 2.5, 0.06, bright=1000)
    melody(THEME_B[:8], S('d12'), 0.055)

    # ── ch6 survival: sparse, heartbeat-low, then silence
    a, b = CH('ch6')
    drone(note('D1'), a + 0.2, S('s8'), 0.06, bright=260)
    bass_pulse([note('D1')], 58, S('s1'), S('s8'), 0.05, step=1.0, cutoff=160, decay=5)
    pad(DARK, 7.0, S('s5'), S('s8'), 0.035, bright=500)
    add(music, pluck(note('D3'), 6.0, 'piano', 0.5), S('s11', 0.3), 0.06)

    # ── ch7 rescue
    a, b = CH('ch7')
    arp([note(n) for n in 'D3 D3 F3 D3 Eb3 D3 C3 D3'.split()], 90, S('r1'), S('r5'), 0.04, kind='synth', step=0.5, echo=False)
    toms(S('r2'), S('r5'), 90, 0.07, pattern=(1, 0, 0, 0, 1, 0, 1, 0), f0=75)
    pad(DM, 4.0, S('r1'), S('r5'), 0.04, bright=900)
    pad(DARK, 5.0, S('r5'), S('r8'), 0.06, bright=700)
    pad(DM, 6.0, S('r8'), b + 2.0, 0.045, bright=1000)
    melody(THEME_A, S('r8', 0.3), 0.05)

    # ── ch8 human cost
    a, b = CH('ch8')
    pad(DM, 6.5, a + 0.2, b + 1.0, 0.05, bright=1000)
    arp([note(n) for n in 'D4 F4 A4 F4'.split()], 60, S('c5'), S('c8'), 0.02, kind='piano', step=1.0)
    melody(THEME_B, S('c6'), 0.045)
    bass_pulse([note('D1'), note('F1')], 76, S('c8'), S('c10'), 0.04, step=1.0, cutoff=240)

    # ── ch9 investigation
    a, b = CH('ch9')
    drone(note('D1'), a + 0.2, S('q15'), 0.05, bright=300)
    ticks(S('q1'), S('q8'), 72, 0.016)
    pad(DARK, 6.0, S('q1'), S('q8'), 0.035, bright=700)
    pad(WARM, 6.0, S('q8'), S('q15'), 0.045, bright=1200)
    silence_music(S('q15', 1.2), b + 1.0)

    # ── ch10: 2026, then the long build to the end
    a, b = CH('ch10')
    drone(note('D1'), a + 0.2, S('f14'), 0.07, bright=300)
    bass_pulse([note('D1')], 84, S('f2'), S('f3', 4.0), 0.05, step=1.0, cutoff=220)
    silence_music(S('f3', 3.9), S('f4'))
    pad(DARK, 6.0, S('f4'), S('f14'), 0.04, bright=700)
    ticks(S('f8'), S('f13'), 66, 0.014)
    pad(DM, 5.0, S('f14'), S('f18'), 0.05, bright=1100)
    melody(THEME_A, S('f16'), 0.05)
    pad(WARM, 5.5, S('f18'), S('f21'), 0.065, bright=1500)
    toms(S('f19'), S('f21'), 76, 0.09, pattern=(1, 0, 0, 0, 1, 0, 0, 0), f0=70)
    melody(THEME_B, S('f19', 1.0), 0.06)
    pad([chord('D2 A2 D3 F3 A3')], 10.0, S('f21'), T, 0.06, bright=1400)
    melody(THEME_A[:5], S('f23', 1.0), 0.055)


def main():
    print('score...')
    build_score()
    print('ambience + sfx...')
    build_ambience_and_sfx()
    print('reverb...')
    m = reverb(music, 3.6, 0.32)
    s = reverb(sfx, 2.4, 0.2, seed=9)
    a = amb
    env, rate = narration_env()
    k = np.interp(np.arange(N) / SR, np.arange(len(env)) / rate, env).astype(np.float32)
    mix = m * (1 - 0.7 * k) * 0.9 + a * (1 - 0.45 * k) + s * (1 - 0.35 * k) * 0.95
    mix = np.tanh(mix * 1.3) / 1.3
    peak = float(np.max(np.abs(mix)))
    if peak > 0.89:
        mix *= 0.89 / peak
    out = ROOT / 'public/chinakuri/audio/bed.wav'
    n = int(min(UNTIL, TOTAL) * SR)
    sf.write(out, mix[:, :n].T, SR, subtype='PCM_16')
    print('wrote', out, f'{n / SR:.1f}s peak {peak:.2f}')


if __name__ == '__main__':
    main()
