"""
Sound design + score for "America vs China: The Secret War for AI Supremacy" (THE UNKNOWN ERA).
(Derived from tts/sound_design_aiwar.py; same synth toolkit and beds, a new score for 10 chapters.)

Everything is synthesised here with numpy/scipy (no samples, no stock audio):
  * score   : per-chapter cinematic music (string-like pads, bass ostinati, arps, toms,
              risers) that follows the narration's emotional arc and builds to the ending
  * ambience: one bed per shot from the shot list's `amb` tag (command-room hum + radar
              beeps + radio squelch, ocean, wind, rain, aircraft, armour, servers, ...)
  * sfx     : transition whooshes/glitches/impacts + per-shot hits (heartbeat, boom, ...)
Music and ambience are side-chain ducked under the Kokoro narration so the voice stays clear.

Inputs : src/aiwar/data/cues.json (scripts/build-cues.sh), src/aiwar/data/voice-manifest.json,
         public/aiwar/audio/*.wav (narration, for ducking)
Output : public/aiwar/audio/score.wav (44.1 kHz stereo, 16-bit)

usage: tts/.venv/bin/python tts/sound_design_aiwar.py [--until SECONDS]
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
CUES = json.loads((ROOT / 'src/aiwar/data/cues.json').read_text())
MAN = json.loads((ROOT / 'src/aiwar/data/voice-manifest.json').read_text())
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


def h_pen():
    n = int(0.9 * SR)
    t = secs(n)
    return filt(white(n), 'bandpass', [1800, 6000]) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * t))) * env_adsr(n, 0.02, 0.1, 0.7, 0.2) * 0.35


def h_crowd(dur, swell_=True):
    n = int(dur * SR)
    t = secs(n)
    x = filt(pink(n), 'bandpass', [400, 3200]) * (0.7 + 0.3 * np.sin(2 * np.pi * 5.3 * t) ** 2)
    e = np.minimum(1, t / 0.3) * np.exp(-np.maximum(0, t - dur * 0.5) * 2.2) if swell_ else 1
    return (x * e).astype(np.float32)


def h_cheer():
    x = h_crowd(2.8)
    for k in RNG.uniform(0.2, 1.6, 3):
        m = int(0.5 * SR)
        w = osc(np.linspace(2200, 3000, m), m) * env_adsr(m, 0.05, 0.1, 0.6, 0.2) * 0.15
        i = int(k * SR)
        x[i:i + m] += w[: len(x) - i]
    return x


def h_applause():
    n = int(3.0 * SR)
    x = np.zeros(n, np.float32)
    for k in RNG.uniform(0, 2.8, 900):
        i = int(k * SR)
        c = _burst(0.015, 900, 5000, 300, RNG.uniform(0.3, 1.0))
        x[i:i + len(c)] += c[: n - i]
    t = secs(n)
    return x * np.minimum(1, t / 0.2) * np.exp(-np.maximum(0, t - 1.8) * 2.5) * 0.5


def h_snip():
    n = int(0.25 * SR)
    x = np.zeros(n, np.float32)
    for k in (0.0, 0.09):
        c = _burst(0.03, 2500, 9000, 150, 0.9)
        i = int(k * SR)
        x[i:i + len(c)] += c
    return x


def h_lock():
    n = int(0.6 * SR)
    x = np.zeros(n, np.float32)
    for k in (0.0, 0.07):
        c = _burst(0.02, 1500, 6000, 200, 1.0)
        i = int(k * SR)
        x[i:i + len(c)] += c
    t = secs(n)
    x += np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 18) * 0.2
    return x.astype(np.float32)


def h_thunder():
    x = boom(4.5, 38, 1.0, 0.7)
    n = len(x)
    cr = filt(white(n), 'bandpass', [200, 1600]) * np.exp(-secs(n) * 1.6) * (np.abs(filt(white(n), 'lowpass', 12)) * 3)
    return (x + cr * 0.4).astype(np.float32)


def h_jet():
    n = int(2.6 * SR)
    t = secs(n)
    x = filt(brown(n), 'lowpass', 900) * 0.8 + filt(white(n), 'bandpass', [1500, 4000]) * 0.15
    return (x * np.sin(np.pi * t / 2.6) ** 2).astype(np.float32)


def h_typing():
    n = int(1.8 * SR)
    x = np.zeros(n, np.float32)
    for k in np.cumsum(RNG.uniform(0.05, 0.14, 20)):
        if k > 1.7:
            break
        c = _burst(0.02, 1500, 6000, 250, RNG.uniform(0.5, 1.0))
        i = int(k * SR)
        x[i:i + len(c)] += c
    return x


def h_flip():
    return _burst(0.18, 1200, 7000, 25, 0.7)


def h_paper():
    n = int(0.6 * SR)
    t = secs(n)
    return filt(white(n), 'bandpass', [900, 6000]) * env_adsr(n, 0.05, 0.15, 0.5, 0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * 0.5


def h_marker():
    n = int(0.7 * SR)
    t = secs(n)
    return (filt(white(n), 'bandpass', [2500, 5000]) * 0.3 + osc(2400 + 200 * np.sin(2 * np.pi * 11 * t), n) * 0.04) * env_adsr(n, 0.02, 0.1, 0.8, 0.1)


def h_boot():
    x = np.zeros(int(1.6 * SR), np.float32)
    for i, nm in enumerate(('C5', 'E5', 'G5', 'C6')):
        p = pluck(note(nm), 1.2, 'bell', 0.5)
        j = int(i * 0.09 * SR)
        x[j:j + len(p)] += p[: len(x) - j]
    return x


def h_gavel():
    x = tom(240, 0.3, 1.0, 0.8)
    b = _burst(0.03, 1000, 5000, 120, 0.8)
    x[: len(b)] += b
    return x


def h_crack():
    n = int(0.7 * SR)
    x = np.zeros(n, np.float32)
    for k in np.cumsum(RNG.uniform(0.005, 0.04, 30)):
        if k > 0.6:
            break
        c = _burst(0.01, 2500, 10000, 300, RNG.uniform(0.3, 1.0))
        i = int(k * SR)
        x[i:i + len(c)] += c[: n - i]
    return x


def h_crash():
    x = boom(2.6, 50, 0.9, 0.7)
    g = glitch(0.3, seed=7)
    x[: len(g)] += g * 0.6
    return x


def h_lever():
    x = tom(110, 0.35, 0.9, 0.5)
    b = _burst(0.04, 800, 4000, 90, 0.6)
    x[: len(b)] += b
    return x


def h_coins():
    n = int(1.0 * SR)
    x = np.zeros(n, np.float32)
    for k in RNG.uniform(0, 0.7, 9):
        f = RNG.uniform(3000, 6000)
        m = int(0.3 * SR)
        tt = secs(m)
        c = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 16) * 0.3
        i = int(k * SR)
        x[i:i + m] += c[: n - i]
    return x


def h_clamp():
    n = int(1.2 * SR)
    x = np.zeros(n, np.float32)
    for k in np.arange(0, 0.6, 0.085):
        c = _burst(0.02, 1200, 5000, 200, 0.7)
        i = int(k * SR)
        x[i:i + len(c)] += c
    th = tom(90, 0.5, 1.0, 0.4)
    i = int(0.65 * SR)
    x[i:i + len(th)] += th[: n - i]
    return x


HITS = {
    'heartbeat': (heartbeat, 0.7),
    'boom': (lambda: boom(4.0, 45, 1.0), 0.55),
    'impact': (lambda: boom(2.5, 60, 0.8, 0.5), 0.35),
    'riser': (lambda: riser(1.5), 0.25),
    'glitch': (lambda: glitch(0.28, seed=int(RNG.integers(0, 1e6))), 0.22),
    'title': (title_hit, 0.6),
    'slam': (slam, 0.5),
    'spot': (slam, 0.35),
    'beep': (beep, 0.08),
    'whoosh': (lambda: whoosh(0.6, True, 1.0), 0.2),
    'ping': (h_ping, 0.12),
    'stamp': (h_stamp, 0.4),
    'thud': (h_thud, 0.35),
    'rumble': (lambda: boom(3.0, 40, 0.7, 0.1), 0.35),
    'pen': (h_pen, 0.25),
    'cheer': (h_cheer, 0.22),
    'applause': (h_applause, 0.3),
    'snip': (h_snip, 0.3),
    'lock': (h_lock, 0.3),
    'thunder': (h_thunder, 0.5),
    'jet': (h_jet, 0.25),
    'typing': (h_typing, 0.25),
    'flip': (h_flip, 0.3),
    'paper': (h_paper, 0.25),
    'marker': (h_marker, 0.3),
    'boot': (h_boot, 0.15),
    'gavel': (h_gavel, 0.55),
    'crack': (h_crack, 0.35),
    'crash': (h_crash, 0.45),
    'lever': (h_lever, 0.35),
    'coins': (h_coins, 0.25),
    'clamp': (h_clamp, 0.35),
}


# ----------------------------------------------------------------------------- ambience beds
def bed(tag, dur, seed):
    n = int(dur * SR)
    t = secs(n)
    r = np.random.default_rng(seed)
    z = np.zeros((2, n), np.float32)

    def st(x, w=0.6):
        y = np.stack([x, np.roll(x, int(0.011 * SR))])
        return y * w

    if tag in ('room', 'alarm'):
        hum = filt(brown(n, seed), 'lowpass', 220) * 0.35 + 0.05 * osc(60, n) + 0.03 * osc(120, n)
        z += st(hum)
        # radar beeps every ~1.9 s
        for k in np.arange(r.uniform(0.2, 1.0), dur, 1.9):
            b = beep(1250 if int(k) % 2 else 980)
            i = int(k * SR)
            z[:, i:i + len(b)] += panlr(b[: max(0, n - i)], r.uniform(-0.6, 0.6)) * 0.35
        # radio squelch + murmur (no intelligible words)
        for k in np.arange(r.uniform(0.5, 2), dur, r.uniform(2.5, 4)):
            m = int(r.uniform(0.6, 1.4) * SR)
            mm = filt(white(m), 'bandpass', [500, 2600]) * (0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(4, 7) * secs(m)) ** 2)
            mm *= env_adsr(m, 0.02, 0.1, 0.8, 0.05) * 0.18
            i = int(k * SR)
            z[:, i:i + m] += panlr(mm[: max(0, n - i)], r.uniform(-0.8, 0.8))
        if tag == 'alarm':
            wail = osc(np.where(np.sin(2 * np.pi * 1.2 * t) > 0, 740, 560), n, 'square')
            z += st(filt(wail, 'bandpass', [400, 1800]) * 0.06, 1)
    elif tag == 'ocean':
        w = filt(pink(n, seed), 'lowpass', 900) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.09 * t + r.random() * 6)) ** 2
        z += st(w, 0.9)
    elif tag in ('wind', 'battle', 'tent'):
        w = filt(pink(n, seed), 'bandpass', [180, 900]) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t + 1)) * 0.8
        z += st(w)
        if tag == 'battle':
            for k in np.arange(r.uniform(0.5, 2), dur, r.uniform(2.2, 3.5)):
                b = filt(boom(2.5, 50, 0.6), 'lowpass', 300)
                i = int(k * SR)
                z[:, i:i + len(b)] += panlr(b[: max(0, n - i)], r.uniform(-0.7, 0.7)) * 0.35
        if tag == 'tent':
            for k in r.uniform(0, dur, int(dur * 6)):
                i = int(k * SR)
                c = filt(white(200), 'highpass', 2500) * 0.3
                z[:, i:i + 200] += panlr(c[: max(0, n - i)], r.uniform(-0.3, 0.3))
    elif tag == 'rain':
        z += st(filt(white(n, seed), 'highpass', 2500) * 0.25, 1)
    elif tag == 'river':
        z += st(filt(white(n, seed), 'bandpass', [300, 3000]) * (0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 3.3 * t))) * 0.35, 1)
    elif tag == 'march':
        z += st(filt(pink(n, seed), 'bandpass', [150, 700]) * 0.3)
        for k in np.arange(0, dur, 0.36):
            m = int(0.12 * SR)
            s = filt(white(m), 'lowpass', 500) * np.exp(-secs(m) * 30)
            i = int((k + r.uniform(0, 0.03)) * SR)
            z[:, i:i + m] += panlr(s[: max(0, n - i)], r.uniform(-0.5, 0.5)) * 0.5
    elif tag == 'jets':
        roar = filt(brown(n, seed), 'lowpass', 700) * 0.9 + filt(white(n), 'bandpass', [1800, 4200]) * 0.12
        roar *= np.linspace(0.6, 1.0, n, dtype=np.float32)
        z += st(roar, 0.8)
    elif tag == 'tanks':
        eng = filt(osc(34 + 3 * np.sin(2 * np.pi * 0.3 * t), n, 'saw'), 'lowpass', 180) * 0.6 + filt(brown(n, seed), 'lowpass', 250) * 0.4
        z += st(eng)
        for k in np.arange(0, dur, 0.18):
            m = int(0.04 * SR)
            s = filt(white(m), 'bandpass', [900, 3000]) * np.exp(-secs(m) * 90) * 0.25
            i = int(k * SR)
            z[:, i:i + m] += panlr(s[: max(0, n - i)], 0.3)
    elif tag == 'servers':
        z += st(filt(pink(n, seed), 'bandpass', [400, 3000]) * 0.25 + 0.04 * osc(120, n) + 0.02 * osc(240, n), 1)
        for k in r.uniform(0, dur, int(dur * 4)):
            m = int(0.01 * SR)
            i = int(k * SR)
            z[:, i:i + m] += panlr((white(m) * 0.15)[: max(0, n - i)], r.uniform(-0.8, 0.8))
    elif tag in ('ai', 'map', 'circuit'):
        base = {'ai': 110, 'map': 82.4, 'circuit': 100}[tag]
        hum = osc(base * (1 + 0.003 * np.sin(2 * np.pi * 0.2 * t)), n) * 0.12 + osc(base * 1.5, n) * 0.05 + osc(base * 3.01, n) * 0.03
        if tag == 'circuit':
            hum += filt(osc(100, n, 'saw'), 'bandpass', [300, 2000]) * 0.06
        z += st(hum, 1)
        for k in r.uniform(0, dur, int(dur * (3 if tag == 'ai' else 1.5))):
            m = int(0.06 * SR)
            f0 = r.uniform(1500, 4000)
            s = osc(np.linspace(f0, f0 * r.uniform(0.6, 1.6), m), m) * np.exp(-secs(m) * 40) * 0.08
            i = int(k * SR)
            z[:, i:i + m] += panlr(s[: max(0, n - i)], r.uniform(-0.9, 0.9))
    elif tag == 'space':
        z += st(osc(41.2, n) * 0.08 + filt(pink(n, seed), 'bandpass', [2000, 6000]) * 0.03 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * t)), 1)
    elif tag == 'office':
        z += st(filt(brown(n, seed), 'lowpass', 300) * 0.2)
        for k in np.arange(0, dur, 1.0):
            m = int(0.02 * SR)
            s = filt(white(m), 'bandpass', [2000, 5000]) * np.exp(-secs(m) * 200) * 0.25
            i = int(k * SR)
            z[:, i:i + m] += panlr(s[: max(0, n - i)], 0.5)
    elif tag in ('city', 'peace', 'birds'):
        z += st(filt(brown(n, seed), 'lowpass', 400) * (0.25 if tag == 'city' else 0.12))
        for k in r.uniform(0, dur, int(dur * (2.5 if tag != 'city' else 0.8))):
            m = int(r.uniform(0.08, 0.2) * SR)
            f0 = r.uniform(2500, 5000)
            s = osc(f0 + 800 * np.sin(2 * np.pi * r.uniform(12, 30) * secs(m)), m) * env_adsr(m, 0.01, 0.02, 0.6, 0.05) * 0.07
            i = int(k * SR)
            z[:, i:i + m] += panlr(s[: max(0, n - i)], r.uniform(-0.9, 0.9))
    elif tag in ('meeting', 'lab', 'tv', 'crowd'):
        z += st(filt(brown(n, seed), 'lowpass', 350) * 0.22)
        if tag in ('tv', 'crowd'):
            for k in np.arange(r.uniform(0, 1), dur, r.uniform(1.5, 2.5)):
                m = int(r.uniform(0.8, 1.6) * SR)
                mm = filt(white(m), 'bandpass', [400, 2200]) * (0.5 + 0.5 * np.sin(2 * np.pi * r.uniform(3, 6) * secs(m)) ** 2) * env_adsr(m, 0.05, 0.1, 0.8, 0.1) * 0.12
                i = int(k * SR)
                z[:, i:i + m] += panlr(mm[: max(0, n - i)], r.uniform(-0.6, 0.6))
    return z


ALIAS = {'hum': 'ai', 'title': 'space', 'timelapse': 'servers', 'court': 'meeting', 'launch': 'jets', 'fab': 'servers'}


def bed2(tag, dur, seed):
    """beds added for this film; falls back to the original set"""
    tag = ALIAS.get(tag, tag)
    n = int(dur * SR)
    t = secs(n)
    r = np.random.default_rng(seed)
    z = np.zeros((2, n), np.float32)

    def st(x, w=0.6):
        return np.stack([x, np.roll(x, int(0.011 * SR))]) * w

    def scatter(fn, rate, pan=0.8, g=1.0):
        for k in r.uniform(0, dur, max(1, int(dur * rate))):
            x = fn()
            i = int(k * SR)
            z[:, i:i + len(x)] += panlr(x[: max(0, n - i)], r.uniform(-pan, pan)) * g

    if tag == 'tension':
        z += st(filt(brown(n, seed), 'lowpass', 160) * 0.35 + osc(55, n) * 0.05 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t)), 1)
    elif tag == 'press':
        z += st(h_crowd(dur, False) * 0.3)
        scatter(lambda: _burst(0.03, 1500, 7000, 150, 0.8), 1.6, 0.9, 0.5)
    elif tag == 'night':
        z += st(filt(brown(n, seed), 'lowpass', 300) * 0.15)
        for k in np.arange(r.uniform(0, 0.5), dur, 0.42):
            m = int(0.05 * SR)
            c = osc(4400, m) * np.exp(-secs(m) * 40) * 0.05
            i = int(k * SR)
            z[:, i:i + m] += panlr(c[: max(0, n - i)], -0.6)
    elif tag == 'clock':
        z += st(filt(brown(n, seed), 'lowpass', 200) * 0.12)
        for k in np.arange(0, dur, 1.0):
            c = _burst(0.02, 2000, 6000, 220, 0.6)
            i = int(k * SR)
            z[:, i:i + len(c)] += panlr(c[: max(0, n - i)], 0.2)
    elif tag in ('industrial', 'factory', 'construction'):
        z += st(filt(brown(n, seed), 'lowpass', 280) * 0.35 + osc(50, n) * 0.04)
        scatter(lambda: tom(r.uniform(120, 260), 0.3, 0.6, 0.8), 0.8, 0.8, 0.4)
        if tag == 'construction':
            for k in np.arange(r.uniform(0, 2), dur, 3.0):
                for j in range(3):
                    b = beep(1000, 0.18)
                    i = int((k + j * 0.4) * SR)
                    z[:, i:i + len(b)] += panlr(b[: max(0, n - i)], 0.6) * 0.15
    elif tag == 'kitchen':
        z += st(filt(white(n, seed), 'bandpass', [600, 4000]) * 0.12 * (0.7 + 0.3 * np.sin(2 * np.pi * 2.1 * t)), 1)
        scatter(lambda: np.sin(2 * np.pi * r.uniform(2500, 4200) * secs(int(0.25 * SR))) * np.exp(-secs(int(0.25 * SR)) * 20) * 0.3, 0.9)
    elif tag == 'diner':
        z += st(h_crowd(dur, False) * 0.22)
        scatter(lambda: np.sin(2 * np.pi * r.uniform(2800, 4500) * secs(int(0.2 * SR))) * np.exp(-secs(int(0.2 * SR)) * 25) * 0.25, 1.2)
    elif tag == 'arcade':
        z += st(filt(brown(n, seed), 'lowpass', 300) * 0.15)
        def bleep():
            m = int(0.09 * SR)
            return osc(r.choice([523, 659, 784, 1046]), m, 'square') * np.exp(-secs(m) * 20) * 0.12
        scatter(bleep, 4, 0.9)
    elif tag == 'road':
        z += st(filt(brown(n, seed), 'lowpass', 500) * 0.4 + filt(white(n), 'bandpass', [300, 1200]) * 0.08)
    elif tag == 'footsteps':
        z += st(filt(brown(n, seed), 'lowpass', 300) * 0.15)
        for k in np.arange(0, dur, 0.32):
            c = tom(r.uniform(140, 170), 0.12, 0.5, 0.9)
            i = int(k * SR)
            z[:, i:i + len(c)] += panlr(c[: max(0, n - i)], r.uniform(-0.4, 0.4))
    elif tag == 'black' or tag == '':
        pass
    else:
        return bed(tag, dur, seed)
    return z


AMB_GAIN = {
    'room': 0.11, 'alarm': 0.12, 'ocean': 0.12, 'wind': 0.09, 'battle': 0.1, 'tent': 0.08, 'rain': 0.08, 'river': 0.08, 'march': 0.1,
    'jets': 0.12, 'tanks': 0.13, 'servers': 0.08, 'ai': 0.1, 'map': 0.08, 'circuit': 0.08, 'space': 0.09, 'office': 0.07,
    'city': 0.08, 'peace': 0.08, 'birds': 0.08, 'meeting': 0.07, 'lab': 0.07, 'tv': 0.09, 'crowd': 0.1,
    'tension': 0.08, 'press': 0.09, 'night': 0.08, 'clock': 0.08, 'industrial': 0.09, 'factory': 0.09, 'construction': 0.09,
    'kitchen': 0.08, 'diner': 0.09, 'arcade': 0.08, 'road': 0.09, 'footsteps': 0.1, 'hum': 0.08, 'title': 0.06, 'timelapse': 0.07,
    'court': 0.07, 'launch': 0.11, 'fab': 0.07,
}


def build_ambience_and_sfx():
    shots = CUES['shots']
    for i, s in enumerate(shots):
        t0 = s['at'] / FPS
        t1 = (shots[i + 1]['at'] / FPS) if i + 1 < len(shots) else TOTAL
        if t0 > UNTIL:
            break
        tag = s['amb']
        if tag and tag in AMB_GAIN and t1 > t0:
            dur = t1 - t0 + 0.3
            z = bed2(tag, dur, seed=1000 + i)
            z = fade(z, 0.15, 0.25)
            add(amb, z, t0 - 0.05, AMB_GAIN[tag])
        # transition sounds
        tr = s['tr']
        if tr in ('whip', 'whipL'):
            add(sfx, whoosh(0.45, True, 1.0), t0 - 0.25, 0.22, -0.4 if tr == 'whip' else 0.4)
        elif tr == 'glitch':
            add(sfx, glitch(0.3, seed=i), t0 - 0.12, 0.2)
        elif tr == 'flash':
            add(sfx, boom(2.0, 70, 0.7, 0.6), t0, 0.26)
        elif tr == 'zoom':
            add(sfx, whoosh(0.6, True, 1.0), t0 - 0.4, 0.2)
        elif tr == 'dip':
            add(sfx, whoosh(0.9, False, 0.8), t0 - 0.5, 0.1)
        elif tr == 'wipe':
            add(sfx, whoosh(0.4, True, 0.8), t0 - 0.2, 0.15, 0.3)
        for at, kind in s['hits']:
            if kind in HITS:
                fn, g = HITS[kind]
                x = fn()
                tt = t0 + at / FPS
                if kind == 'riser':
                    tt -= 0.0
                add(sfx, x, tt, g)
        if tag == 'silence':
            # hard silence: kill everything in this window afterwards (handled in mix)
            pass


# ----------------------------------------------------------------------------- the score
def S(id_, word=None):
    """global seconds of a sentence (or a word in it)"""
    for ch in MAN['chapters']:
        for s in ch['sentences']:
            if s['id'] == id_:
                if word is None:
                    return ch['start'] + s['s']
                ws = s['words']
                if isinstance(word, int):
                    return ch['start'] + ws[word]['s']
                for w in ws:
                    if w['w'].lower().strip('.,?!…').startswith(word):
                        return ch['start'] + w['s']
    raise KeyError(id_)


CH = {c['id']: c for c in MAN['chapters']}


def build_score():
    Dm = chord('D3 F3 A3 D4')
    Bb = chord('Bb2 D3 F3 Bb3')
    Gm = chord('G2 Bb2 D3 G3')
    A = chord('A2 C#3 E3 A3')
    F = chord('F2 A2 C3 F3')
    C = chord('C3 E3 G3 C4')
    Eb = chord('Eb3 G3 Bb3 D4')
    D = chord('D3 F#3 A3 D4')
    Bm = chord('B2 D3 F#3 B3')
    G = chord('G2 B2 D3 G3')
    Amaj = chord('A2 E3 A3 C#4')
    cluster = [note('D3'), note('Eb3'), note('A3'), note('Bb3')]
    penta = [note('D4'), note('F4'), note('G4'), note('A4'), note('C5'), note('A4'), note('G4'), note('F4')]
    T = TOTAL
    st = lambda c: CH[c]['start']

    # 1 · THE WAR NOBODY CAN SEE (0 – 66): silence-and-drone opening, a pulse from "fingernail", builds through
    # the two capitals, drops for "not a secret plot", title hit
    drone(note('D1'), 0.0, S('i5'), 0.1, 300)
    pad([cluster], 9.0, 1.0, S('i4'), 0.03, 900, att=4, rel=1)
    bass_pulse([note('D2')], 100, S('i3'), S('i5'), 0.04, step=0.5, cutoff=300)
    bass_pulse([note('D2'), note('Bb1'), note('C2'), note('A1')], 112, S('i5'), S('i10') - 0.3, 0.05, step=0.5)
    arp([note('D4'), note('A4'), note('F4'), note('C5')], 112, S('i5'), S('i10') - 0.3, 0.022, 'synth', 0.25, pan=0.2)
    pad([Dm, Bb, Gm, A], 3.2, S('i5'), S('i10'), 0.06, 1500, seed=2)
    toms(S('i6'), S('i10') - 0.5, 112, 0.12, (1, 0, 0, 1, 0, 0, 1, 0))
    swell(S('i9') - 1.4, 1.4, 0.1)
    drone(note('D1'), S('i10'), S('i12'), 0.09, 260)
    ticks(S('i10'), S('i12'), 96, 0.024)
    pad([cluster], 5.0, S('i10'), S('i12'), 0.04, 900, seed=3)
    swell(S('i12') - 1.6, 1.6, 0.13)
    pad([Dm, Bb], 4.0, S('i12'), st('ch1') + 1.0, 0.08, 1700, seed=4)
    drone(note('D1'), S('i12'), st('ch1') + 1.0, 0.1, 260)

    # 2 · WHY AI CHIPS MATTER (66 – 136): curious piano, then a motor of synth arps from "GPU"
    c = st('ch1')
    pad([F, C, Dm, Bb], 4.0, c, S('c5'), 0.065, 1700, seed=11)
    arp([note('F4'), note('A4'), note('C5'), note('A4')], 84, c + 0.5, S('c5'), 0.022, 'piano', 0.5)
    bass_pulse([note('D2'), note('F2'), note('C2'), note('Bb1')], 104, S('c5'), S('c8'), 0.045, step=0.5)
    arp([note('D4'), note('A4'), note('F4'), note('E5'), note('D5'), note('A4')], 104, S('c5'), S('c8'), 0.02, 'synth', 0.25, pan=-0.2)
    pad([Dm, Bb, F, C], 4.0, S('c5'), S('c11'), 0.065, 2000, seed=12)
    toms(S('c7'), S('c8'), 104, 0.1)
    swell(S('c8') - 1.2, 1.2, 0.1)
    toms(S('c8'), S('c11') - 0.6, 104, 0.13, (1, 0, 1, 1, 0, 1, 1, 0))
    arp([note('D5'), note('A5'), note('F5'), note('A5')], 104, S('c9'), S('c11') - 0.6, 0.018, 'synth', 0.25)
    drone(note('D1'), S('c11'), st('ch2') + 0.8, 0.09, 260)
    pad([Dm, Bb], 4.0, S('c11'), st('ch2') + 0.5, 0.055, 1000, seed=14)

    # 3 · JENSEN HUANG AND THE NVIDIA EMPIRE (136 – 210): warm biography, rise from AlexNet to $5T, then the bind
    c = st('ch2')
    pad([Bb, F, Gm, Eb], 4.0, c, S('n5'), 0.065, 1800, seed=21)
    arp([note('Bb3'), note('D4'), note('F4'), note('D4')], 80, c + 0.4, S('n5'), 0.022, 'piano', 0.5)
    bass_pulse([note('Bb1'), note('F2'), note('G2'), note('Eb2')], 108, S('n5'), S('n9'), 0.05, step=0.5)
    arp([note('Bb4'), note('F5'), note('D5'), note('F5')], 108, S('n5'), S('n9'), 0.02, 'synth', 0.25)
    pad([Bb, F, Gm, Eb], 3.6, S('n5'), S('n9'), 0.07, 2300, seed=22)
    toms(S('n6'), S('n9') - 0.5, 108, 0.12, (1, 0, 0, 1, 1, 0, 1, 0))
    swell(S('n8') - 1.2, 1.2, 0.11)
    pad([chord('Bb4 D5 F5'), chord('F4 A4 C5'), chord('G4 Bb4 D5')], 3.0, S('n8'), S('n9'), 0.03, 4000, seed=23)
    pad([Dm, Eb, Dm, A], 4.0, S('n9'), st('ch3') + 0.6, 0.06, 1200, seed=24)
    ticks(S('n9'), S('n12'), 96, 0.022)
    drone(note('D1'), S('n11'), st('ch3') + 0.8, 0.09, 260)
    swell(S('n12') - 1.0, 1.0, 0.08)

    # 4 · CHINA'S TECHNOLOGICAL AMBITION (210 – 316): pentatonic bells over a drone, a jolt for DeepSeek,
    # a low pulse for Huawei, then tension
    c = st('ch3')
    drone(note('A0') * 2, c, S('h5'), 0.09, 240)
    pad([Dm, C, Bb, A], 4.5, c, S('h5'), 0.06, 1200, seed=31)
    arp(penta, 92, c + 0.6, S('h5'), 0.018, 'bell', 0.5)
    bass_pulse([note('D2'), note('C2'), note('Bb1'), note('A1')], 116, S('h5'), S('h9'), 0.055, step=0.5)
    arp(penta, 116, S('h6'), S('h9'), 0.02, 'synth', 0.25, pan=0.2)
    pad([Dm, Bb, C, A], 3.6, S('h5'), S('h9'), 0.07, 2000, seed=32)
    toms(S('h6'), S('h8'), 116, 0.12)
    swell(S('h8') - 1.3, 1.3, 0.12)
    toms(S('h8'), S('h9') - 0.5, 116, 0.14, (1, 0, 1, 1, 0, 1, 1, 0))
    pad([Gm, Dm, Eb, Bb], 4.0, S('h9'), S('h13'), 0.06, 1400, seed=33)
    bass_pulse([note('G1'), note('D2'), note('Eb2'), note('Bb1')], 100, S('h10'), S('h13'), 0.04, step=0.5, cutoff=360)
    arp([note('G4'), note('Bb4'), note('D5'), note('Bb4')], 100, S('h11'), S('h13'), 0.016, 'bell', 0.5)
    pad([cluster], 5.0, S('h13'), st('ch4') + 0.5, 0.045, 900, seed=34)
    ticks(S('h13'), st('ch4'), 100, 0.024)
    drone(note('D1'), S('h13'), st('ch4') + 0.8, 0.09, 260)

    # 5 · THE CHIP WAR (316 – 418): precise sixteenths for the cleanroom, a held breath over the strait,
    # heavy toms for the export controls, a lift for Arizona
    c = st('ch4')
    pad([Dm, Bb, C, A], 3.6, c, S('w5'), 0.06, 1800, seed=41)
    arp([note('D4'), note('F4'), note('A4'), note('C5'), note('D5'), note('C5'), note('A4'), note('F4')], 112, c + 0.3, S('w5'), 0.02, 'synth', 0.25)
    bass_pulse([note('D2'), note('Bb1'), note('C2'), note('A1')], 112, S('w2'), S('w5'), 0.045, step=0.5)
    drone(note('D1'), S('w5'), S('w8'), 0.1, 260)
    pad([cluster, [note('C#3'), note('D3'), note('G#3'), note('A3')]], 4.0, S('w5'), S('w8'), 0.05, 900, seed=42)
    ticks(S('w5'), S('w8'), 70, 0.026)
    swell(S('w8') - 1.3, 1.3, 0.12)
    toms(S('w8'), S('w11') - 0.4, 112, 0.15, (1, 0, 1, 1, 0, 1, 1, 0))
    bass_pulse([note('D2'), note('D2'), note('C2'), note('Bb1')], 112, S('w8'), S('w11'), 0.055, step=0.25, cutoff=360)
    pad([Dm, Bb, Gm, A], 3.2, S('w8'), S('w11'), 0.07, 1900, seed=43)
    pad([Gm, Eb, Bb, F], 4.0, S('w11'), S('w13'), 0.06, 1600, seed=44)
    arp([note('G4'), note('Bb4'), note('D5'), note('Bb4')], 96, S('w11'), S('w13'), 0.018, 'synth', 0.25)
    pad([F, C, Dm, Bb], 3.6, S('w13'), S('w14'), 0.07, 2300, seed=45)
    arp([note('F4'), note('A4'), note('C5'), note('A4')], 96, S('w13'), S('w14'), 0.02, 'piano', 0.5)
    pad([Dm, Bb], 4.0, S('w14'), st('ch5') + 0.6, 0.06, 1100, seed=46)
    drone(note('D1'), S('w14'), st('ch5') + 0.8, 0.09, 260)

    # 6 · DONALD TRUMP AND THE POLITICAL BATTLE (418 – 507): a stately march, a storm for the trade war,
    # an exhale for the truce, a darker turn toward the H200
    c = st('ch5')
    pad([Bb, F, Gm, Eb], 3.6, c, S('p6'), 0.075, 2300, seed=51)
    pad([chord('Bb3 D4 F4'), chord('A3 C4 F4'), chord('G3 Bb3 D4'), chord('G3 Bb3 Eb4')], 3.6, c, S('p6'), 0.028, 3500, seed=52)
    toms(c + 0.4, S('p6') - 0.4, 100, 0.12, (1, 0, 0, 1, 1, 0, 1, 0))
    bass_pulse([note('Bb1'), note('F2'), note('G2'), note('Eb2')], 100, S('p2'), S('p6'), 0.05, step=0.5)
    swell(S('p3') - 1.2, 1.2, 0.08)
    swell(S('p6') - 1.4, 1.4, 0.12)
    toms(S('p6'), S('p9') - 0.5, 120, 0.16, (1, 0, 1, 1, 0, 1, 1, 1))
    bass_pulse([note('D2'), note('D2'), note('Eb2'), note('D2')], 120, S('p6'), S('p9'), 0.06, step=0.25, cutoff=380)
    pad([Dm, Eb, Dm, A], 2.0, S('p6'), S('p9'), 0.07, 1600, seed=53)
    pad([F, C, Dm, Bb], 4.0, S('p9'), S('p11'), 0.065, 2000, seed=54)
    arp([note('F4'), note('A4'), note('C5'), note('A4')], 84, S('p9'), S('p11'), 0.02, 'piano', 0.5)
    pad([Gm, Eb, Bb, F], 4.0, S('p11'), S('p14'), 0.06, 1500, seed=55)
    bass_pulse([note('G1'), note('Eb2'), note('Bb1'), note('F2')], 96, S('p12'), S('p14'), 0.04, step=0.5)
    drone(note('D1'), S('p14'), st('ch6') + 0.8, 0.1, 260)
    pad([cluster], 5.0, S('p14'), st('ch6') + 0.5, 0.05, 900, seed=56)
    swell(S('p14') + 1.0, 1.6, 0.1)

    # 7 · THE NVIDIA H200 CONTROVERSY (507 – 607): a thriller pulse, a debate, a build to the numbers,
    # a cold legal stretch, an unresolved end
    c = st('ch6')
    bass_pulse([note('D2')], 96, c + 0.3, S('x4'), 0.045, step=0.5, cutoff=320)
    pad([Dm, Bb, Gm, A], 4.0, c, S('x4'), 0.06, 1600, seed=61)
    arp([note('D4'), note('A4'), note('E5'), note('A4')], 96, S('x2'), S('x4'), 0.018, 'synth', 0.25)
    pad([Gm, Dm, Eb, Bb], 4.0, S('x4'), S('x6'), 0.055, 1400, seed=62)
    arp([note('G4'), note('D5'), note('Bb4'), note('D5')], 80, S('x4'), S('x6'), 0.018, 'piano', 0.5)
    bass_pulse([note('D2'), note('Bb1'), note('C2'), note('A1')], 112, S('x6'), S('x9'), 0.05, step=0.5)
    toms(S('x6'), S('x9') - 0.4, 112, 0.12)
    pad([Dm, Bb, C, A], 3.6, S('x6'), S('x9'), 0.065, 1900, seed=63)
    swell(S('x9') - 1.2, 1.2, 0.1)
    drone(note('D1'), S('x9'), S('x12'), 0.1, 260)
    pad([cluster], 6.0, S('x9'), S('x12'), 0.05, 900, seed=64)
    ticks(S('x10'), S('x12'), 100, 0.026)
    pad([Dm, Bb, F, C], 4.0, S('x12'), S('x14'), 0.06, 1700, seed=65)
    arp([note('D4'), note('F4'), note('A4'), note('F4')], 90, S('x12'), S('x14'), 0.018, 'piano', 0.5)
    swell(S('x14') - 1.0, 1.0, 0.08)
    pad([Dm, Eb], 3.0, S('x14'), st('ch7') + 0.6, 0.07, 1200, seed=66)
    drone(note('D1'), S('x14'), st('ch7') + 0.8, 0.1, 260)

    # 8 · ELON MUSK AND THE NEXT AI REVOLUTION (607 – 681): bright, fast, futuristic; tangles; one question
    c = st('ch7')
    bass_pulse([note('D2'), note('A1'), note('Bb1'), note('C2')], 120, c + 0.3, S('m8'), 0.05, step=0.5)
    arp([note('D4'), note('F4'), note('A4'), note('D5'), note('E5'), note('D5'), note('A4'), note('F4')], 120, c + 0.3, S('m8'), 0.02, 'synth', 0.25, pan=0.2)
    pad([Dm, Bb, F, C], 3.2, c, S('m8'), 0.07, 2400, seed=71)
    toms(S('m3'), S('m8') - 0.5, 120, 0.12, (1, 0, 0, 1, 1, 0, 1, 0))
    swell(S('m5') - 1.3, 1.3, 0.11)
    pad([Gm, Eb, Bb, A], 4.0, S('m8'), S('m11'), 0.06, 1500, seed=72)
    ticks(S('m8'), S('m11'), 96, 0.022)
    drone(note('D1'), S('m11'), st('ch8') + 0.6, 0.1, 260)
    pad([cluster], 4.0, S('m11'), st('ch8'), 0.045, 900, seed=73)
    swell(st('ch8') - 1.4, 1.4, 0.13)

    # 9 · THE HIDDEN BATTLE FOR ENERGY AND DATA (681 – 750): an electric hum and pulse, a split,
    # a warmer moment for families, a build to "power plants"
    c = st('ch8')
    drone(note('D1'), c, S('e5'), 0.09, 300)
    bass_pulse([note('D2')], 100, c + 0.6, S('e5'), 0.045, step=0.25, cutoff=300)
    arp([note('A4'), note('D5'), note('E5'), note('F5')], 100, S('e2'), S('e5'), 0.018, 'synth', 0.25, pan=-0.2)
    pad([Dm, Bb, C, A], 4.0, c + 0.6, S('e5'), 0.06, 1700, seed=81)
    pad([Gm, Dm, Eb, A], 3.6, S('e5'), S('e8'), 0.065, 1800, seed=82)
    toms(S('e6'), S('e8') - 0.4, 104, 0.11)
    pad([F, C, Dm, Bb], 4.0, S('e8'), S('e11'), 0.06, 1800, seed=83)
    arp([note('F4'), note('A4'), note('C5'), note('A4')], 84, S('e8'), S('e11'), 0.02, 'piano', 0.5)
    swell(S('e11') - 1.2, 1.2, 0.1)
    toms(S('e11'), st('final') - 0.5, 112, 0.14, (1, 0, 1, 1, 0, 1, 1, 0))
    pad([Dm, Bb], 2.5, S('e11'), st('final') + 0.5, 0.07, 2000, seed=84)

    # 10 · WHO WILL CONTROL THE FUTURE? (750 – 817): a quiet question, both sides weighed, a broad major
    # lift for "the decades ahead" and the dawn, then a minor turn on the closing question and the logo
    c = st('final')
    drone(note('D1'), c, S('f3'), 0.08, 260)
    pad([cluster], 5.0, c, S('f3'), 0.04, 900, seed=91)
    ticks(c, S('f3'), 90, 0.02)
    pad([Dm, Bb, F, C], 3.6, S('f3'), S('f6'), 0.065, 1800, seed=92)
    arp([note('D4'), note('F4'), note('A4'), note('D5'), note('A4'), note('F4')], 84, S('f3'), S('f6'), 0.022, 'piano', 0.5)
    pad([Gm, Eb, Bb, F], 3.6, S('f6'), S('f8'), 0.06, 1600, seed=93)
    bass_pulse([note('G1'), note('Eb2'), note('Bb1'), note('F2')], 92, S('f6'), S('f8'), 0.035, step=0.5)
    swell(S('f8') - 1.2, 1.2, 0.1)
    pad([D, Bm, G, Amaj], 3.0, S('f8'), S('f10'), 0.09, 3000, seed=94)
    pad([chord('D5 F#5 A5'), chord('B4 D5 F#5'), chord('G4 B4 D5'), chord('A4 C#5 E5')], 3.0, S('f9'), S('f10'), 0.032, 4000, seed=95)
    arp([note('D5'), note('A5'), note('F#5'), note('A5')], 84, S('f9'), S('f10'), 0.016, 'bell', 0.5)
    pad([Dm, Eb, Dm], 3.0, S('f10'), fEnd_s('f11') + 4.5, 0.085, 1400, seed=96)
    drone(note('D1'), S('f10'), T, 0.1, 260)
    swell(S('f11') - 1.2, 1.2, 0.12)
    pad([Dm], 10.0, fEnd_s('f11') + 4.5, T, 0.075, 1600, att=0.6, rel=5, seed=97)


def fEnd_s(id_):
    for ch in MAN['chapters']:
        for s in ch['sentences']:
            if s['id'] == id_:
                return ch['start'] + s['e']
    raise KeyError(id_)


# ----------------------------------------------------------------------------- mix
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


def main():
    print('score...')
    build_score()
    print('ambience + sfx...')
    build_ambience_and_sfx()
    print('reverb...')
    m = reverb(music, 3.2, 0.3)
    s = reverb(sfx, 2.2, 0.18, seed=9)
    a = amb
    env, rate = narration_env()
    k = np.interp(np.arange(N) / SR, np.arange(len(env)) / rate, env).astype(np.float32)
    duck_m = 1 - 0.72 * k
    duck_a = 1 - 0.5 * k
    duck_s = 1 - 0.45 * k
    mix = m * duck_m * 0.85 + a * duck_a + s * duck_s * 0.9
    # hard silence windows (shots tagged 'silence')
    shots = CUES['shots']
    for i, sh in enumerate(shots):
        if sh['amb'] == 'silence':
            t0 = sh['at'] / FPS
            t1 = shots[i + 1]['at'] / FPS if i + 1 < len(shots) else TOTAL
            i0, i1 = int(t0 * SR), int(t1 * SR)
            ramp = int(0.03 * SR)
            mix[:, i0:i0 + ramp] *= np.linspace(1, 0, ramp)
            mix[:, i0 + ramp:i1] = 0
    # gentle bus glue + safety limiter
    mix = np.tanh(mix * 1.3) / 1.3
    peak = np.max(np.abs(mix))
    if peak > 0.89:
        mix *= 0.89 / peak
    out = ROOT / 'public/aiwar/audio/score.wav'
    n = int(min(UNTIL, TOTAL) * SR)
    sf.write(out, mix[:, :n].T, SR, subtype='PCM_16')
    print('wrote', out, f'{n / SR:.1f}s peak {peak:.2f}')


if __name__ == '__main__':
    main()
