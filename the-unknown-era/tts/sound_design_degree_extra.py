# ============================================================================= degree film: extra hits, beds, score
# (appended by tts/build_sound_design_degree.py after the shared synth toolkit of sound_design_aidoc.py)

def _env(n, a, r_):
    t = secs(n)
    return (np.minimum(1, t / max(a, 1e-4)) * np.exp(-t * r_)).astype(np.float32)


def _sweep(f0, f1, dur, kind='sine', curve=1.0):
    n = int(dur * SR)
    f = f0 + (f1 - f0) * np.linspace(0, 1, n) ** curve
    return osc(f, n, kind)


def h_pop():
    n = int(0.09 * SR)
    x = _sweep(900, 260, 0.09) * np.exp(-secs(n) * 30)
    x[:200] += _burst(200 / SR, 2000, 8000, 300, 0.6)[:200]
    return x.astype(np.float32)


def h_boing():
    n = int(0.75 * SR)
    t = secs(n)
    f = 170 * (1 + 0.5 * t) + 90 * np.sin(2 * np.pi * 13 * t) * np.exp(-t * 3)
    return (osc(f, n, 'tri') * np.exp(-t * 4) * 0.9).astype(np.float32)


def h_sadtrombone():
    parts = [(note('D4'), 0.38), (note('C#4'), 0.38), (note('C4'), 0.38), (note('B3'), 1.3)]
    out = []
    for i, (f, d) in enumerate(parts):
        n = int(d * SR)
        t = secs(n)
        vib = 1 + (0.03 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.3) if i == 3 else 0)
        x = filt(osc(f * vib, n, 'saw'), 'lowpass', 1400) * env_adsr(n, 0.04, 0.1, 0.85, 0.12)
        out.append(x)
    return (np.concatenate(out) * 0.7).astype(np.float32)


def h_crickets():
    n = int(2.2 * SR)
    x = np.zeros(n, np.float32)
    for k in np.arange(0.05, 2.0, 0.55):
        for j in range(3):
            m = int(0.035 * SR)
            c = osc(4600, m) * np.sin(np.linspace(0, np.pi, m)) * 0.5
            i = int((k + j * 0.06) * SR)
            x[i:i + m] += c[: max(0, n - i)]
    return x


def h_ding():
    n = int(2.0 * SR)
    t = secs(n)
    f = note('E6')
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.5) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 10)
    return (x * 0.6).astype(np.float32)


def h_bell():
    n = int(1.6 * SR)
    t = secs(n)
    f = 1900
    tone = np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.3 * t) + 0.3 * np.sin(2 * np.pi * f * 3.1 * t)
    am = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 22 * t))
    return (tone * am * env_adsr(n, 0.01, 0.1, 0.9, 0.3) * 0.35).astype(np.float32)


def h_cash():
    x = tom(180, 0.2, 0.7, 0.8)
    d = h_ding()
    out = np.zeros(int(0.15 * SR) + len(d), np.float32)
    out[: len(x)] += x
    out[int(0.15 * SR):] += d * 0.9
    return out


def h_coin():
    a = int(0.07 * SR)
    b = int(0.35 * SR)
    x = np.concatenate([osc(988, a, 'square') * 0.5, osc(1319, b, 'square') * np.exp(-secs(b) * 8) * 0.5])
    return filt(x, 'lowpass', 6000).astype(np.float32)


def h_sparkle():
    n = int(0.9 * SR)
    x = np.zeros(n, np.float32)
    r = np.random.default_rng(int(RNG.integers(0, 1e6)))
    for k in range(14):
        f = 2000 + k * 220 + r.uniform(-100, 100)
        y = pluck(f, 0.4, 'bell', 0.25)
        i = int(k * 0.045 * SR)
        x[i:i + len(y)] += y[: max(0, n - i)]
    return x


def h_swell():
    n = int(2.6 * SR)
    t = secs(n)
    x = np.zeros(n, np.float32)
    for f in chord('D4 F#4 A4 D5'):
        x += pad_voice(f, n, 2400, seed=int(f)) * 0.5
    e = (np.minimum(1, t / 0.9) ** 2 * np.exp(-np.maximum(0, t - 0.9) * 1.5)).astype(np.float32)
    return x * e * 0.6


def h_sting():
    n = int(1.8 * SR)
    t = secs(n)
    x = boom(1.8, 50, 0.8, 0.4)[:n]
    cl = sum(filt(osc(f, n, 'saw'), 'lowpass', 2200) for f in chord('D3 Eb3 A3 Bb3 D4'))
    x = x + cl * np.exp(-t * 2.2) * 0.25
    return x.astype(np.float32)


