"""
Original, royalty-free vlog music, synthesised from scratch with numpy (no samples, no downloads).
Upbeat desi-pop travel groove at 112 BPM: kick/clap/hats, dholak-style hand drums, plucky bass,
warm chords, a catchy pluck hook and a bansuri-like lead. The arrangement follows a list of
sections so the energy matches the edit.
usage: python synth.py sections.json out.wav
sections.json: {"bpm":112,"total":sec,"sections":[{"start":s,"end":s,"mode":"hook|talk|travel|market|outro|silence"}],
                "hits":[s,...], "risers":[s,...]}
"""
import json, sys
import numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve

SR = 48000
rng = np.random.default_rng(7)

def env_ad(n, a, d, sr=SR):
    t = np.arange(n) / sr
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4))
    return e

def lp(x, f, order=2):
    sos = butter(order, min(f, SR / 2 * 0.95), 'low', fs=SR, output='sos'); return sosfilt(sos, x)
def hp(x, f, order=2):
    sos = butter(order, f, 'high', fs=SR, output='sos'); return sosfilt(sos, x)
def bp(x, lo, hi, order=2):
    sos = butter(order, [lo, hi], 'band', fs=SR, output='sos'); return sosfilt(sos, x)

def midi(n): return 440.0 * 2 ** ((n - 69) / 12)

def saw(f, n, ph=0.0):
    t = np.arange(n) / SR
    return 2 * ((t * f + ph) % 1.0) - 1

# ---------- instruments (return mono arrays) ----------
def kick(vel=1.0):
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 48 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 6.5)
    click = hp(rng.standard_normal(n), 2500) * np.exp(-t * 220) * 0.25
    return np.tanh((body + click) * 1.6) * vel

def clap(vel=1.0):
    n = int(0.35 * SR); t = np.arange(n) / SR
    nz = bp(rng.standard_normal(n), 900, 5200)
    e = np.zeros(n)
    for k, o in enumerate((0, 0.011, 0.022)):
        i = int(o * SR); e[i:] += np.exp(-(t[: n - i]) * (140 if k < 2 else 18))
    return nz * e * 0.55 * vel

def hat(open_=False, vel=1.0):
    n = int((0.32 if open_ else 0.06) * SR); t = np.arange(n) / SR
    nz = hp(rng.standard_normal(n), 7500, 3)
    return nz * np.exp(-t * (11 if open_ else 75)) * 0.22 * vel

def shaker(vel=1.0):
    n = int(0.09 * SR); t = np.arange(n) / SR
    nz = bp(rng.standard_normal(n), 4000, 11000)
    return nz * np.sin(np.pi * np.minimum(1, t / 0.09)) ** 2 * 0.12 * vel

def dholak(kind, vel=1.0):
    """hand-drum voices: 'dha' (low, pitch bend), 'na' (ringing high), 'ti' (dry slap)"""
    if kind == 'dha':
        n = int(0.5 * SR); t = np.arange(n) / SR
        f = 95 + 70 * np.exp(-t * 14)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
        x += bp(rng.standard_normal(n), 200, 1200) * np.exp(-t * 60) * 0.3
        return x * 0.8 * vel
    if kind == 'na':
        n = int(0.4 * SR); t = np.arange(n) / SR
        f0 = 410
        x = sum(a * np.sin(2 * np.pi * f0 * h * t) for h, a in ((1, 1), (2.02, 0.5), (3.01, 0.33), (4.1, 0.2)))
        x = x * np.exp(-t * 13) + bp(rng.standard_normal(n), 1500, 6000) * np.exp(-t * 90) * 0.4
        return x * 0.32 * vel
    n = int(0.12 * SR); t = np.arange(n) / SR
    return bp(rng.standard_normal(n), 700, 4000) * np.exp(-t * 55) * 0.35 * vel

def bass_note(f, dur, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = 0.6 * saw(f, n) + 0.5 * np.sin(2 * np.pi * f * t)
    cutoff_env = 300 + 1400 * np.exp(-t * 12)
    # time-varying LP approximated in 2 blocks
    y = lp(x, 900) * 0.6 + lp(x, 260) * 0.6
    y = y * env_ad(n, 0.004, dur * 0.9) * vel
    return np.tanh(y * 1.4) * 0.55

def ep_note(f, dur, vel=1.0):
    """soft electric-piano-ish tone"""
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t + 1.2 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 4))
    return x * env_ad(n, 0.005, 0.9) * 0.22 * vel

def pad_chord(freqs, dur, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for f in freqs:
        for dt in (-0.12, 0.0, 0.11):
            x += saw(f * 2 ** (dt / 12), n, rng.random())
    x = lp(x / (len(freqs) * 3), 2400)
    a = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.12).clip(0, 1)
    return x * a * 0.5 * vel

