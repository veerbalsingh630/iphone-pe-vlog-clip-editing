"""print the middle frame of every shot whose start lies in [from_s, to_s) seconds (QC helper)"""
import json, sys
c = json.load(open('src/aiwar/data/cues.json'))
shots = c['shots']
a, b = float(sys.argv[1]) * 30, float(sys.argv[2]) * 30
out = []
for i, s in enumerate(shots):
    nxt = shots[i + 1]['at'] if i + 1 < len(shots) else c['total']
    if a <= s['at'] < b:
        out.append(str((s['at'] + nxt) // 2 + 8))
print(','.join(out))
