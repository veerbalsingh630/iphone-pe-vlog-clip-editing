"""Writes docs/aidoc/NARRATION_SCRIPT.md from src/aidoc/data/script.json + voice-manifest.json."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
script = json.loads((ROOT / 'src/aidoc/data/script.json').read_text())
man = json.loads((ROOT / 'src/aidoc/data/voice-manifest.json').read_text())
starts = {c['id']: c['start'] for c in man['chapters']}


def ts(s):
    return f'{int(s // 60)}:{int(s % 60):02d}'


out = [f"# Narration script: \"{script['title']}\"", '',
       'Voice: Kokoro TTS `am_michael` (American male). Text as spoken; on-screen labels in [brackets].', '']
words = 0
for ch in script['chapters']:
    out += [f"## {ts(starts[ch['id']])} {ch['title']}", '']
    for para in ch['paragraphs']:
        parts = []
        for snt in para:
            words += len(snt['text'].split())
            parts.append(snt['text'] + (f" [{snt['caption']}]" if snt.get('caption') else ''))
        out.append(' '.join(parts))
        out.append('')
out.insert(3, f'Total: {words} words, {man["total"]:.0f} s.')
out.insert(4, '')
(ROOT / 'docs/aidoc/NARRATION_SCRIPT.md').write_text('\n'.join(out))
print('words', words)