def pluck(f, dur, vel=1.0, bright=1.0):
    n = int(min(dur, 0.6) * SR) + int(0.25 * SR); t = np.arange(n) / SR
    mod = (2.5 * bright) * np.exp(-t * 18)
    x = np.sin(2 * np.pi * f * t + mod * np.sin(2 * np.pi * f * 3 * t))
    x += 0.35 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 10)
    return x * env_ad(n, 0.002, 0.22) * 0.3 * vel

def flute(f, dur, vel=1.0, glide_from=None):
    n = int(dur * SR); t = np.arange(n) / SR
    ff = np.full(n, f)
    if glide_from:
        g = np.minimum(1, t / 0.09); ff = glide_from + (f - glide_from) * (1 - (1 - g) ** 2)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.4 * t) * np.minimum(1, t / 0.25)
    ph = 2 * np.pi * np.cumsum(ff * vib) / SR
    x = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    breath = bp(rng.standard_normal(n), 1200, 5000) * 0.05
    a = np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.08).clip(0, 1)
    return (x + breath) * a * 0.2 * vel

def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    nz = rng.standard_normal(n)
    out = np.zeros(n); blk = 2048
    for i in range(0, n, blk):
        k = i / n
        seg = nz[i:i + blk]
        out[i:i + blk] = bp(seg, 300 + 5000 * k ** 2, 900 + 9000 * k ** 2)
    return out * (t / dur) ** 2 * 0.35

def impact():
    n = int(1.6 * SR); t = np.arange(n) / SR
    f = 38 + 60 * np.exp(-t * 6)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
    x += lp(rng.standard_normal(n), 1800) * np.exp(-t * 9) * 0.4
    return np.tanh(x * 1.3) * 0.8

# ---------- composition ----------
# A minor: Am - F - C - G (one bar each)
CHORDS = [(57, [57, 60, 64, 69]), (53, [53, 57, 60, 65]), (48, [55, 60, 64, 67]), (55, [55, 59, 62, 67])]
# hook on an 8th-note grid per bar (midi or None)
HOOK = [
    [76, None, 81, None, 79, 76, None, 74],
    [72, None, 74, 76, None, None, 69, None],
    [67, None, 72, None, 74, 76, 79, None],
    [76, 74, None, 71, None, 67, None, None],
]
# bansuri-like phrase (quarter-note grid, with glides) for market/hook energy
FLUTE = [
    [(81, 1.5, 79), (79, 0.5, None), (76, 1, None), (74, 1, 76)],
    [(72, 2, 74), (74, 1, None), (76, 1, None)],
    [(79, 1.5, 81), (76, 0.5, None), (74, 1, None), (72, 1, None)],
    [(71, 2, 72), (67, 2, None)],
]
DHOLAK = ['dha', None, 'na', 'ti', 'na', None, 'dha', 'na', 'dha', None, 'na', 'ti', 'na', 'ti', 'dha', 'na']

