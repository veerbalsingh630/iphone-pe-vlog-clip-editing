"""Cut five vertical YouTube Shorts out of "चिनाकुरी: ज़मीन के नीचे का सच" (VEERBAL LODHI, Brian narration).

usage: python3 scripts/build-chinakuri-shorts.py [ids…] [--captions-only]
       (then render Chinakuri-Short-1..5 from src/chinakuri/entry.tsx; scripts/render-chinakuri-shorts.sh does both)

Same method as scripts/build-shorts.py. Pieces are kept inside their own shots (no frames of a neighbouring scene's\ntransition). For each Short this script
  1. cuts its pieces out of dist/veerbal-lodhi-chinakuri.mp4 frame-accurately (a piece that shows the chapter corner tag
     gets its first frames re-rendered with the tag hidden), joins them, adds the film's end card as an outro, and writes
       public/chinakurishorts/<id>-fg.mp4   1920x1080, picture + mastered audio
       public/chinakurishorts/<id>-bg.mp4   270x480, blurred and darkened, used as the vertical background
  2. writes src/chinakurishorts/shorts.json with Hindi word-by-word captions.

The narration has sentence timings but no word timings, so word times are estimated: each sentence is split at its
punctuation into phrases, the phrases are matched to the pauses heard in the narration, and the words of a phrase share
its time in proportion to how long they take to say.
"""
import importlib.util
import json
import os
import re
import sys
import unicodedata

import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_spec = importlib.util.spec_from_file_location("ww3shorts", os.path.join(ROOT, "scripts", "build-shorts.py"))
ww3 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ww3)

MASTER = os.path.join(ROOT, "dist", "veerbal-lodhi-chinakuri.mp4")
PUB = os.path.join(ROOT, "public", "chinakurishorts")
TMP = os.path.join(ROOT, "out", "chinakuri-shorts")
ENTRY = "src/chinakuri/entry.tsx"
FPS = 30
HEAD = 300            # the ch1 corner tag is on screen until about frame 280
OUTRO = (21000, 21090)  # the film's end card after the last word, 3 s
MAX_W = 15            # visible Devanagari letters on one caption line

MAN = json.load(open(os.path.join(ROOT, "src", "chinakuri", "data", "voice-manifest.json")))
SENT = {}
for _ch in MAN["chapters"]:
    for _s in _ch["sentences"]:
        SENT[_s["id"]] = (_ch, _s)
ORDER = [s["id"] for ch in MAN["chapters"] for s in ch["sentences"]]


def f_at(sid):
    ch, s = SENT[sid]
    return round((ch["start"] + s["s"]) * FPS)


def f_end(sid):
    ch, s = SENT[sid]
    return round((ch["start"] + s["e"]) * FPS)


def piece(first, last, start=None, tag=False, tail=14):
    """sentences first..last; starts 8 frames before the first word unless `start` says where, ends `tail` frames after
    the last word (never into the next sentence)"""
    a = start if start is not None else f_at(first) - 8
    b = f_end(last) + tail
    nxt = ORDER.index(last) + 1
    if nxt < len(ORDER):
        b = min(b, f_at(ORDER[nxt]) - 3)
    return (a, b, tag, ORDER[ORDER.index(first):ORDER.index(last) + 1])


# transition lengths in src/ww3doc/components/Shots.tsx: a transition into shot x runs over [x - LEN/2, x + LEN/2)
LEN = {"cut": 0, "fade": 14, "whip": 10, "whipL": 10, "flash": 6, "glitch": 8, "dip": 16, "zoom": 12, "wipe": 14}
SHOTS = json.load(open(os.path.join(ROOT, "src", "chinakuri", "data", "cues.json")))["shots"]


def snap(p):
    """keep a piece inside its own shots: never end inside the next shot's transition (a dip may fade to black),
    never open on the tail of the previous shot. Returns (a, b, tag, ids, fade-in frames)"""
    a, b, tag, ids = p
    sp0, sp1 = f_at(ids[0]), f_end(ids[-1])
    fade_in = 0
    for sh in SHOTS:
        x, tr = sh["at"], sh["tr"]
        half = LEN.get(tr, 0) // 2
        if sp1 < x and x - half < b:  # the next shot starts coming in before the piece ends
            b = max(sp1 + 3, x if tr == "dip" else x - half)
        if a < x + half and x <= sp0 and x > a - half:  # the piece opens before or inside a transition
            a = x
            if tr not in ("cut", "dip"):
                fade_in = half + 2
    return (a, b, tag, ids, fade_in)


