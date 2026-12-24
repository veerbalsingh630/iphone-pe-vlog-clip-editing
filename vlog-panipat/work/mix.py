"""
Audio for the vlog: dialogue + ambience from the clips (as placed by build_edl.py), original synthesised
music (music/synth.py) ducked under speech, and small SFX (whooshes, impacts, sticker pops).
Writes work/mix.wav (48 kHz stereo); loudness mastering happens after muxing.
"""
import json, os, sys
import numpy as np, soundfile as sf
VLOG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # vlog-panipat/
PROJECT = os.path.join(os.path.dirname(VLOG), 'the-unknown-era')    # the Remotion project
sys.path.insert(0, os.path.join(VLOG, 'music'))
import synth
from scipy.signal import lfilter, butter, sosfilt

SR = 48000
plan = json.load(open('work/audio_plan.json'))
edl = json.load(open(os.path.join(PROJECT, 'src', 'vlog', 'edl.json')))
T = plan['total']; N = int((T + 1) * SR)
dia = np.zeros((N, 2)); amb = np.zeros((N, 2)); sfx = np.zeros((N, 2))
cache = {}

def src(name):
    if name not in cache:
        x, sr = sf.read(f'work/audio/{name}.wav', dtype='float32', always_2d=True)
        assert sr == SR
        cache[name] = x
    return cache[name]

def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)

def hp(x, f):
    sos = butter(2, f, 'high', fs=SR, output='sos'); return sosfilt(sos, x, axis=0)

# per-clip gain: bring each clip's speech to a common level (loud 80th-percentile RMS of 50 ms windows)
def clip_gain(name, target=-19.0):
    x = src(name).mean(1)
    w = int(0.05 * SR); n = len(x) // w
    r = np.sqrt((x[: n * w].reshape(n, w) ** 2).mean(1) + 1e-12)
    ref = 20 * np.log10(np.percentile(r, 80) + 1e-9)
    return float(np.clip(target - ref, -6, 14))

for p in plan['pieces']:
    if 'sfx' in p: continue
    x = src(p['src']); i0 = int(round(p['a'] * SR)); n = int(round(p['dur'] * SR))
    seg = x[i0:i0 + n].copy()
    if len(seg) < n: seg = np.vstack([seg, np.zeros((n - len(seg), 2), dtype=np.float32)])
    g = 10 ** (clip_gain(p['src']) / 20)
    seg = hp(seg, 90) * g
    fi = int((0.04 if p['kind'] == 'talk' else 0.12) * SR)
    ramp = np.linspace(0, 1, fi)[:, None]
    seg[:fi] *= ramp; seg[-fi:] *= ramp[::-1]
    o = int(round(p['start'] * SR))
    (dia if p['kind'] == 'talk' else amb)[o:o + n] += seg

# ---------- dialogue peak limiter (instant attack, 80 ms release) ----------
def limit(x, ceil=0.5):
    a = np.abs(x).max(1)
    need = np.minimum(1.0, ceil / np.maximum(a, 1e-9))
    rel = np.exp(-1 / (0.08 * SR))
    g = np.empty_like(need); v = 1.0
    for i in range(0, len(need), 32):
        m = need[i:i + 32].min()
        v = m if m < v else 1 - (1 - v) * rel ** 32
        g[i:i + 32] = v
    return x * g[:, None]
dia = limit(dia, 0.5); amb = limit(amb, 0.7)

# ---------- music ----------
music = synth.render(dict(bpm=plan['bpm'], total=T, sections=plan['sections'], risers=plan['risers']))
M = np.zeros((N, 2)); M[: len(music)] = music
# per-section bed level (dB): music leads in montages, sits low under talk
lvl = {'hook': 0.0, 'market': -1.0, 'travel': -1.0, 'talk': -17.0, 'outro': -6.0}
gain = np.zeros(N)
for s in plan['sections']:
    a, b = int(s['start'] * SR), int(s['end'] * SR)
    gain[a:b] = lvl[s['mode']]
# smooth level changes (~250 ms) so the bed glides between sections
k = np.exp(-1 / (0.25 * SR)); gain = lfilter([1 - k], [1, -k], gain)
# duck further under actual speech: 30 ms attack, 450 ms release
env = np.abs(dia).max(1)
att, rel = np.exp(-1 / (0.03 * SR)), np.exp(-1 / (0.45 * SR))
e = np.zeros(N); v = 0.0
step = 64
for i in range(0, N, step):
    x = env[i:i + step].max()
    v = x + (v - x) * (att ** step if x > v else rel ** step)
    e[i:i + step] = v
speechy = np.clip(e / 0.05, 0, 1)
duck_db = -5.0 * speechy * (gain > -12)  # in montage sections, a quick line still pushes the music down
M *= (10 ** ((gain + duck_db) / 20))[:, None]

# ---------- sfx ----------
lib = os.path.join(PROJECT, 'public', 'sound-effects') + '/'
def load(nm, g):
    x, sr = sf.read(lib + nm, dtype='float32', always_2d=True)
    if x.shape[1] == 1: x = np.repeat(x, 2, 1)
    if sr != SR:
        idx = np.arange(0, len(x), sr / SR); x = np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    return x * g
def place(x, t):
    i = int(t * SR); j = min(N, i + len(x)); sfx[i:j] += x[: j - i]
whoosh = load('whoosh-fast.whav'.replace('whav', 'wav'), 0.35)
impact = load('impact.wav', 0.5)
def popsnd():
    n = int(0.09 * SR); t = np.arange(n) / SR
    f = 900 - 500 * t / 0.09
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45) * 0.22
    return np.stack([y, y], 1)
for sh in edl['shots']:
    t0 = sh['from'] / 30
    if sh.get('tr') in ('whip', 'whipL', 'zoom'): place(whoosh, max(0, t0 - 0.12))
for p in plan['pieces']:
    if p.get('sfx') == 'impact': place(impact, p['start'])
    if p.get('sfx') == 'whoosh': place(whoosh, max(0, p['start'] - 0.12))
for tx in edl['texts']:
    if tx['kind'] in ('sticker', 'big'): place(popsnd(), tx['from'] / 30)
    if tx['kind'] == 'chapter': place(whoosh * 1.3, tx['from'] / 30)

out = dia * 1.0 + amb * 10 ** (-13 / 20) + M * 0.55 + sfx
out = out[: int(T * SR)]
peak = np.abs(out).max(); print('peak before', round(float(peak), 3))
if peak > 0.98: out *= 0.98 / peak
sf.write('work/mix.wav', out.astype(np.float32), SR, subtype='PCM_24')
print('wrote work/mix.wav', round(len(out) / SR, 2), 's')
