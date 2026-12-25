"""Cut one long narration take into its sentences, using the pauses between them.

usage: python3 tts/split_by_silence.py <gens.json> <audio dir> <out dir>

gens.json lists the takes: [{"name": "ch1", "ids": ["h1", ...], "texts": ["...", ...]}, ...] and <audio dir>/<name>.mp3
holds each take. Every take is read as the sentences in order, so N sentences need N-1 cuts. Candidate cuts are the
silent stretches of the take; dynamic programming picks the N-1 that are long and fall near where the sentence
lengths (in characters) say a sentence should end. Each sentence is written to <out dir>/<id>.wav (44.1 kHz mono),
and the cut times go to <out dir>/cuts.json for checking.
"""
import json
import os
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

SR = 44100
HOP = 0.01


def decode(path: str) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def silences(a: np.ndarray, min_len=0.12):
    """silent stretches (start, end) in seconds, from a 10 ms RMS envelope"""
    hop = int(HOP * SR)
    n = len(a) // hop
    rms = np.sqrt(np.mean(a[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms / (np.percentile(rms, 95) + 1e-9))
    quiet = db < -32
    out, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if (j - i) * HOP >= min_len:
                out.append((i * HOP, j * HOP))
            i = j
        else:
            i += 1
    return out, n * HOP


PUNCT = "।,?!;:"


def weight(t: str) -> float:
    """how long a sentence should take, in arbitrary units: its letters plus a pause for every inner mark"""
    inner = sum(t[:-1].count(p) for p in PUNCT) + t[:-1].count("...") * 2
    return len(t) + 5.0 * inner


def place(texts, sil, total):
    """choose len(texts)-1 silences, in order, so that every sentence lasts about as long as its text predicts
    and the pauses cut at are long ones"""
    speech_start = sil[0][1] if sil and sil[0][0] <= 0.02 else 0.0
    speech_end = sil[-1][0] if sil and sil[-1][1] >= total - 0.02 else total
    inner = [s for s in sil if s[0] > speech_start + 0.05 and s[1] < speech_end - 0.05]
    m, k = len(texts) - 1, len(inner)
    if m == 0:
        return [], speech_start, speech_end
    if k < m:
        raise SystemExit(f"only {k} pauses for {m} cuts")
    w = np.array([weight(t) for t in texts])
    pred = w / w.sum() * (speech_end - speech_start)       # predicted length of each sentence, pauses included
    mid = np.array([(s + e) / 2 for s, e in inner])
    plen = np.array([min(e - s, 1.0) for s, e in inner])

    def dur_cost(i, a, b):
        d = b - a
        return ((d - pred[i]) / (0.18 * pred[i] + 0.35)) ** 2

    NEG = -1e18
    dp = np.full((m, k), NEG)
    back = np.zeros((m, k), int)
    for c in range(k):
        dp[0, c] = 6 * plen[c] - dur_cost(0, speech_start, mid[c])
    for j in range(1, m):
        for c in range(j, k):
            cand = [dp[j - 1, p] - dur_cost(j, mid[p], mid[c]) for p in range(j - 1, c)]
            p = int(np.argmax(cand))
            dp[j, c] = cand[p] + 6 * plen[c]
            back[j, c] = p + j - 1
    final = [dp[m - 1, c] - dur_cost(m, mid[c], speech_end) for c in range(k)]
    c = int(np.argmax(final))
    picks = [c]
    for j in range(m - 1, 0, -1):
        c = back[j, c]
        picks.append(c)
    picks.reverse()
    return [inner[c] for c in picks], speech_start, speech_end


def main() -> None:
    gens = json.load(open(sys.argv[1]))
    src, out = sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    report = {}
    for g in gens:
        a = decode(os.path.join(src, g["name"] + ".mp3"))
        sil, total = silences(a)
        # align at every full stop / question mark / "..." (each is read with a clear pause), then keep the cuts
        # that end a sentence
        frags, owner = [], []
        for si, t in enumerate(g["texts"]):
            for f in re.findall(r"[^।?!]*?(?:\.\.\.|[।?!])|[^।?!]+$", t):
                if f.strip():
                    frags.append(f.strip())
                    owner.append(si)
        fcuts, s0, s1 = place(frags, sil, total)
        cuts = [c for i, c in enumerate(fcuts) if owner[i] != owner[i + 1]]
        assert len(cuts) == len(g["texts"]) - 1, (g["name"], len(cuts))
        bounds = [max(0.0, s0 - 0.05)] + [(s + e) / 2 for s, e in cuts] + [min(total, s1 + 0.25)]
        report[g["name"]] = []
        for i, sid in enumerate(g["ids"]):
            a0, a1 = int(bounds[i] * SR), int(bounds[i + 1] * SR)
            sf.write(os.path.join(out, sid + ".wav"), a[a0:a1], SR)
            gap = (cuts[i][1] - cuts[i][0]) if i < len(cuts) else None
            report[g["name"]].append({"id": sid, "from": round(bounds[i], 3), "to": round(bounds[i + 1], 3),
                                      "pause_after": None if gap is None else round(gap, 3)})
        print(f"{g['name']:6s} {len(g['ids']):2d} sentences, shortest pause used "
              f"{min((e - s for s, e in cuts), default=0):.2f}s", flush=True)
    json.dump(report, open(os.path.join(out, "cuts.json"), "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