SHORTS = [
    {
        "id": "1",
        "slug": "68-saal-baad-phir-dhamaka",
        "title": ["68 साल बाद उसी खदान में", "फिर धमाका!"],
        "accent": ["फिर", "धमाका!"],
        "youtube": "68 साल बाद उसी खदान में फिर धमाका! | चिनाकुरी की सच्ची कहानी #shorts",
        "pieces": [piece("h1", "h14", tag=True, tail=20)],
    },
    {
        "id": "2",
        "slug": "methane-khamosh-qatil",
        "title": ["कोयला खदान का", "सबसे ख़ामोश क़ातिल"],
        "accent": ["ख़ामोश", "क़ातिल"],
        "youtube": "मीथेन: कोयला खदान का सबसे ख़ामोश क़ातिल | न दिखती है, न सूँघी जा सकती है #shorts",
        "pieces": [piece("h3", "h5"), piece("l7", "l13", tail=18)],
    },
    {
        "id": "3",
        "slug": "19-february-1958-176-mazdoor",
        "title": ["19 फ़रवरी 1958:", "176 मज़दूर, एक धमाका"],
        "accent": ["176", "धमाका"],
        "youtube": "19 फ़रवरी 1958: जब एक धमाके ने 176 मज़दूरों की जान ले ली | चिनाकुरी #shorts",
        "pieces": [piece("d1", "d12", start=8219, tail=24)],
    },
    {
        "id": "4",
        "slug": "dhamake-ke-baad-ek-hi-rasta",
        "title": ["खदान में धमाके के बाद", "बचने का सिर्फ़ एक रास्ता"],
        "accent": ["एक", "रास्ता"],
        "youtube": "खदान में धमाके के बाद बचने का सिर्फ़ एक रास्ता होता है | चिनाकुरी 1958 #shorts",
        "pieces": [piece("s1", "s11", start=9940, tail=30)],
    },
    {
        "id": "5",
        "slug": "2026-chinakuri-phir-methane",
        "title": ["2026: उसी चिनाकुरी में", "फिर मीथेन का धमाका"],
        "accent": ["फिर", "धमाका"],
        "youtube": "2026: 68 साल बाद उसी चिनाकुरी में फिर मीथेन धमाका | क्या बदला? #shorts",
        "pieces": [piece("f1", "f1", start=16935), piece("f3", "f8"), piece("f14", "f17", tail=24)],
    },
]


def render_head(a):
    out = os.path.join(TMP, f"head-{a}.mp4")
    if not os.path.exists(out):
        ww3.run(["npx", "remotion", "render", ENTRY, "Chinakuri-Silent", out, f"--frames={a}-{a + HEAD - 1}",
                 '--props={"audio":false,"bed":false,"hideChapterTags":true}', "--muted", "--codec=h264", "--crf=10",
                 "--concurrency=4", f"--browser-executable={ww3.BROWSER}", "--log=error"])
    return out


# ----------------------------------------------------------------------------- word timings
PUNCT_END = re.compile(r"(\.\.\.|…|[,।?!:;])$")
_audio = {}


def chapter_audio(ch):
    if ch["id"] not in _audio:
        a, sr = sf.read(os.path.join(ROOT, "public", ch["file"]), dtype="float32")
        _audio[ch["id"]] = (a if a.ndim == 1 else a.mean(1), sr)
    return _audio[ch["id"]]


def say_len(tok):
    """how long a word takes to say, in letters; numbers are read out in words"""
    core = re.sub(r"[^\w.]", "", tok).strip(".")
    digits = re.sub(r"\D", "", core)
    if digits:
        if "." in core:
            return 12.0
        return {1: 3.0, 2: 6.0, 3: 13.0}.get(len(digits), 15.0)
    return float(len(core))


