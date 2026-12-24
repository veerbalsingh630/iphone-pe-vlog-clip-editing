"""
Cut list for "Gwalior To Panipat for Thrift Market". Writes:
  ../the-unknown-era/src/vlog/edl.json  (shots + texts for Remotion)
  work/audio_plan.json                         (dialogue/ambience pieces + music sections for the mixer)
Times are in seconds of the source clip. Each item:
  (src, in, dur, audio, mus, **opts)  audio: talk | amb | mute | ('vo', src, in)   mus: music mode
"""
import json, os
FPS = 30
BPM = 112
BEAT = 60 / BPM
items = []

def add(src, a, dur, audio='talk', mus='talk', **o):
    items.append(dict(src=src, a=a, dur=dur, audio=audio, mus=mus, **o))

def chapter(src, a, title, sub, emoji, mus, tr='flash'):
    add(src, a, 2.0, 'mute', mus, blur=True, tr=tr, hit=True, texts=[dict(kind='chapter', at=0, dur=2.0, text=title, sub=sub, emoji=emoji)])

# ---------------- HOOK: 12 shots on the beat, then the title ----------------
hook = [('IMG_4908', 15.0), ('IMG_4909', 1.2), ('IMG_4913', 0.6), ('IMG_4926', 0.8), ('IMG_4927', 3.0), ('IMG_4937', 9.0),
        ('IMG_4938', 8.0), ('IMG_4940', 22.0), ('IMG_4944', 37.0), ('IMG_4942', 16.0), ('IMG_4944', 56.0), ('IMG_4907', 13.0)]
trs = ['dip', 'zoom', 'whip', 'cut', 'zoom', 'whipL', 'cut', 'zoom', 'whip', 'cut', 'zoom', 'whipL']
for i, (s, a) in enumerate(hook):
    add(s, a, 2 * BEAT, 'amb', 'hook', tr=trs[i], punch=[1.0 * BEAT] if i % 3 == 1 else [], hit=(i == 0))
add('IMG_4937', 20.0, 8 * BEAT, 'mute', 'hook', blur=True, tr='flash', hit=True, sfx='impact', texts=[dict(kind='title', at=0, dur=8 * BEAT, text='GWALIOR TO PANIPAT')])

# ---------------- PART 1: the journey ----------------
chapter('IMG_4904', 0.0, 'SAFAR SHURU', 'PART 1', '🚆', 'talk')
add('IMG_4904', 0.0, 14.4, texts=[dict(kind='pill', at=0.4, dur=4.0, text='GWALIOR', sub='DAY 1 · RAAT'),
                                    dict(kind='sticker', at=4.6, dur=3.4, text='PANIPAT KA THRIFT MARKET', emoji='🛍️', pos='tr')])
add('IMG_4904', 14.6, 6.0)
add('IMG_4938', 3.5, 6.0, ('vo', 'IMG_4904', 20.6), tr='cut', texts=[dict(kind='sticker', at=0.5, dur=4.8, text='THRIFT = VIDESHI SECOND-HAND MAAL', emoji='👕', pos='bc')])
add('IMG_4904', 26.6, 5.9)
add('IMG_4906', 0.3, 3.2, 'amb', tr='whip', texts=[dict(kind='sticker', at=0.2, dur=2.9, text='GENERAL DABBA', emoji='😵', pos='tl')])
add('IMG_4905', 0.4, 11.3)
add('IMG_4905', 12.7, 15.9, texts=[dict(kind='sticker', at=1.4, dur=3.6, text='SEAT NAHI MILI', emoji='😅', pos='tr')])
add('IMG_4907', 3.7, 5.9, tr='zoom')
add('IMG_4908', 0.1, 8.9, tr='flash', sfx='whoosh', texts=[dict(kind='big', at=0.5, dur=3.0, text='PANIPAT AA GAYA!', emoji='🎉'),
                                                             dict(kind='pill', at=4.0, dur=4.2, text='PANIPAT', sub='HARYANA')])

# ---------------- PART 2: Panipat morning ----------------
chapter('IMG_4909', 0.0, 'PANIPAT KI SUBAH', 'PART 2', '☀️', 'travel')
add('IMG_4909', 0.0, 7.1, 'amb', 'travel', texts=[dict(kind='sticker', at=0.4, dur=3.4, text='SUBAH KI CHAI', emoji='☕', pos='tl'),
                                                  dict(kind='pill', at=3.2, dur=3.6, text='PANIPAT', sub='SUBAH 7 BAJE')])
add('IMG_4910', 2.5, 6.4, 'amb', 'travel', tr='whip')
add('IMG_4911', 0.0, 25.4, mus='talk', tr='cut', hit=True, texts=[dict(kind='sticker', at=2.0, dur=3.6, text='CHATGPT YA GEMINI?', emoji='🤖', pos='tr')])
add('IMG_4912', 2.2, 20.1, tr='whipL', texts=[dict(kind='sticker', at=3.0, dur=3.8, text='DATUN KE LIYE BHI GEMINI', emoji='😂', pos='tr')])
add('IMG_4913', 0.0, 4.8, 'amb', texts=[dict(kind='sticker', at=0.3, dur=4.0, text='ITNI THAND', emoji='🥶', pos='tl')])
add('IMG_4915', 2.9, 8.0, tr='zoom')
add('IMG_4916', 3.2, 5.7, tr='whip', texts=[dict(kind='sticker', at=0.4, dur=4.0, text='PET POOJA TIME', emoji='😋', pos='tr')])
add('IMG_4925', 0.3, 5.7, 'amb', 'travel', tr='zoom', hit=True)
add('IMG_4926', 0.0, 5.0, 'amb', 'travel', texts=[dict(kind='sticker', at=0.4, dur=4.0, text='NEW LOOK', emoji='😎', pos='tl')])