def h_drop():
    n = int(1.6 * SR)
    t = secs(n)
    x = _sweep(140, 34, 1.6, 'sine', 0.5) * np.exp(-t * 1.6) + 0.3 * filt(brown(n), 'lowpass', 120) * np.exp(-t * 2)
    return x.astype(np.float32)


def h_whistle():
    n = int(1.4 * SR)
    t = secs(n)
    x = osc(520, n, 'tri') + 0.8 * osc(655, n, 'tri') + 0.5 * osc(780, n, 'tri') + filt(white(n), 'bandpass', [600, 2400]) * 0.4
    return (filt(x, 'lowpass', 2600) * env_adsr(n, 0.05, 0.1, 0.9, 0.3) * 0.4).astype(np.float32)


def h_tick():
    return _burst(0.03, 2000, 7000, 200, 0.8)


def h_slide():
    n = int(0.55 * SR)
    t = secs(n)
    f = np.linspace(1500, 450, n) * (1 + 0.04 * np.sin(2 * np.pi * 9 * t))
    return (osc(f, n, 'sine') * env_adsr(n, 0.02, 0.05, 0.9, 0.05) * 0.6).astype(np.float32)


def h_fall():
    n = int(1.3 * SR)
    t = secs(n)
    return (osc(np.linspace(1900, 260, n), n, 'sine') * env_adsr(n, 0.02, 0.1, 0.9, 0.1) * 0.5).astype(np.float32)


def h_clank():
    n = int(0.6 * SR)
    t = secs(n)
    x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((420, 9), (1130, 12), (2380, 16), (3710, 22)))
    x = x * 0.3 + _burst(0.6, 1500, 6000, 50, 0.4)
    return x.astype(np.float32)


def h_clunk():
    x = tom(110, 0.3, 1.0, 0.6)
    b = _burst(0.05, 800, 3000, 90, 0.5)
    x[: len(b)] += b
    return x


def h_thump():
    return tom(65, 0.45, 1.0, 0.4)


def h_fanfare():
    out = np.zeros(int(1.5 * SR), np.float32)
    for st_, dur, ch in ((0.0, 0.14, 'C4 E4 G4'), (0.16, 0.14, 'C4 E4 G4'), (0.32, 1.0, 'C4 F4 A4 C5')):
        n = int(dur * SR)
        x = sum(filt(osc(f, n, 'saw'), 'lowpass', 2600) for f in chord(ch)) * env_adsr(n, 0.02, 0.06, 0.85, 0.1)
        i = int(st_ * SR)
        out[i:i + n] += x[: len(out) - i]
    return out * 0.35


def h_fizzle():
    n = int(1.1 * SR)
    t = secs(n)
    x = sweep_filter(white(n), 3000, 400, 'bandpass', 0.6) * (0.5 + 0.5 * (np.sin(2 * np.pi * 17 * t) > 0)) * np.exp(-t * 2)
    return x.astype(np.float32)


def h_flap():
    n = int(0.9 * SR)
    x = np.zeros(n, np.float32)
    for k in np.arange(0, 0.85, 0.045):
        c = _burst(0.02, 1500, 6000, 250, 0.7)
        i = int(k * SR)
        x[i:i + len(c)] += c[: max(0, n - i)]
    return x


def h_laugh():
    n = int(1.6 * SR)
    t = secs(n)
    x = np.zeros(n, np.float32)
    r = np.random.default_rng(int(RNG.integers(0, 1e6)))
    for v in range(7):
        rate = r.uniform(5, 7)
        f0 = r.uniform(140, 300)
        voice = filt(osc(f0 * (1 + 0.05 * np.sin(2 * np.pi * rate * t)), n, 'saw'), 'bandpass', [400, 1800])
        voice += filt(white(n), 'bandpass', [600, 2500]) * 0.6
        am = np.clip(np.sin(2 * np.pi * rate * t + r.random() * 6), 0, 1) ** 2
        x += voice * am * env_adsr(n, 0.1, 0.2, 0.8, 0.4) * r.uniform(0.5, 1)
    return (x * 0.12).astype(np.float32)


def h_clap():
    return _burst(0.08, 900, 5000, 60, 1.0)


def h_door():
    n = int(0.7 * SR)
    t = secs(n)
    creak = filt(osc(110 * (1 + 0.3 * np.sin(2 * np.pi * 3 * t)), n, 'saw'), 'bandpass', [600, 2400]) * env_adsr(n, 0.05, 0.1, 0.8, 0.1) * 0.4
    th = tom(80, 0.5, 1.0, 0.5)
    out = np.zeros(n + len(th), np.float32)
    out[:n] += creak
    out[n:] += th
    return out


