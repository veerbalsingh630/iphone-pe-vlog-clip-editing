"""Writes docs/degree/NARRATION_SCRIPT.md, CHAPTERS.md and SHOT_LIST.md from the narration manifest and the cue list
(src/degree/data/voice-manifest.json, src/degree/data/cues.json), so the docs always match the film."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
man = json.load(open(os.path.join(ROOT, 'src/degree/data/voice-manifest.json')))
cues = json.load(open(os.path.join(ROOT, 'src/degree/data/cues.json')))
OUT = os.path.join(ROOT, 'docs/degree')
os.makedirs(OUT, exist_ok=True)


def ts(sec, ms=False):
    m, s = divmod(sec, 60)
    return f'{int(m)}:{s:05.2f}' if ms else f'{int(m)}:{int(s):02d}'


# NARRATION_SCRIPT.md
L = ['# Narration script: "What If Your College Degree Becomes WORTHLESS Tomorrow?"', '',
     f'Voice: Kokoro `{man["voice"]}` ({man["lang"]}), base speed {man["speed"]}. Total {ts(man["total"], True)} '
     f'({man["total"]:.1f} s); last word ends at {ts(man["lastWord"], True)}.', '',
     'Times are where each sentence starts in the finished film. Captions are the small on-screen source labels.', '']
for i, ch in enumerate(man['chapters']):
    L += [f'## {i + 1}. {ch["title"]} ({ts(ch["start"])})', '']
    para = None
    for s in ch['sentences']:
        if para is not None and s.get('para') != para:
            L.append('')
        para = s.get('para')
        cap = f'  \n  *Caption: {s["caption"]}*' if s.get('caption') else ''
        L.append(f'- `{ts(ch["start"] + s["s"], True)}` **{s["id"]}** {s["text"]}{cap}')
    L.append('')
open(os.path.join(OUT, 'NARRATION_SCRIPT.md'), 'w').write('\n'.join(L))

# CHAPTERS.md
L = ['# Chapters', '', 'Paste the block below into the YouTube description (the first one must be 0:00).', '', '```']
for i, ch in enumerate(man['chapters']):
    L.append(f'{ts(ch["start"])} {ch["title"]}')
L += ['```', '', '| # | Starts | Title | Narration | Shots |', '|---|---|---|---|---|']
shots = cues['shots']
for i, ch in enumerate(man['chapters']):
    a = ch['start'] * cues['fps']
    b = man['chapters'][i + 1]['start'] * cues['fps'] if i + 1 < len(man['chapters']) else cues['total']
    n = sum(1 for s in shots if a - 31 <= s['at'] < b - 31)
    L.append(f'| {i + 1} | {ts(ch["start"])} | {ch["title"]} | {ch["duration"]:.1f} s | {n} |')
open(os.path.join(OUT, 'CHAPTERS.md'), 'w').write('\n'.join(L) + '\n')

# SHOT_LIST.md
fps = cues['fps']
durs = [(s['end'] - s['at']) / fps for s in shots]
L = ['# Shot list', '', f'{len(shots)} shots over {ts(cues["total"] / fps, True)}: one every {sum(durs) / len(durs):.1f} s on average '
     f'(shortest {min(durs):.1f} s, longest {max(durs):.1f} s). Generated from the scene files by scripts/build-degree-cues.sh.', '',
     'Transitions: cut, whip (fast pan with motion blur), flash, glitch, dip (through dark), zoom. Ambience is the background bed '
     'the sound design lays under the shot; hits are the sound effects (frame offsets inside the shot).', '',
     '| # | Time | Length | Shot | In | Ambience | Hits |', '|---|---|---|---|---|---|---|']
for i, s in enumerate(shots):
    hits = ', '.join(f'{h[1]}@{h[0]}' for h in s['hits'])
    L.append(f'| {i + 1} | {ts(s["at"] / fps, True)} | {(s["end"] - s["at"]) / fps:.1f} s | {s["name"]} | {s.get("tr") or "cut"} | {s["amb"]} | {hits} |')
open(os.path.join(OUT, 'SHOT_LIST.md'), 'w').write('\n'.join(L) + '\n')
print('wrote NARRATION_SCRIPT.md, CHAPTERS.md, SHOT_LIST.md')