# ---------------- PART 3: the thrift market ----------------
chapter('IMG_4927', 0.0, 'THRIFT MARKET', 'PART 3', '🛍️', 'market')
add('IMG_4927', 0.1, 12.7, mus='talk', hit=True, texts=[dict(kind='pill', at=0.4, dur=4.0, text='THRIFT MARKET', sub='PANIPAT')])
mont = [('IMG_4937', 2.5), ('IMG_4937', 9.5), ('IMG_4937', 15.5), ('IMG_4937', 27.0), ('IMG_4938', 20.0), ('IMG_4938', 30.0), ('IMG_4940', 4.0), ('IMG_4937', 38.0)]
for i, (s, a) in enumerate(mont):
    add(s, a, 2 * BEAT, 'amb', 'market', tr=['flash', 'zoom', 'whip', 'cut', 'zoom', 'whipL', 'cut', 'zoom'][i], punch=[BEAT] if i % 2 else [], hit=(i == 0),
        texts=[dict(kind='big', at=0.1, dur=4 * BEAT, text='BALE KHUL GAYI!', emoji='🔥')] if i == 0 else [])
add('IMG_4938', 3.3, 12.5, mus='talk', hit=True)
add('IMG_4940', 19.4, 11.2, tr='whip', texts=[dict(kind='sticker', at=0.8, dur=3.6, text='80 KILO KI BALE', emoji='😮', pos='tr')])
add('IMG_4941', 0.3, 18.6, tr='zoom', texts=[dict(kind='sticker', at=1.0, dur=3.8, text='KAPDON KA BUSINESS?', emoji='👕', pos='tr'),
                                              dict(kind='pill', at=7.0, dur=4.4, text='SARDAR JI TRADERS', sub='THRIFT MARKET · PANIPAT')])
add('IMG_4942', 6.6, 7.4, tr='cut')
for i, a in enumerate([5.0, 25.0, 40.0, 47.0, 55.0, 66.0]):
    add('IMG_4944', a, 4 * BEAT, 'amb', 'market', tr=['flash', 'whip', 'zoom', 'whipL', 'cut', 'zoom'][i], punch=[2 * BEAT] if i % 2 else [], hit=(i == 0),
        texts=[dict(kind='sticker', at=0.3, dur=7 * BEAT, text='SHOPPING SHURU', emoji='🛒', pos='tl')] if i == 0 else [])

# ---------------- PART 4: heading home ----------------
chapter('IMG_4962', 0.0, 'WAPSI', 'PART 4', '🏠', 'travel')
add('IMG_4961', 6.0, 4.0, 'amb', 'travel', texts=[dict(kind='sticker', at=0.4, dur=3.4, text='PARCEL READY', emoji='📦', pos='tl')])
add('IMG_4961', 18.0, 3.2, 'amb', 'travel', tr='whip')
add('IMG_4962', 5.6, 8.2, 'amb', 'travel', tr='zoom')
add('IMG_4926', 0.5, 4.3, 'mute', 'travel', blur=True, tr='dip', texts=[dict(kind='end', at=0, dur=4.3, text='THANKS FOR WATCHING', sub='LIKE · SHARE · SUBSCRIBE')])

# ---------------- write ----------------
shots, texts, pieces, sections = [], [], [], []
t = 0.0
fr = lambda x: int(round(x * FPS))
for it in items:
    f0, f1 = fr(t), fr(t + it['dur'])
    sh = dict(from_=f0, dur=f1 - f0, src=it['src'], **{'in': round(it['a'], 3)})
    for k in ('tr', 'kb', 'blur'):
        if k in it: sh[k] = it[k]
    if it.get('punch'): sh['punch'] = [fr(p) for p in it['punch']]
    shots.append(sh)
    for tx in it.get('texts', []):
        d = dict(tx); d['from_'] = f0 + fr(tx['at']); d['dur'] = fr(tx['dur']); d.pop('at')
        texts.append(d)
    au = it['audio']
    if au != 'mute':
        if isinstance(au, tuple):
            pieces.append(dict(start=f0 / FPS, dur=(f1 - f0) / FPS, src=au[1], a=au[2], kind='talk'))
        else:
            pieces.append(dict(start=f0 / FPS, dur=(f1 - f0) / FPS, src=it['src'], a=it['a'], kind=au))
    if it.get('sfx'): pieces.append(dict(start=f0 / FPS, sfx=it['sfx']))
    if not sections or it['mus'] != sections[-1]['mode'] or it.get('hit'):
        sections.append(dict(start=f0 / FPS, end=f1 / FPS, mode=it['mus'], hit=bool(it.get('hit')) and it['mus'] in ('hook', 'market', 'travel')))
    else:
        sections[-1]['end'] = f1 / FPS
    t += it['dur']
total = fr(t)
for s in shots: s['from'] = s.pop('from_')
for x in texts: x['from'] = x.pop('from_')
json.dump(dict(fps=FPS, total=total, shots=shots, texts=texts), open(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'the-unknown-era', 'src', 'vlog', 'edl.json'), 'w'), ensure_ascii=False, indent=1)
risers = [s['start'] for s in sections if s['mode'] in ('hook', 'market') and s['start'] > 1 and s['hit']]
json.dump(dict(bpm=BPM, total=total / FPS, sections=sections, risers=risers, pieces=pieces), open('work/audio_plan.json', 'w'), indent=1)
print(f'{len(shots)} shots, {len(texts)} texts, total {total / FPS:.1f}s ({int(total / FPS // 60)}:{total / FPS % 60:04.1f}), {len(sections)} music sections')
for s in sections: print(f"  {s['start']:7.2f}-{s['end']:7.2f} {s['mode']}{' HIT' if s['hit'] else ''}")