def h_drone():
    n = int(2.2 * SR)
    t = secs(n)
    x = filt(osc(190 * (1 + 0.02 * np.sin(2 * np.pi * 0.7 * t)), n, 'saw') + 0.6 * osc(383, n, 'saw'), 'bandpass', [200, 3000])
    return (x * (0.8 + 0.2 * np.sin(2 * np.pi * 31 * t)) * env_adsr(n, 0.3, 0.1, 0.9, 0.4) * 0.3).astype(np.float32)


def h_hum():
    n = int(1.6 * SR)
    x = osc(120, n) + 0.5 * osc(240, n) + 0.3 * osc(360, n, 'saw')
    return (filt(x, 'lowpass', 900) * env_adsr(n, 0.2, 0.1, 0.9, 0.4) * 0.4).astype(np.float32)


def h_alarm():
    n = int(1.4 * SR)
    t = secs(n)
    f = np.where((t * 4).astype(int) % 2 == 0, 880, 660)
    return (filt(osc(f, n, 'square'), 'lowpass', 3000) * 0.3).astype(np.float32)


def h_buzzer():
    n = int(0.7 * SR)
    x = osc(110, n, 'square') + osc(116, n, 'square')
    return (filt(x, 'lowpass', 1800) * env_adsr(n, 0.01, 0.05, 0.9, 0.05) * 0.35).astype(np.float32)


def h_bubble():
    n = int(0.9 * SR)
    x = np.zeros(n, np.float32)
    r = np.random.default_rng(int(RNG.integers(0, 1e6)))
    for k in r.uniform(0, 0.8, 9):
        m = int(0.05 * SR)
        f0 = r.uniform(300, 700)
        y = _sweep(f0, f0 * 2.4, 0.05) * np.sin(np.linspace(0, np.pi, m)) * 0.4
        i = int(k * SR)
        x[i:i + m] += y[: max(0, n - i)]
    return x


def h_chalk():
    n = int(0.6 * SR)
    t = secs(n)
    return (filt(white(n), 'bandpass', [2000, 6000]) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * t))) * env_adsr(n, 0.02, 0.1, 0.8, 0.1) * 0.5).astype(np.float32)


def h_page():
    n = int(0.35 * SR)
    t = secs(n)
    return (sweep_filter(white(n), 1200, 6000, 'bandpass', 0.7) * np.sin(np.linspace(0, np.pi, n)) ** 2 * 0.7).astype(np.float32)


def h_pages():
    p = h_page()
    out = np.zeros(int(0.9 * SR) + len(p), np.float32)
    for k in (0, 0.3, 0.6):
        i = int(k * SR)
        out[i:i + len(p)] += p
    return out


def h_phone():
    n = int(1.2 * SR)
    t = secs(n)
    x = (osc(440, n) + osc(480, n)) * (np.sin(2 * np.pi * 20 * t) > 0)
    x *= (t < 0.5) | (t > 0.65)
    return (filt(x, 'bandpass', [300, 3000]) * 0.3).astype(np.float32)


def h_poof():
    n = int(0.6 * SR)
    t = secs(n)
    return (filt(white(n), 'lowpass', 1600) * np.minimum(1, t / 0.03) * np.exp(-t * 6) * 0.8).astype(np.float32)


def h_pour():
    n = int(1.5 * SR)
    x = filt(white(n), 'bandpass', [400, 2000]) * 0.15 * env_adsr(n, 0.1, 0.1, 0.8, 0.3)
    b = h_bubble()
    x[: len(b)] += b * 0.7
    return x.astype(np.float32)


def h_printer():
    n = int(1.5 * SR)
    t = secs(n)
    return (filt(white(n), 'bandpass', [1000, 4000]) * (np.sin(2 * np.pi * 28 * t) > 0.3) * 0.45).astype(np.float32)


def h_ratchet():
    n = int(0.6 * SR)
    x = np.zeros(n, np.float32)
    for k in np.arange(0, 0.55, 0.05):
        c = _burst(0.015, 2000, 6000, 300, 0.9)
        i = int(k * SR)
        x[i:i + len(c)] += c[: max(0, n - i)]
    return x


def h_rewind():
    n = int(0.8 * SR)
    t = secs(n)
    f = 400 + 1600 * np.abs(np.sin(2 * np.pi * 7 * t))
    return (filt(osc(f, n, 'saw'), 'bandpass', [500, 4000]) * env_adsr(n, 0.02, 0.1, 0.8, 0.1) * 0.25).astype(np.float32)


def h_rocket():
    n = int(2.6 * SR)
    t = secs(n)
    x = filt(brown(n), 'lowpass', 500) * 0.9 + sweep_filter(white(n), 300, 3000, 'bandpass', 0.7) * 0.3
    return (x * np.minimum(1, t / 0.3) * np.exp(-np.maximum(0, t - 1.2) * 1.5)).astype(np.float32)