def pauses(ch, s):
    """silent stretches inside a sentence, in seconds from the sentence start, plus where speech starts and ends"""
    a, sr = chapter_audio(ch)
    i0, i1 = int(s["s"] * sr), int(s["e"] * sr)
    seg = a[i0:i1]
    hop = int(0.01 * sr)
    n = max(1, len(seg) // hop)
    rms = np.sqrt(np.mean(seg[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms / (np.percentile(rms, 95) + 1e-9))
    quiet = db < -30
    voiced = np.where(~quiet)[0]
    start, end = (voiced[0] * 0.01, (voiced[-1] + 1) * 0.01) if len(voiced) else (0.0, n * 0.01)
    out, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if (j - i) >= 7 and i * 0.01 > start and j * 0.01 < end:
                out.append((i * 0.01, j * 0.01))
            i = j
        else:
            i += 1
    return out, start, end


def phrase_bounds(weights, sil, start, end):
    """pick one pause per phrase break (in order) so each phrase lasts about as long as its words predict"""
    m = len(weights) - 1
    if m == 0:
        return []
    if len(sil) < m:
        return None
    pred = np.array(weights) / sum(weights) * (end - start)
    mid = [(x + y) / 2 for x, y in sil]
    plen = [min(y - x, 0.6) for x, y in sil]

    def cost(i, a, b):
        return ((b - a - pred[i]) / (0.25 * pred[i] + 0.25)) ** 2

    NEG = -1e18
    k = len(sil)
    dp = [[NEG] * k for _ in range(m)]
    back = [[0] * k for _ in range(m)]
    for c in range(k):
        dp[0][c] = 4 * plen[c] - cost(0, start, mid[c])
    for j in range(1, m):
        for c in range(j, k):
            best, arg = NEG, -1
            for p in range(j - 1, c):
                v = dp[j - 1][p] - cost(j, mid[p], mid[c])
                if v > best:
                    best, arg = v, p
            dp[j][c] = best + 4 * plen[c]
            back[j][c] = arg
    final = [dp[m - 1][c] - cost(m, mid[c], end) for c in range(k)]
    c = int(np.argmax(final))
    picks = [c]
    for j in range(m - 1, 0, -1):
        c = back[j][c]
        picks.append(c)
    return [sil[c] for c in reversed(picks)]


def sentence_words(sid):
    """[(film seconds start, end, display word, raw token)] for one sentence"""
    ch, s = SENT[sid]
    toks = s["text"].split()
    phrases, cur = [], []
    for i, t in enumerate(toks):
        cur.append(t)
        if PUNCT_END.search(t) and i < len(toks) - 1:
            phrases.append(cur)
            cur = []
    if cur:
        phrases.append(cur)
    weights = [sum(say_len(t) + 1.5 for t in ph) for ph in phrases]
    sil, start, end = pauses(ch, s)
    cuts = phrase_bounds(weights, sil, start, end)
    if cuts is None:  # fewer pauses than breaks: share the sentence by weight
        acc, cuts = start, []
        for w in weights[:-1]:
            acc += w / sum(weights) * (end - start)
            cuts.append((acc, acc))
    edges = [start] + [x for c in cuts for x in c] + [end]
    out = []
    for p, ph in enumerate(phrases):
        a, b = edges[2 * p], edges[2 * p + 1]
        ws = [say_len(t) + 1.5 for t in ph]
        acc = a
        for t, w in zip(ph, ws):
            d = w / sum(ws) * (b - a)
            out.append((ch["start"] + s["s"] + acc, ch["start"] + s["s"] + acc + d, show(t), t))
            acc += d
    return out


def show(tok):
    t = tok.strip('"“”‘’')
    t = re.sub(r"(\.\.\.|…|[,।:;])+$", "", t)
    return t


def width(w):
    return sum(1 for ch in w if unicodedata.category(ch) != "Mn")


# a chunk should not end on these (they lean on the next word) nor start with a postposition (it leans back)
LEANS_FORWARD = {"और", "कि", "एक", "जो", "जिस", "जिसने", "जिसका", "जिसमें", "जिसे", "इस", "उस", "इसी", "उसी", "यह", "वह", "न", "बस", "लेकिन", "यानी", "क्योंकि", "तो", "हर", "सिर्फ़", "किसी"}
POSTPOS = {"के", "की", "का", "में", "से", "को", "ने", "पर", "तक", "है", "हैं", "था", "थी", "थे", "हो", "गई", "गया", "गए", "ही", "भी", "नहीं", "होता", "होती", "जाता", "जाती", "दिया", "दी"}


def captions(sh):
    words, dst = [], 0
    for a, b, _, ids, _ in sh["pieces"]:
        for sid in ids:
            for s, e, w, raw in sentence_words(sid):
                fs, fe = s * FPS, e * FPS
                if fs >= a - 1 and fe <= b + 3:
                    words.append({"w": w, "raw": raw, "s": round(dst + fs - a), "e": round(dst + fe - a)})
        dst += b - a
    phrases, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        if nxt is None or PUNCT_END.search(w["raw"]) or nxt["s"] - w["e"] > 9:
            phrases.append(cur)
            cur = []
    chunks = []
    for ph in phrases:
        n = len(ph)
        best = [0.0] + [1e9] * n
        back = [0] * (n + 1)
        for i in range(1, n + 1):
            for j in range(max(0, i - 4), i):
                c = ph[j:i]
                wd = sum(width(x["w"]) for x in c) + len(c) - 1
                if wd > MAX_W and len(c) > 1:
                    continue
                cost = 10 + (MAX_W - wd) ** 2 * 0.12
                if len(c) == 1 and width(c[0]["w"]) < 4 and n > 1:
                    cost += 30
                if i < n and c[-1]["w"] in LEANS_FORWARD:
                    cost += 60
                if i < n and ph[i]["w"] in POSTPOS:
                    cost += 60
                if best[j] + cost < best[i]:
                    best[i], back[i] = best[j] + cost, j
        cuts, i = [], n
        while i > 0:
            cuts.append((back[i], i))
            i = back[i]
        for j, i in reversed(cuts):
            chunks.append(ph[j:i])
    res = []
    for i, c in enumerate(chunks):
        end = c[-1]["e"] + 8
        if i + 1 < len(chunks):
            nxt = chunks[i + 1][0]["s"]
            end = nxt if nxt - c[-1]["e"] < 18 else min(end, nxt)
        res.append({"from": c[0]["s"], "to": end, "words": [{"w": x["w"], "s": x["s"], "e": x["e"]} for x in c]})
    return res


def build_video(sh):
    """the pieces cut from the master, a clean head over a piece that shows the corner tag, a short fade from black
    where a piece opens inside a transition, then the end card; writes <id>-fg.mp4 and the blurred <id>-bg.mp4"""
    pieces = [(a, b, tag, fi) for a, b, tag, _, fi in sh["pieces"]] + [(OUTRO[0], OUTRO[1], False, 0)]
    args, filt, labels, k = [], [], [], 0
    for i, (a, b, tag, fi) in enumerate(pieces):
        dur = (b - a) / FPS
        args += ["-ss", f"{a / FPS:.6f}", "-t", f"{dur:.6f}", "-i", MASTER]
        vi, k = k, k + 1
        v = f"[{vi}:v]setpts=PTS-STARTPTS,fps={FPS},trim=end_frame={b - a}[v{i}a]"
        if tag:
            args += ["-i", render_head(a)]
            v += f";[{k}:v]setpts=PTS-STARTPTS[h{i}];[v{i}a][h{i}]overlay=eof_action=pass[v{i}b]"
            k += 1
        else:
            v += f";[v{i}a]null[v{i}b]"
        v += f";[v{i}b]fade=t=in:st=0:d={fi / FPS:.4f}[v{i}]" if fi else f";[v{i}b]null[v{i}]"
        last = i == len(pieces) - 1
        fin, fout = (0.25, 0.9) if last else (0.03, 0.12)
        filt.append(v)
        filt.append(f"[{vi}:a]asetpts=PTS-STARTPTS,atrim=end={dur:.6f},apad=whole_dur={dur:.6f},afade=t=in:d={fin},"
                    f"afade=t=out:st={dur - fout:.4f}:d={fout}[a{i}]")
        labels.append(f"[v{i}][a{i}]")
    filt.append("".join(labels) + f"concat=n={len(pieces)}:v=1:a=1[v][a]")
    fg = os.path.join(PUB, f"{sh['id']}-fg.mp4")
    ww3.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args, "-filter_complex", ";".join(filt),
             "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "12", "-preset", "medium", "-pix_fmt", "yuv420p",
             "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-movflags", "+faststart", fg])
    bg = os.path.join(PUB, f"{sh['id']}-bg.mp4")
    ww3.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", fg, "-an", "-vf",
             "scale=-2:480,crop=270:480,boxblur=8:2,eq=brightness=-0.18:saturation=1.15",
             "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p", bg])
    total = sum(b - a for a, b, _, _ in pieces)
    return total, total - (OUTRO[1] - OUTRO[0])