def render_section(mode, dur, bpm=112, intro_hit=False):
    """one section of music, its beat grid starting at 0; returns stereo (n, 2) incl. a short tail"""
    beat = 60 / bpm; bar = beat * 4; s16 = beat / 4
    N = int((dur + 2.5) * SR)
    L = {k: np.zeros(N) for k in ('kick', 'drums', 'bass', 'chords', 'lead', 'fx')}

    def put(track, x, t):
        i = int(round(t * SR))
        if i >= N or i + len(x) <= 0 or t >= dur: return
        j = min(N, i + len(x)); L[track][max(0, i):j] += x[max(0, -i): j - i]

    m = mode
    hi = m in ('hook', 'market'); mid = m == 'travel'; soft = m in ('talk', 'outro')
    nbars = int(np.ceil(dur / bar))
    for b in range(nbars):
        t0 = b * bar
        root, notes = CHORDS[b % 4]
        for q in range(16):
            t = t0 + q * s16 + (0.018 if q % 2 else 0)
            if hi or mid:
                if q % 4 == 0: put('kick', kick(1.0 if hi else 0.85), t)
                if q in (4, 12): put('drums', clap(1.0 if hi else 0.8), t)
                if q % 2 == 0: put('drums', hat(False, 0.9 if q % 4 else 0.6), t)
                if hi and q % 4 == 2: put('drums', hat(True, 0.5), t)
                put('drums', shaker(0.8 if q % 2 else 0.5), t)
                k = DHOLAK[q]
                if k and (hi or q % 2 == 0): put('drums', dholak(k, 0.9 if hi else 0.7), t)
            elif soft:
                if q in (0, 10): put('kick', kick(0.45), t)
                if q in (4, 12): put('drums', clap(0.35), t)
                if q % 2 == 0: put('drums', hat(False, 0.45), t)
                if q in (2, 6, 10, 14): put('drums', dholak('na', 0.4), t)
        for e in range(8):
            if soft and e % 2: continue
            f = midi(root - 12 + (12 if (e % 4 == 3 and not soft) else 0))
            put('bass', bass_note(f, beat / 2 * 0.95, 0.95 if not soft else 0.6), t0 + e * beat / 2)
        if hi or mid:
            put('chords', pad_chord([midi(n) for n in notes], min(bar, dur - t0 + 0.05), 0.8 if hi else 0.7), t0)
        else:
            for q in (0, 1.5, 3):
                for n_ in notes[1:]:
                    put('chords', ep_note(midi(n_), beat * 1.4, 0.8), t0 + q * beat)
        if hi or mid or (soft and b % 8 >= 4):
            for e, n_ in enumerate(HOOK[b % 4]):
                if n_ is None: continue
                put('lead', pluck(midi(n_ - (12 if soft else 0)), beat / 2, 1.0 if hi else 0.75, 1.0 if hi else 0.6), t0 + e * beat / 2)
        if hi and (b // 4) % 2 == 1:
            q = 0.0
            for n_, ln, gl in FLUTE[b % 4]:
                put('lead', flute(midi(n_), ln * beat * 0.98, 1.0, midi(gl) if gl else None), t0 + q * beat)
                q += ln
    if intro_hit:
        put('fx', impact(), 0.0)
    kenv = np.abs(L['kick']); a_ = np.exp(-1 / (0.09 * SR))
    kenv = lfilter([1 - a_], [1, -a_], kenv)
    duck = 1 - 0.55 * np.clip(kenv / (kenv.max() + 1e-9) * 2.2, 0, 1)
    L['bass'] *= duck; L['chords'] *= duck
    return L

def reverb(x, secs=1.6, mix=0.22):
    n = int(secs * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t * 4.5); ir = lp(ir, 6000); ir /= np.sqrt((ir ** 2).sum())
    return fftconvolve(x, ir)[: len(x)] * mix

def stereo(x, width_ms):
    d = int(width_ms / 1000 * SR)
    return x.copy(), (np.concatenate([np.zeros(d), x[:-d]]) if d else x.copy())

def render(cfg):
    """sections: [{start, end, mode, hit?}], risers: [t...]; each section restarts the beat grid at its start"""
    bpm = cfg.get('bpm', 112); total = cfg['total']; N = int((total + 3) * SR)
    T = {k: np.zeros(N) for k in ('kick', 'drums', 'bass', 'chords', 'lead', 'fx')}
    for sec in cfg['sections']:
        if sec['mode'] == 'silence': continue
        d = sec['end'] - sec['start']
        Ls = render_section(sec['mode'], d, bpm, sec.get('hit', False))
        i0 = int(sec['start'] * SR); n = int(d * SR)
        fade_in = int(0.03 * SR); tail = int(0.35 * SR)
        for k, x in Ls.items():
            x = x.copy()
            x[:fade_in] *= np.linspace(0, 1, fade_in)
            # let the section ring briefly past its end, then fade
            e = min(len(x), n + tail); x[n:e] *= np.linspace(1, 0, e - n); x[e:] = 0
            j = min(N, i0 + len(x)); T[k][i0:j] += x[: j - i0]
    for t in cfg.get('risers', []):
        r = riser(1.6); i = int(t * SR) - len(r)
        if i >= 0: T['fx'][i:i + len(r)] += r
    mixL = np.zeros(N); mixR = np.zeros(N)
    gains = {'kick': 0.72, 'drums': 0.8, 'bass': 0.55, 'chords': 0.8, 'lead': 1.0, 'fx': 0.7}
    for k, x in T.items():
        x = x * gains[k]
        if k in ('chords', 'lead'):
            l, r = stereo(x + reverb(x, 1.8, 0.35), 11 if k == 'chords' else 7)
        elif k == 'drums':
            l, r = stereo(x + reverb(x, 0.9, 0.12), 3)
        elif k == 'fx':
            l, r = stereo(x + reverb(x, 2.5, 0.4), 9)
        else:
            l, r = x, x
        mixL += l; mixR += r
    m = np.stack([mixL, mixR], 1)
    m = hp(m.T, 28).T
    peak = np.abs(m).max() + 1e-9
    m = np.tanh(m / peak * 1.6) / np.tanh(1.6) * 0.89
    end = int(total * SR); fo = int(2.5 * SR)
    m[end - fo:end] *= np.linspace(1, 0, fo)[:, None]; m[end:] = 0
    return m[:end]

if __name__ == '__main__':
    import soundfile as sf
    cfg = json.load(open(sys.argv[1]))
    out = render(cfg)
    sf.write(sys.argv[2], out.astype(np.float32), SR, subtype='PCM_24')
    print('wrote', sys.argv[2], out.shape[0] / SR, 's')