def h_scan():
    n = int(1.0 * SR)
    t = secs(n)
    return (_sweep(600, 2400, 1.0) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * t)) * env_adsr(n, 0.05, 0.1, 0.8, 0.1) * 0.25).astype(np.float32)


def h_scratch():
    n = int(0.45 * SR)
    t = secs(n)
    f = 800 + 700 * np.sin(2 * np.pi * 4.5 * t)
    return (filt(osc(f, n, 'saw'), 'bandpass', [300, 3000]) * 0.3 + filt(white(n), 'bandpass', [1000, 5000]) * 0.3).astype(np.float32) * env_adsr(n, 0.01, 0.05, 0.9, 0.05)


def h_servo():
    n = int(0.6 * SR)
    t = secs(n)
    f = 300 + 300 * np.sin(np.pi * t / 0.6)
    return (filt(osc(f, n, 'saw'), 'bandpass', [400, 2500]) * env_adsr(n, 0.03, 0.05, 0.9, 0.08) * 0.25).astype(np.float32)


def h_shh():
    n = int(0.9 * SR)
    return (filt(white(n), 'highpass', 3000) * env_adsr(n, 0.08, 0.1, 0.8, 0.3) * 0.5).astype(np.float32)


def h_sigh():
    n = int(1.2 * SR)
    return (sweep_filter(white(n), 1500, 400, 'bandpass', 0.8) * np.sin(np.linspace(0, np.pi, n)) * 0.5).astype(np.float32)


def h_snap():
    return h_crack()


def h_suck():
    return whoosh(0.6, True, 1.0)[::-1].copy()


def h_swoosh():
    return whoosh(0.35, True, 1.0)


def h_yawn():
    n = int(1.4 * SR)
    t = secs(n)
    f = 180 + 60 * np.sin(np.pi * t / 1.4)
    x = osc(f, n, 'saw')
    x = sweep_filter(x, 400, 1200, 'bandpass', 1.2)
    return (x * np.sin(np.linspace(0, np.pi, n)) * 0.25).astype(np.float32)


HITS.update({
    'pop': (h_pop, 0.3), 'boing': (h_boing, 0.3), 'sadtrombone': (h_sadtrombone, 0.3), 'crickets': (h_crickets, 0.18),
    'ding': (h_ding, 0.22), 'bell': (h_bell, 0.22), 'cash': (h_cash, 0.25), 'coin': (h_coin, 0.14), 'sparkle': (h_sparkle, 0.2),
    'swell': (h_swell, 0.22), 'sting': (h_sting, 0.42), 'drop': (h_drop, 0.45), 'whistle': (h_whistle, 0.25), 'tick': (h_tick, 0.25),
    'slide': (h_slide, 0.22), 'fall': (h_fall, 0.25), 'clank': (h_clank, 0.3), 'clunk': (h_clunk, 0.35), 'thump': (h_thump, 0.4),
    'fanfare': (h_fanfare, 0.3), 'fizzle': (h_fizzle, 0.3), 'flap': (h_flap, 0.25), 'laugh': (h_laugh, 0.35), 'clap': (h_clap, 0.35),
    'door': (h_door, 0.3), 'drone': (h_drone, 0.25), 'hum': (h_hum, 0.2), 'alarm': (h_alarm, 0.18), 'buzzer': (h_buzzer, 0.25),
    'bubble': (h_bubble, 0.25), 'chalk': (h_chalk, 0.2), 'page': (h_page, 0.25), 'pages': (h_pages, 0.25), 'phone': (h_phone, 0.2),
    'poof': (h_poof, 0.35), 'pour': (h_pour, 0.25), 'printer': (h_printer, 0.2), 'ratchet': (h_ratchet, 0.3), 'rewind': (h_rewind, 0.3),
    'rocket': (h_rocket, 0.35), 'scan': (h_scan, 0.25), 'scratch': (h_scratch, 0.35), 'servo': (h_servo, 0.25), 'shh': (h_shh, 0.25),
    'sigh': (h_sigh, 0.3), 'snap': (h_snap, 0.4), 'suck': (h_suck, 0.22), 'swoosh': (h_swoosh, 0.2), 'yawn': (h_yawn, 0.25),
})

_base_bed2 = bed2
ALIAS.update({'plane': 'jets', 'water': 'river', 'office-night': 'office', 'game': 'arcade', 'void': 'space'})


