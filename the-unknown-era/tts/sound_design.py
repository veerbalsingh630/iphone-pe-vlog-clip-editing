"""
Sound design + score for "Could AI Start World War 3?" (THE UNKNOWN ERA).

Everything is synthesised here with numpy/scipy (no samples, no stock audio):
  * score   : per-chapter cinematic music (string-like pads, bass ostinati, arps, toms,
              risers) that follows the narration's emotional arc and builds to the ending
  * ambience: one bed per shot from the shot list's `amb` tag (command-room hum + radar
              beeps + radio squelch, ocean, wind, rain, aircraft, armour, servers, ...)
  * sfx     : transition whooshes/glitches/impacts + per-shot hits (heartbeat, boom, ...)
Music and ambience are side-chain ducked under the Kokoro narration so the voice stays clear.

Inputs : src/ww3doc/data/cues.json (scripts/build-cues.sh), src/ww3doc/data/voice-manifest.json,
         public/ww3doc/audio/*.wav (narration, for ducking)
Output : public/ww3doc/audio/score.wav (44.1 kHz stereo, 16-bit)

usage: tts/.venv/bin/python tts/sound_design.py [--until SECONDS]
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
SR = 44100
CUES = json.loads((ROOT / 'src/ww3doc/data/cues.json').read_text())
MAN = json.loads((ROOT / 'src/ww3doc/data/voice-manifest.json').read_text())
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


HITS = {
    'heartbeat': (heartbeat, 0.7),
    'boom': (lambda: boom(4.0, 45, 1.0), 0.55),
    'impact': (lambda: boom(2.5, 60, 0.8, 0.5), 0.35),
    'riser': (lambda: riser(1.5), 0.25),
    'glitch': (lambda: glitch(0.28, seed=int(RNG.integers(0, 1e6))), 0.22),
    'title': (title_hit, 0.6),
    'cannon': (cannon, 0.35),
    'slam': (slam, 0.5),
    'beep': (beep, 0.08),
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


AMB_GAIN = {
    'room': 0.11, 'alarm': 0.12, 'ocean': 0.12, 'wind': 0.09, 'battle': 0.1, 'tent': 0.08, 'rain': 0.08, 'river': 0.08, 'march': 0.1,
    'jets': 0.12, 'tanks': 0.13, 'servers': 0.08, 'ai': 0.1, 'map': 0.08, 'circuit': 0.08, 'space': 0.09, 'office': 0.07,
    'city': 0.08, 'peace': 0.08, 'birds': 0.08, 'meeting': 0.07, 'lab': 0.07, 'tv': 0.09, 'crowd': 0.1,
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
            z = bed(tag, dur, seed=1000 + i)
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
    Dmadd9 = chord('D3 E3 F3 A3')
    Ebmaj = chord('Eb3 G3 Bb3 D4')
    D = chord('D3 F#3 A3 D4')
    Bm = chord('B2 D3 F#3 B3')
    G = chord('G2 B2 D3 G3')
    Amaj = chord('A2 E3 A3 C#4')
    Csm = chord('C#3 E3 G#3 C#4')
    cluster = [note('D3'), note('Eb3'), note('A3'), note('Bb3')]

    # INTRO: sub drone, tension ostinato, riser into the hard cut, title hit
    drone(note('D1'), 0.0, 15.0, 0.1, 300)
    drone(note('A1'), 2.0, 15.0, 0.04, 500, seed=5)
    bass_pulse([note('D2')], 120, 4.0, 15.0, 0.04, step=0.25, cutoff=300)
    pad([cluster], 11.0, 4.0, 15.0, 0.035, 900, att=4, rel=0.2)
    swell(12.2, 2.8, 0.14)
    # title (15.5s) hit is a cue; low tail pad into chapter 1
    drone(note('D1'), 15.6, 19.0, 0.08, 250)

    # CH1 — the past (solemn), then the new era (synthetic pulse)
    c1 = CH['ch1']['start']
    a6 = S('a6')
    pad([Dm, Bb, Gm, A], 3.4, c1, a6, 0.09, 1400, seed=11)
    drone(note('D2'), c1, a6, 0.05, 400)
    swell(a6 + 0.5, 2.2, 0.1)
    new = S('a6', 'new')
    pad([Dmadd9, F, C, Bb], 4.0, new, S('a13'), 0.075, 2000, seed=12)
    arp([note('D4'), note('A4'), note('F4'), note('E5'), note('D5'), note('A4'), note('F4'), note('C5')], 100, S('a7'), S('a13'), 0.03, 'synth', 0.25, pan=0.2)
    bass_pulse([note('D2'), note('F2'), note('C2'), note('Bb1')], 100, S('a7'), S('a13'), 0.05, step=0.5)
    toms(S('a9'), S('a12'), 100, 0.12)
    swell(S('a12', 'software') - 1.2, 1.2, 0.08)
    pad([Dm, Bb], 4.0, S('a13'), CH['ch2']['start'] + 0.5, 0.07, 900, seed=13)
    drone(note('D1'), S('a15'), CH['ch2']['start'] + 1.0, 0.08, 280)

    # CH2 — machines help decide: tense minimal ostinato, darker at automation bias
    c2 = CH['ch2']['start']
    pad([Dm, Gm, Bb, A], 4.0, c2, S('b9'), 0.07, 1300, seed=21)
    bass_pulse([note('D2'), note('D2'), note('F2'), note('D2')], 92, c2 + 0.3, S('b9'), 0.05, step=0.5, pattern=[1, 0, 1, 1, 0, 1, 0, 1])
    arp([note('A4'), note('D5'), note('F5'), note('D5')], 92, S('b7'), S('b9'), 0.022, 'bell', 0.5)
    drone(note('D1'), S('b9'), S('b19') + 3, 0.1, 260)
    pad([cluster, [note('C#3'), note('D3'), note('G#3'), note('A3')]], 5.0, S('b9'), S('b12'), 0.06, 900, seed=22)
    ticks(S('b12'), S('b18'), 92, 0.025)
    pad([Dm, Ebmaj, Dm, A], 4.0, S('b12'), S('b19') + 2.5, 0.065, 1200, seed=23)
    swell(S('b19') - 1.6, 1.8, 0.1)

    # CH3 — the wrong signal: suspense, ticking, glitchy deepfake build
    c3 = CH['ch3']['start']
    pad([Dm, Bb, [note('D3'), note('E3'), note('A3')], A], 4.5, c3, S('c5'), 0.07, 1100, seed=31)
    ticks(c3 + 0.4, S('c10'), 100, 0.022)
    bass_pulse([note('D2')], 100, S('c5'), S('c13'), 0.06, step=0.25, cutoff=350, decay=12)
    pad([cluster], 8, S('c5'), S('c13'), 0.05, 1000, seed=32)
    ticks(S('c10'), S('c13'), 140, 0.03)
    drone(note('Eb1'), S('c13'), S('c19'), 0.09, 300)
    arp([note('D5'), note('Eb5'), note('A4'), note('Bb4')], 120, S('c13'), S('c18', 'suddenly'), 0.02, 'synth', 0.25)
    toms(S('c15'), S('c18', 'suddenly'), 120, 0.1, (1, 0, 1, 0, 1, 0, 1, 1))
    swell(S('c18', 'suddenly') - 1.5, 1.5, 0.12)
    pad([Dm, Bb], 5.0, S('c19'), CH['ch4']['start'] + 0.5, 0.06, 800, seed=33)

    # CH4 — the nuclear question: very low, sparse, heavy
    c4 = CH['ch4']['start']
    drone(note('A0') * 2, c4, S('sipri1a'), 0.14, 220)
    pad([[note('D3'), note('A3'), note('F4')], [note('Bb2'), note('F3'), note('D4')]], 6.0, S('d2'), S('sipri1a'), 0.055, 700, att=3, rel=3, seed=41)
    pad([Dm, F, C, Bb], 5.0, S('sipri1a'), S('d6'), 0.06, 1300, seed=42)
    arp([note('D4'), note('F4'), note('A4')], 70, S('sipri1a'), S('d6'), 0.015, 'piano', 1.0)
    drone(note('D1'), S('d6'), S('d10') + 4, 0.12, 260)
    pad([cluster, Gm, A], 5.0, S('d6'), S('d10') + 3, 0.06, 900, seed=43)
    swell(S('d10', 'far') - 1.6, 1.6, 0.12)

    # CH5 — the global race: driving percussion, ostinato, building cycle
    c5 = CH['ch5']['start']
    pad([Dm, Bb, C, A], 4.0, c5, CH['ch6']['start'], 0.07, 1600, seed=51)
    toms(c5 + 0.5, S('e11'), 100, 0.12)
    bass_pulse([note('D2'), note('Bb1'), note('C2'), note('A1')], 100, c5 + 0.5, CH['ch6']['start'] - 0.5, 0.055, step=0.5)
    arp([note('D4'), note('F4'), note('A4'), note('C5'), note('D5'), note('C5'), note('A4'), note('F4')], 100, S('e6'), S('e11'), 0.022, 'synth', 0.25)
    toms(S('e11'), CH['ch6']['start'] - 0.8, 100, 0.15, (1, 0, 1, 1, 0, 1, 1, 0))
    for sid in ('e14', 'e15', 'e16', 'e17'):
        swell(S(sid) - 1.0, 1.0, 0.06)
    arp([note('D5'), note('A5'), note('F5'), note('A5')], 100, S('e14'), CH['ch6']['start'] - 0.8, 0.02, 'synth', 0.25)

    # CH6 — can humans stop it: hopeful major, warm piano arpeggio
    c6 = CH['ch6']['start']
    pad([D, Amaj, Bm, G], 4.0, c6, CH['final']['start'] + 0.5, 0.07, 2200, seed=61)
    arp([note('D4'), note('F#4'), note('A4'), note('D5'), note('A4'), note('F#4')], 84, S('f2'), CH['final']['start'], 0.03, 'piano', 0.5, echo=True)
    bass_pulse([note('D2'), note('A1'), note('B1'), note('G1')], 84, S('f6'), CH['final']['start'], 0.035, step=1.0, cutoff=300, decay=3)
    pad([chord('D4 F#4 A4'), chord('A3 C#4 E4'), chord('B3 D4 F#4'), chord('G3 B3 D4')], 4.0, S('f6'), CH['final']['start'], 0.04, 3000, seed=62)

    # FINAL — reflective → another possibility (major) → climax → logo → decay
    c7 = CH['final']['start']
    pad([Dm, Bb, F, C], 4.0, c7, S('g6'), 0.07, 1300, seed=71)
    arp([note('D4'), note('A4'), note('F4'), note('A4')], 72, S('g3'), S('g6'), 0.018, 'piano', 1.0)
    pad([D, Amaj, Bm, G], 4.0, S('g6'), S('g12'), 0.075, 2200, seed=72)
    arp([note('D4'), note('F#4'), note('A4'), note('D5'), note('A4'), note('F#4')], 84, S('g7'), S('g12'), 0.028, 'piano', 0.5)
    bass_pulse([note('D2'), note('A1'), note('B1'), note('G1')], 84, S('g8'), S('g12'), 0.04, step=0.5, cutoff=320, decay=4)
    toms(S('g10'), S('g12'), 84, 0.08, (1, 0, 0, 0, 1, 0, 0, 0))
    pad([D, Bm, G, Amaj], 3.6, S('g12'), S('g14') + 0.3, 0.1, 3200, seed=73)
    pad([chord('D5 F#5 A5'), chord('B4 D5 F#5'), chord('G4 B4 D5'), chord('A4 C#5 E5')], 3.6, S('g12'), S('g14') + 0.3, 0.04, 4000, seed=74)
    swell(S('g14') - 1.6, 1.6, 0.12)
    pad([D], 12, S('g14'), TOTAL, 0.09, 1800, att=0.5, rel=6, seed=75)
    drone(note('D1'), S('g14'), TOTAL, 0.1, 260)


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
    duck_m = 1 - 0.62 * k
    duck_a = 1 - 0.4 * k
    duck_s = 1 - 0.3 * k
    mix = m * duck_m * 1.0 + a * duck_a + s * duck_s * 0.9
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
    out = ROOT / 'public/ww3doc/audio/score.wav'
    n = int(min(UNTIL, TOTAL) * SR)
    sf.write(out, mix[:, :n].T, SR, subtype='PCM_16')
    print('wrote', out, f'{n / SR:.1f}s peak {peak:.2f}')


if __name__ == '__main__':
    main()
