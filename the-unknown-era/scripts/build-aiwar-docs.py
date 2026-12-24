"""Writes docs/aiwar/NARRATION_SCRIPT.md (Part A), CHAPTERS.md (Part B) and SHOT_LIST.md (Part C)
from src/aiwar/data/script.json, voice-manifest.json and out/aiwar-shotlist.json
(node node_modules/.cache/export-aiwar-shotlist.mjs, see scripts/export-aiwar-shotlist.tsx)."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
script = json.loads((ROOT / 'src/aiwar/data/script.json').read_text())
man = json.loads((ROOT / 'src/aiwar/data/voice-manifest.json').read_text())
shots = json.loads((ROOT / 'out/aiwar-shotlist.json').read_text())
FPS = 30
starts = {c['id']: c['start'] for c in man['chapters']}
sent_t = {s['id']: c['start'] + s['s'] for c in man['chapters'] for s in c['sentences']}
TOTAL = man['total']


def ts(s):
    return f'{int(s // 60)}:{int(s % 60):02d}'


# ---------------------------------------------------------------- Part A: narration
out = [f"# Part A · Narration script: \"{script['title']}\"", '',
       'Voice: Kokoro TTS `am_michael` (American male), speed 1.0. Text as written; on-screen labels in [brackets].',
       'Pronunciation respellings used only for the voice (for example Huawei → "Wah way", Xi → "Shee") are not shown.', '']
words = 0
for n, ch in enumerate(script['chapters'], 1):
    out += [f"## {n}. {ch['title']}  ({ts(starts[ch['id']])})", '']
    for para in ch['paragraphs']:
        parts = []
        for snt in para:
            words += len(snt['text'].split())
            parts.append(snt['text'] + (f" **[{snt['caption']}]**" if snt.get('caption') else ''))
        out.append(f"`{ts(sent_t[para[0]['id']])}` " + ' '.join(parts))
        out.append('')
out.insert(4, f'Total: {words} words, {ts(TOTAL)} ({TOTAL:.1f} s) including a 10-second end card.')
out.insert(5, '')
(ROOT / 'docs/aiwar/NARRATION_SCRIPT.md').write_text('\n'.join(out))

# ---------------------------------------------------------------- Part B: chapters
chs = man['chapters']
lines = ['# Part B · Chapter breakdown', '',
         '| # | Chapter | Starts | Ends | Length | Sentences | Shots |', '|---|---|---|---|---|---|---|']
yt = []
for n, ch in enumerate(chs, 1):
    a = ch['start']
    b = chs[n]['start'] if n < len(chs) else TOTAL
    title = next(c['title'] for c in script['chapters'] if c['id'] == ch['id'])
    k = sum(1 for s in shots if a * FPS - 40 <= s['at'] < b * FPS - 40)
    lines.append(f"| {n} | {title} | {ts(a)} | {ts(b)} | {int(b - a)} s | {len(ch['sentences'])} | {k} |")
    yt.append(f"{ts(a if n > 1 else 0)} {title}")
lines += ['', '## YouTube chapter list (paste into the description)', '', '```', *yt, '```', '']
(ROOT / 'docs/aiwar/CHAPTERS.md').write_text('\n'.join(lines))

# ---------------------------------------------------------------- Part C: shot list
docs = {}
for f in sorted((ROOT / 'src/aiwar/scenes').glob('*.tsx')) + sorted((ROOT / 'src/aidoc/scenes').glob('*.tsx')):
    src = f.read_text()
    for m in re.finditer(r'/\*\*\s*((?:(?!\*/).)*?)\s*\*/\s*\n(?:export )?const (\w+)', src, re.S):
        name = m.group(2)
        if name not in docs:
            txt = re.sub(r'\s*\n\s*\*?\s*', ' ', m.group(1)).strip()
            docs[name] = (txt, f.parent.parent.name)
TR = {'cut': 'cut', 'fade': 'fade', 'whip': 'whip pan', 'whipL': 'whip pan (left)', 'flash': 'white flash', 'glitch': 'glitch',
      'dip': 'dip to black', 'zoom': 'zoom-through', 'wipe': 'wipe'}
out = ['# Part C · Shot list', '',
       f'{len(shots)} animated shots (every shot moves: camera drift, parallax, animated props or characters). '
       'Generated from the edit itself, so timecodes match the master.', '',
       '| # | Time | Chapter | Shot | What we see | In | Ambience | Hits |', '|---|---|---|---|---|---|---|---|']
chap_of = lambda f: max(i for i, c in enumerate(chs) if c['start'] * FPS - 40 <= f or i == 0) + 1
docs['LogoEnd'] = ('the channel logo on a starfield; end card over the 10-second tail', 'aidoc')
# two scenes share the name Share (the bundler calls one Share2): tell them apart by their ambience
share = {'space': ('a glowing slice of the globe\'s electricity: 1.5%, roughly Germany', 'aiwar'),
         'room': ('a share of the money: coins flow from chip crates into a U.S. government vault', 'aiwar')}
for i, s in enumerate(shots, 1):
    if s['name'] in ('Share', 'Share2'):
        s['name'] = 'Share'
        d, where = share.get(s['amb'], ('', ''))
    else:
        d, where = docs.get(s['name'], ('', ''))
    reused = ' (from the previous film)' if where == 'aidoc' else ''
    out.append(f"| {i} | {ts(s['at'] / FPS)} | {chap_of(s['at'])} | `{s['name']}` | {d}{reused} | {TR.get(s['tr'], s['tr'])} | {s['amb']} | {', '.join(s['hits'])} |")
(ROOT / 'docs/aiwar/SHOT_LIST.md').write_text('\n'.join(out) + '\n')
missing = sorted({s['name'] for s in shots if s['name'] not in docs and s['name'] != 'Share'})
print('words', words, 'shots', len(shots), 'no description:', missing)