def bed2(tag, dur, seed):  # noqa: F811  (extends the shared beds with this film's)
    n = int(dur * SR)
    t = secs(n)
    r = np.random.default_rng(seed)

    def st(x, w=0.6):
        return np.stack([x, np.roll(x, int(0.011 * SR))]) * w

    def scatter(z, fn, rate, pan=0.8, g=1.0):
        for k in r.uniform(0, dur, max(1, int(dur * rate))):
            x = fn()
            i = int(k * SR)
            z[:, i:i + len(x)] += panlr(x[: max(0, n - i)], r.uniform(-pan, pan)) * g

    if tag == 'campus':
        z = _base_bed2('birds', dur, seed)
        z += st(h_crowd(dur, False) * 0.12)
        return z
    if tag == 'dawn':
        z = _base_bed2('birds', dur, seed) * 0.8
        z += st(filt(pink(n, seed), 'bandpass', [200, 700]) * 0.15)
        return z
    if tag == 'cheer':
        z = st(h_crowd(dur, False) * 0.4)
        scatter(z, lambda: _burst(0.03, 1500, 7000, 150, 0.8), 3, 0.9, 0.3)
        return z
    if tag == 'hall':
        return st(h_crowd(dur, False) * 0.25 + filt(brown(n, seed), 'lowpass', 200) * 0.2)
    if tag == 'gameshow':
        z = st(h_crowd(dur, False) * 0.3)
        z += _base_bed2('arcade', dur, seed) * 0.6
        return z
    if tag in ('city-future', 'future'):
        z = _base_bed2('ai', dur, seed) * 0.8
        if tag == 'city-future':
            scatter(z, lambda: whoosh(1.2, True, 0.5), 0.4, 0.9, 0.4)
        return z
    if tag == 'library':
        z = st(filt(brown(n, seed), 'lowpass', 220) * 0.1)
        for k in np.arange(0, dur, 1.0):
            c = _burst(0.02, 2000, 6000, 220, 0.35)
            i = int(k * SR)
            z[:, i:i + len(c)] += panlr(c[: max(0, n - i)], 0.4)
        scatter(z, h_page, 0.15, 0.8, 0.5)
        return z
    if tag in ('machine', 'workshop'):
        z = _base_bed2('factory', dur, seed) * (0.7 if tag == 'workshop' else 1.0)
        scatter(z, h_servo if tag == 'machine' else h_clank, 0.5, 0.8, 0.4)
        return z
    if tag == 'mystic':
        x = sum(osc(f * (1 + 0.002 * np.sin(2 * np.pi * 0.2 * t + f)), n) for f in chord('A5 E6 B6')) * 0.05
        return st(x + filt(pink(n, seed), 'bandpass', [3000, 8000]) * 0.04, 1)
    if tag == 'station':
        z = _base_bed2('road', dur, seed) * 0.5
        z += st(h_crowd(dur, False) * 0.2)
        return z
    if tag == 'storm':
        z = _base_bed2('rain', dur, seed)
        z += _base_bed2('wind', dur, seed) * 0.8
        return z
    return _base_bed2(tag, dur, seed)


AMB_GAIN.update({
    'campus': 0.08, 'dawn': 0.07, 'cheer': 0.08, 'hall': 0.08, 'gameshow': 0.08, 'city-future': 0.07, 'future': 0.07, 'library': 0.08,
    'machine': 0.08, 'workshop': 0.08, 'mystic': 0.07, 'station': 0.08, 'storm': 0.1, 'plane': 0.09, 'water': 0.07, 'office-night': 0.06,
    'game': 0.07, 'void': 0.05,
})