def main():
    os.makedirs(PUB, exist_ok=True)
    os.makedirs(TMP, exist_ok=True)
    only = [a for a in sys.argv[1:] if a.isdigit()]
    data = []
    for sh in SHORTS:
        sh = {**sh, "pieces": [snap(p) for p in sh["pieces"]]}
        total = sum(p[1] - p[0] for p in sh["pieces"]) + OUTRO[1] - OUTRO[0]
        outro_from = total - (OUTRO[1] - OUTRO[0])
        if "--captions-only" not in sys.argv and (not only or sh["id"] in only):
            total, outro_from = build_video(sh)
        data.append({
            "id": sh["id"], "slug": sh["slug"], "youtube": sh["youtube"], "title": sh["title"], "accent": sh["accent"],
            "badge": None, "duration": total, "outroFrom": outro_from,
            "fg": f"chinakurishorts/{sh['id']}-fg.mp4", "bg": f"chinakurishorts/{sh['id']}-bg.mp4",
            "chunks": captions(sh),
        })
        print(f"short {sh['id']}: {total} frames = {total / FPS:.1f} s, {len(data[-1]['chunks'])} caption chunks", flush=True)
    p = os.path.join(ROOT, "src", "chinakurishorts", "shorts.json")
    os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump({"fps": FPS, "shorts": data}, open(p, "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
