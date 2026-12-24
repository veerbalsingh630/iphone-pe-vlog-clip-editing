"""Caption clean-up shared by the Shorts builders.

Kokoro word timings carry words as they are spoken ("twenty twenty-five", "Open A.I.", "five hundred billion dollars").
normalize() rewrites a sentence's word list so captions show them as they are written ("2025", "OpenAI", "$500 billion").
A merged word takes the start of its first word and the end of its last.
"""
import re

UNITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
         "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"]
TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]


def bare(w):
    return re.sub(r"[^a-z\-]", "", w.lower())


def tail(w):
    """trailing punctuation of a spoken word ("dollars." → ".")"""
    m = re.search(r"[.,;:?!…]+$", w)
    return m.group(0) if m else ""


def num(w):
    b = bare(w)
    if b in UNITS:
        return UNITS.index(b)
    if b in TENS and b:
        return TENS.index(b) * 10
    if "-" in b:
        a, c = b.split("-", 1)
        if a in TENS and a and c in UNITS[1:10]:
            return TENS.index(a) * 10 + UNITS.index(c)
    return None


def _merge(ws, i, n, text):
    return {**ws[i], "w": text, "e": ws[i + n - 1]["e"]}


def normalize(words):
    ws, out, i = list(words), [], 0
    while i < len(ws):
        w = ws[i]
        b = bare(w["w"])
        nxt = [bare(x["w"]) for x in ws[i + 1:i + 5]]
        # years: nineteen sixty-three, twenty fifteen, twenty twenty-five, two thousand six
        if b in ("nineteen", "twenty") and nxt and (num(ws[i + 1]["w"]) or 0) >= 10:
            out.append(_merge(ws, i, 2, f"{(1900 if b == 'nineteen' else 2000) + num(ws[i + 1]['w'])}{tail(ws[i + 1]['w'])}"))
            i += 2
            continue
        if b == "two" and nxt[:1] == ["thousand"] and len(nxt) > 1 and num(ws[i + 2]["w"]) is not None and num(ws[i + 2]["w"]) < 10:
            out.append(_merge(ws, i, 3, f"200{num(ws[i + 2]['w'])}{tail(ws[i + 2]['w'])}"))
            i += 3
            continue
        # a hundred and twenty-two
        if b == "a" and nxt[:2] == ["hundred", "and"] and len(nxt) > 2 and num(ws[i + 3]["w"]) is not None:
            out.append(_merge(ws, i, 4, f"{100 + num(ws[i + 3]['w'])}{tail(ws[i + 3]['w'])}"))
            i += 4
            continue
        # money: five trillion dollars, five hundred billion dollars, two and a half billion dollars
        n, k = None, 0
        if num(w["w"]) is not None:
            if nxt[:3] == ["and", "a", "half"]:
                n, k = f"{num(w['w'])}.5", 4
            elif nxt[:1] == ["hundred"]:
                n, k = str(num(w["w"]) * 100), 2
            else:
                n, k = str(num(w["w"])), 1
            rest = [bare(x["w"]) for x in ws[i + k:i + k + 2]]
            if len(rest) == 2 and rest[0] in ("billion", "trillion", "million") and rest[1] == "dollars":
                out.append(_merge(ws, i, k + 2, f"${n} {rest[0]}{tail(ws[i + k + 1]['w'])}"))
                i += k + 2
                continue
            if len(rest) >= 1 and rest[0] == "percent":
                out.append(_merge(ws, i, k + 1, f"{n}%{tail(ws[i + k]['w'])}"))
                i += k + 1
                continue
        # names spelled out by the TTS
        if b == "open" and i + 1 < len(ws) and ws[i + 1]["w"].startswith("A.I."):
            out.append(_merge(ws, i, 2, "OpenAI" + ws[i + 1]["w"][4:]))
            i += 2
            continue
        if w["w"] == "X" and i + 1 < len(ws) and ws[i + 1]["w"].startswith("A.I."):
            out.append(_merge(ws, i, 2, "xAI" + ws[i + 1]["w"][4:]))
            i += 2
            continue
        if b == "chat" and i + 1 < len(ws) and ws[i + 1]["w"].startswith("G.P.T."):
            out.append(_merge(ws, i, 2, "ChatGPT" + ws[i + 1]["w"][6:]))
            i += 2
            continue
        joined = {("alex", "net"): "AlexNet", ("deep", "seek"): "DeepSeek"}.get((b, nxt[0] if nxt else ""))
        if joined:
            out.append(_merge(ws, i, 2, joined + tail(ws[i + 1]["w"])))
            i += 2
            continue
        if w["w"] == "H" and nxt[:2] == ["two", "hundred"]:
            out.append(_merge(ws, i, 3, "H200" + tail(ws[i + 2]["w"])))
            i += 3
            continue
        t = w["w"]
        for a, z in (("A.I.", "AI"), ("G.P.U.", "GPU"), ("G.P.T.", "GPT"), ("U.S.", "US"), ("Cooda", "CUDA"), ("Dohj", "DOGE")):
            if t.startswith(a):
                t = z + t[len(a):]
        out.append({**w, "w": t})
        i += 1
    return out


MONTHS = {"january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"}


def normalize_sentence(words):
    out = normalize(words)
    # "January, 2025" is written "January 2025"
    for i in range(len(out) - 1):
        if bare(out[i]["w"]) in MONTHS and out[i]["w"].endswith(",") and re.match(r"^(19|20)\d\d", out[i + 1]["w"]):
            out[i] = {**out[i], "w": out[i]["w"][:-1]}
    # "A.I." ending a sentence carried the full stop: keep it, so the caption phrase still breaks there
    end = tail(words[-1]["w"]) if words else ""
    if out and end and not tail(out[-1]["w"]):
        out[-1] = {**out[-1], "w": out[-1]["w"] + end[-1]}
    return out


def normalize_manifest(manifest):
    import json
    m = json.loads(json.dumps(manifest))
    for ch in m["chapters"]:
        for s in ch["sentences"]:
            s["words"] = normalize_sentence(s["words"])
    return m