def pizz(notes, bpm, start, end, gain=0.04, step=0.5, pan=0.2):
    """comic pizzicato walk (sneaky/funny moments)"""
    beat = 60 / bpm
    t = start
    i = 0
    while t < end:
        f = notes[i % len(notes)]
        n = int(0.35 * SR)
        x = (osc(f, n, 'tri') + 0.3 * osc(f * 2, n)) * np.exp(-secs(n) * 14)
        add(music, x.astype(np.float32), t, gain, pan if i % 2 else -pan)
        t += beat * step
        i += 1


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
    Em = chord('E3 G3 B3 E4')
    cluster = [note('D3'), note('Eb3'), note('A3'), note('Bb3')]
    T = TOTAL
    c = {k: v['start'] for k, v in CH.items()}

    # INTRO (0 – 57): heartbeat drone → nostalgic piano (four years, the big day) → comic "twice" → secure
    # sunrise → the machine (tension drive) → Musk on stage (drama) → title hit
    drone(note('D1'), 0.0, S('i2'), 0.1, 300)
    pad([cluster], 6.0, 0.5, S('i2'), 0.03, 900, att=3, rel=1)
    pad([D, Bm, G, Amaj], 3.0, S('i2'), S('i6'), 0.06, 2200, seed=2)
    arp([note('D4'), note('F#4'), note('A4'), note('D5'), note('A4'), note('F#4')], 96, S('i2'), S('i6'), 0.024, 'piano', 0.5)
    pizz([note('D4'), note('A3'), note('D4'), note('F4')], 120, S('i6'), S('i7'), 0.05)
    pad([D, G, Amaj, D], 2.6, S('i7'), S('i8'), 0.08, 2600, seed=3)
    drone(note('D1'), S('i8'), S('i10'), 0.1, 260)
    bass_pulse([note('D2')], 120, S('i8'), S('i10') - 0.3, 0.05, step=0.25, cutoff=320, decay=12)
    arp([note('D5'), note('Eb5'), note('A4'), note('Bb4')], 120, S('i8'), S('i10') - 0.3, 0.02, 'synth', 0.25)
    toms(S('i9'), S('i10') - 0.4, 120, 0.12)
    swell(S('i10') - 1.4, 1.4, 0.12)
    pad([Dm, Bb, Gm, A], 3.0, S('i10'), c['ch1'] - 1.0, 0.07, 1500, seed=4)
    toms(S('i10'), S('i12') - 0.5, 104, 0.14, (1, 0, 1, 1, 0, 1, 1, 0))
    swell(c['ch1'] - 2.2, 1.8, 0.13)

    # CH1 (57 – 125): the world is changing faster: curious tech pulse that builds, chips/robots drive,
    # library comedy (sparse), the receipt reveal (tension)
    c1 = c['ch1']
    pad([Dm, Bb, F, C], 4.0, c1, S('c6'), 0.06, 1800, seed=11)
    arp([note('D4'), note('A4'), note('F4'), note('C5')], 108, c1 + 0.3, S('c6'), 0.022, 'synth', 0.25, pan=0.2)
    bass_pulse([note('D2'), note('Bb1'), note('F2'), note('C2')], 108, S('c4'), S('c6'), 0.045, step=0.5)
    toms(S('c5'), S('c6') - 0.5, 108, 0.11)
    pad([F, C, Dm, Bb], 3.2, S('c6'), S('c9'), 0.06, 2000, seed=12)
    pizz([note('F4'), note('C4'), note('A3'), note('C4')], 108, S('c8'), S('c10'), 0.045)
    drone(note('D1'), S('c10'), c['ch2'] + 0.6, 0.09, 260)
    pad([cluster], 5.0, S('c10'), c['ch2'] + 0.4, 0.045, 900, seed=13)
    ticks(S('c10'), c['ch2'], 96, 0.022)

    # CH2 (125 – 200): the factory model: mechanical clockwork ostinato; comedy (capital, cookbook, quiz show)
    # with pizzicato; debt mountain tension; "the world needs people who..." hopeful lift
    c2 = c['ch2']
    pad([Dm, Gm, Bb, A], 4.0, c2, S('e5'), 0.055, 1300, seed=21)
    ticks(c2 + 0.4, S('e5'), 112, 0.03)
    bass_pulse([note('D2'), note('G1'), note('Bb1'), note('A1')], 112, S('e2'), S('e5'), 0.04, step=0.5)
    pizz([note('D4'), note('F4'), note('A4'), note('F4'), note('E4'), note('C#4')], 112, S('e6'), S('e9'), 0.045)
    drone(note('D1'), S('e9'), S('e11'), 0.1, 260)
    pad([Dm, Eb, Dm, A], 3.6, S('e9'), S('e11'), 0.06, 1100, seed=22)
    toms(S('e10'), S('e11') - 0.4, 96, 0.12, (1, 0, 0, 1, 0, 0, 1, 0), f0=70)
    pizz([note('G4'), note('D4'), note('B3'), note('D4')], 120, S('e11'), S('e12'), 0.045)
    pad([D, Bm, G, Amaj], 3.2, S('e12'), c['ch3'] + 0.4, 0.07, 2400, seed=23)
    arp([note('D4'), note('F#4'), note('A4'), note('D5')], 100, S('e12'), c['ch3'], 0.022, 'piano', 0.5)
    swell(c['ch3'] - 1.4, 1.4, 0.1)

    # CH3 (200 – 277): Elon Musk: confident drive (empire), restrained under the quotes, comic hiring/PhD beats,
    # "walls fall" lift
    c3 = c['ch3']
    pad([Dm, Bb, C, A], 3.6, c3, S('m3'), 0.07, 2000, seed=31)
    bass_pulse([note('D2'), note('Bb1'), note('C2'), note('A1')], 116, c3 + 0.3, S('m3'), 0.05, step=0.5)
    arp([note('D4'), note('F4'), note('A4'), note('C5'), note('D5'), note('C5'), note('A4'), note('F4')], 116, c3 + 0.3, S('m3'), 0.02, 'synth', 0.25)
    toms(S('m2'), S('m3') - 0.4, 116, 0.11)
    pad([Dm, Bb], 5.0, S('m3'), S('m6'), 0.05, 1200, seed=32)
    arp([note('A4'), note('D5'), note('F5'), note('D5')], 84, S('m3'), S('m6'), 0.016, 'bell', 0.5)
    pizz([note('D4'), note('A3'), note('F4'), note('A3')], 116, S('m6'), S('m8'), 0.04)
    pad([F, C, Dm, Bb], 3.4, S('m8'), S('m12'), 0.06, 1800, seed=33)
    pizz([note('F4'), note('C4'), note('A4'), note('C4')], 116, S('m9'), S('m11'), 0.04)
    pad([D, Amaj, Bm, G], 3.0, S('m12'), c['ch4'] + 0.5, 0.075, 2600, seed=34)
    swell(c['ch4'] - 1.6, 1.6, 0.12)

    # CH4 (277 – 366): will AI replace your degree?: tension pulse, "no" relief, data drive (WEF/states), the
    # interview (warm), the quotes (sparse, ominous), prediction ≠ fact
    c4 = c['ch4']
    drone(note('D1'), c4, S('r4'), 0.1, 260)
    pad([Dm, Eb, Dm, A], 4.0, c4, S('r4'), 0.06, 1200, seed=41)
    bass_pulse([note('D2')], 104, S('r2'), S('r4'), 0.05, step=0.25, cutoff=320, decay=12)
    ticks(S('r2'), S('r4'), 104, 0.025)
    pad([D, G, Amaj, D], 2.8, S('r5'), S('r7'), 0.07, 2600, seed=42)
    pad([Dm, Bb, F, C], 3.4, S('r7'), S('r10'), 0.06, 1800, seed=43)
    arp([note('D4'), note('A4'), note('F4'), note('C5')], 100, S('r7'), S('r10'), 0.02, 'synth', 0.25)
    bass_pulse([note('D2'), note('Bb1'), note('F2'), note('C2')], 100, S('r8'), S('r10'), 0.04, step=0.5)
    pad([G, D, Em, C], 3.4, S('r10'), S('r13'), 0.06, 2200, seed=44)
    arp([note('G4'), note('B4'), note('D5'), note('B4')], 92, S('r11'), S('r13'), 0.02, 'piano', 0.5)
    drone(note('D1'), S('r13'), c['ch5'] + 0.6, 0.1, 250)
    pad([cluster], 6.0, S('r13'), S('r16'), 0.045, 900, seed=45)
    pad([Dm, Gm], 4.0, S('r16'), c['ch5'] + 0.4, 0.05, 1100, seed=46)

    # CH5 (366 – 440): the future of universities: storm → hopeful; AI tutor wonder; the game level (bouncy);
    # Ad Astra; future campus (major)
    c5 = c['ch5']
    drone(note('D1'), c5, S('u2'), 0.1, 260)
    pad([D, Bm, G, Amaj], 3.2, S('u2'), S('u5'), 0.07, 2400, seed=51)
    arp([note('D4'), note('F#4'), note('A4'), note('D5')], 100, S('u2'), S('u5'), 0.022, 'piano', 0.5)
    pad([G, D, Em, C], 3.6, S('u5'), S('u9'), 0.06, 2400, seed=52)
    arp([note('B4'), note('D5'), note('G5'), note('D5')], 92, S('u5'), S('u9'), 0.016, 'bell', 0.5)
    arp([note('C5'), note('E5'), note('G5'), note('C6'), note('G5'), note('E5')], 132, S('u9'), S('u10'), 0.02, 'synth', 0.25)
    bass_pulse([note('C2'), note('G1')], 132, S('u9'), S('u10'), 0.04, step=0.5)
    pad([Dm, Bb, F, C], 3.4, S('u10'), S('u12'), 0.06, 1800, seed=53)
    pizz([note('D4'), note('F4'), note('A4'), note('F4')], 108, S('u11'), S('u12'), 0.04)
    pad([D, Amaj, Bm, G], 3.0, S('u12'), c['ch6'] + 0.4, 0.075, 2800, seed=54)
    swell(c['ch6'] - 1.4, 1.4, 0.1)

    # CH6 (440 – 525): the skills: upbeat montage drive; each skill card gets a lift; comedy (2+2=5, embarrassing)
    c6 = c['ch6']
    drone(note('D1'), c6, S('k3'), 0.08, 260)
    pad([Dm, Bb], 4.0, c6, S('k3'), 0.05, 1200, seed=61)
    pad([D, Bm, G, Amaj], 3.0, S('k3'), S('k13'), 0.065, 2400, seed=62)
    bass_pulse([note('D2'), note('B1'), note('G1'), note('A1')], 112, S('k3'), S('k13'), 0.045, step=0.5)
    arp([note('D4'), note('F#4'), note('A4'), note('D5'), note('A4'), note('F#4')], 112, S('k3'), S('k13'), 0.02, 'synth', 0.25)
    toms(S('k6'), S('k13'), 112, 0.09, (1, 0, 0, 1, 0, 0, 1, 0))
    for sid in ('k3', 'k6', 'k8', 'k10', 'k12'):
        swell(S(sid) - 0.9, 0.9, 0.07)
    pizz([note('D4'), note('C#4'), note('C4'), note('B3')], 100, S('k5'), S('k6') - 0.3, 0.04)
    toms(S('k13'), S('k14'), 120, 0.13, (1, 0, 1, 1, 0, 1, 1, 0))
    pad([G, D, Amaj, D], 3.0, S('k14'), c['ch7'] + 0.3, 0.07, 2600, seed=63)
    pizz([note('G4'), note('D4'), note('B3'), note('D4')], 112, S('k15'), S('k15', 'that'), 0.04)
    swell(S('k15', 'that') - 1.0, 1.0, 0.1)

    # CH7 (525 – 590): the big question: reflective piano, the experts (sepia waltz feel), "the world simply
    # moved" lift, reinvent (bright), the danger (ominous), the cliff (comic suspense → silence)
    c7 = c['ch7']
    pad([Dm, Bb, F, C], 4.0, c7, S('q3'), 0.06, 1500, seed=71)
    arp([note('D4'), note('F4'), note('A4'), note('D5'), note('A4'), note('F4')], 84, c7 + 0.4, S('q3'), 0.022, 'piano', 0.5)
    pad([Gm, Dm, A, Dm], 3.4, S('q3'), S('q4b', 4), 0.055, 1100, seed=72)
    arp([note('G4'), note('Bb4'), note('D5'), note('Bb4')], 72, S('q3'), S('q4b', 4), 0.018, 'bell', 1.0)
    pad([D, G, Amaj, D], 3.0, S('q4b', 4), S('q5'), 0.07, 2600, seed=73)
    pad([Dm, Bb, C, F], 3.4, S('q5'), S('q8'), 0.06, 1800, seed=74)
    arp([note('D4'), note('A4'), note('F4'), note('C5')], 104, S('q7'), S('q8'), 0.02, 'synth', 0.25)
    drone(note('D1'), S('q8'), c['ch8'] + 0.4, 0.11, 240)
    pad([cluster], 6.0, S('q8'), S('q9'), 0.05, 900, seed=75)
    pizz([note('D4'), note('F4'), note('E4'), note('C#4')], 100, S('q9'), S('q9', 'tomorrow'), 0.04)
    ticks(S('q9', 'automatically'), S('q9', 'tomorrow') + 0.9, 132, 0.03)

    # CH8 (590 – 643): the final message: heartbeat callback → healing (major) → hopeful build → the ring →
    # the question (suspended) → end card (warm resolve)
    c8 = c['ch8']
    pad([Dm], 5.0, c8, S('f2'), 0.05, 900, seed=81)
    pad([D, G, Amaj, D], 2.6, S('f2'), S('f4'), 0.08, 2600, seed=82)
    arp([note('D4'), note('F#4'), note('A4'), note('D5')], 92, S('f2'), S('f5'), 0.022, 'piano', 0.5)
    pad([D, Bm, G, Amaj], 3.0, S('f4'), S('f6'), 0.075, 2600, seed=83)
    bass_pulse([note('D2'), note('B1'), note('G1'), note('A1')], 104, S('f5'), S('f6'), 0.045, step=0.5)
    arp([note('D5'), note('A5'), note('F#5'), note('A5')], 104, S('f5'), S('f6'), 0.018, 'synth', 0.25)
    toms(S('f6'), S('f8') - 0.4, 104, 0.12, (1, 0, 0, 1, 0, 0, 1, 0))
    pad([Bm, G, D, Amaj], 3.0, S('f6'), S('f8'), 0.07, 2400, seed=84)
    swell(S('f8') - 1.2, 1.2, 0.1)
    pad([chord('G3 B3 D4 A4')], 6.0, S('f8'), S('f10'), 0.06, 1800, seed=85)
    arp([note('G4'), note('D5'), note('A4'), note('D5')], 76, S('f9'), S('f10'), 0.018, 'bell', 1.0)
    pad([D, G, D], 3.0, S('f10'), T, 0.075, 2400, att=0.8, rel=4, seed=86)
    arp([note('D4'), note('F#4'), note('A4'), note('D5'), note('A4'), note('F#4')], 84, S('f10') + 0.5, T - 2.0, 0.02, 'piano', 0.5)
