#!/usr/bin/env python3
"""
Builds the voice-over recording script for the Chinakuri film, for a narrator recording their own voice:
every line with the time it starts in the video, how long the current narration takes, and the most time it may take
before the next line starts. Numbers are written out as they should be spoken.

Outputs: docs/chinakuri/VOICEOVER_SCRIPT.md and docs/chinakuri/VOICEOVER_SCRIPT.html (print the HTML to PDF).
usage: python3 scripts/build-chinakuri-vo-script.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
script = json.loads((ROOT / 'src/chinakuri/data/script.json').read_text())
man = json.loads((ROOT / 'src/chinakuri/data/voice-manifest.json').read_text())

spoken = {}
for c in script['chapters']:
    for p in c['paragraphs']:
        for x in (p['sentences'] if isinstance(p, dict) else p):
            # say numbers the way the line is meant to be read; keep the written line (with its pauses) otherwise
            spoken[x['id']] = x.get('tts', x['text']) if re.search(r'\d', x['text']) else x['text']

MOOD = {
    'ch1': 'गंभीर, धीमा, रहस्य से भरा। हर छोटे वाक्य के बाद ठहराव। "अँधेरा। कोयला।" जैसे शब्द अलग-अलग, वज़न के साथ।',
    'ch2': 'कहानी सुनाने वाला अंदाज़, थोड़ा गर्म और साफ़। तारीख़ें और नाम स्पष्ट बोलें।',
    'ch3': 'शांत, वर्णन करने वाला। मज़दूरों की ज़िंदगी के लिए सम्मान। गैस वाले हिस्से में धीमे और साफ़।',
    'ch4': 'धीरे-धीरे बढ़ता तनाव। आवाज़ नीची रखें, जल्दबाज़ी नहीं।',
    'ch5': 'संयमित। धमाके वाली लाइनों में चिल्लाना नहीं, बल्कि भारी और धीमा। "176 ज़िंदगियाँ" के बाद लंबा ठहराव।',
    'ch6': 'बहुत धीमा और नरम, लगभग फुसफुसाहट के क़रीब। यह हिस्सा सम्मान का है, नाटक का नहीं।',
    'ch7': 'शुरू में थोड़ी तेज़ी (बचाव की कोशिश), फिर उम्मीद टूटने पर आवाज़ भारी।',
    'ch8': 'दुख और गरिमा। आँकड़े साफ़ बोलें, हर आँकड़े के बाद ठहराव।',
    'ch9': 'तथ्य बताने वाला, संतुलित, निष्पक्ष। कोई राय नहीं।',
    'ch10': 'गंभीर। 2026 के आँकड़े सावधानी से ("रिपोर्टों के मुताबिक़")। आख़िरी लाइनें बहुत धीमी, ठहराव के साथ।',
}

PRON = [
    ('चिनाकुरी', 'चि-ना-कु-री'),
    ('सम्नर और हीटली', 'सम्-नर, ही-ट-ली (दो अंग्रेज़ों के नाम)'),
    ('द्वारकानाथ टैगोर', 'द्वार-का-नाथ टै-गोर'),
    ('फ़ायरडैम्प', 'फ़ायर-डैम्प (मीथेन का पुराना नाम)'),
    ('आफ़्टरडैम्प', 'आफ़्टर-डैम्प (धमाके के बाद की ज़हरीली गैसें)'),
    ('एम डी ओ', 'एम-डी-ओ, अक्षर अलग-अलग'),
    ('एफ़ आई आर', 'एफ़-आई-आर, अक्षर अलग-अलग'),
    ('खान सुरक्षा महानिदेशालय', 'खान सु-रक्षा महा-नि-दे-शा-लय'),
    ('कोर्ट ऑफ़ इन्क्वायरी', 'कोर्ट ऑफ़ इन्-क्वाय-री'),
    ('सोदपुर, आसनसोल, रानीगंज, दामोदर', 'सोद-पुर, आ-सन-सोल, रानी-गंज, दा-मो-दर'),
    ('ज़, फ़, क़, ख़', 'नुक़्ते वाले अक्षर हल्के और साफ़: ज़मीन, फ़रवरी, क़रीब, ख़ामोश'),
]


def tc(sec):
    return f'{int(sec // 60)}:{sec % 60:04.1f}'


chapters = man['chapters']
rows = []  # (chapter, para, id, start, target, max, text)
for ci, ch in enumerate(chapters):
    ss = ch['sentences']
    for si, s in enumerate(ss):
        start = ch['start'] + s['s']
        target = s['e'] - s['s']
        if si + 1 < len(ss):
            nxt = ch['start'] + ss[si + 1]['s']
            mx = nxt - start - 0.3
        elif ci + 1 < len(chapters):
            nxt = chapters[ci + 1]['start'] + chapters[ci + 1]['sentences'][0]['s']
            mx = nxt - start - 1.2  # leave the chapter card free
        else:
            mx = man['total'] - start - 3.0
        rows.append((ch, s['para'], s['id'], start, target, max(target, mx), spoken[s['id']]))

TIPS = [
    'शांत कमरा चुनें (पंखा/AC बंद)। कपड़ों/पर्दों वाला कमरा बेहतर, ख़ाली कमरे में गूँज आती है।',
    'iPhone: Settings → Voice Memos → Audio Quality → Lossless। फ़ोन मुँह से 15–20 सेमी दूर, थोड़ा तिरछा रखें।',
    'हर अध्याय की अलग रिकॉर्डिंग करें और नाम रखें: ch1, ch2 … ch10।',
    'हर लाइन से पहले 1–2 सेकंड चुप रहें। ग़लती हो जाए तो रुकें, 2 सेकंड चुप रहें और पूरी लाइन फिर से पढ़ें। ग़लत हिस्सा मैं काट दूँगा।',
    'आवाज़: गहरी, शांत, धीमी, डॉक्यूमेंट्री जैसी। चिल्लाना या नाटक नहीं, तथ्य ख़ुद असर करेंगे।',
    '"लगभग" = अभी की आवाज़ जितने सेकंड लेती है। "अधिकतम" = उससे पहले अगली लाइन शुरू हो जाती है। हर लाइन अधिकतम समय के अंदर रखें।',
    'कॉमा (,) पर छोटा ठहराव, पूर्ण विराम (।) पर पूरा ठहराव, "..." पर रुककर, और पैराग्राफ़ के बीच की डैश वाली लाइन पर लंबा ठहराव (लगभग 1 सेकंड)।',
    'रिकॉर्डिंग मुझे भेज दें: मैं हर लाइन को वीडियो में उसके सही समय पर बैठाकर, म्यूज़िक और साउंड के साथ मिक्स करके नया वीडियो बना दूँगा। वीडियो के दृश्य और कैप्शन वही रहेंगे।',
]

# ------------------------------------------------------------------ markdown
md = ['# चिनाकुरी: ज़मीन के नीचे का सच — वॉयस-ओवर रिकॉर्डिंग स्क्रिप्ट', '',
      f'VEERBAL LODHI · कुल वीडियो {tc(man["total"])} · {len(rows)} लाइनें · 10 अध्याय', '',
      '## रिकॉर्डिंग से पहले', '']
md += [f'{i + 1}. {t}' for i, t in enumerate(TIPS)]
md += ['', '## उच्चारण', '', '| शब्द | ऐसे बोलें |', '| --- | --- |'] + [f'| {a} | {b} |' for a, b in PRON] + ['']
last_ch, last_para = None, None
for ch, para, sid, start, target, mx, text in rows:
    if ch['id'] != last_ch:
        n = ch['id'][2:]
        md += ['', f'## अध्याय {n} — {ch["title"]}', '',
               f'*{ch["titleEn"]} · फ़ाइल: **{ch["id"]}** · वीडियो में {tc(start)} से · अंदाज़: {MOOD[ch["id"]]}*', '']
        last_ch, last_para = ch['id'], para
    elif para != last_para:
        md += ['---', '']
        last_para = para
    md += [f'**[{sid}]** `{tc(start)}` · लगभग {target:.1f} से. · अधिकतम {mx:.1f} से.  ', f'{text}', '']
(ROOT / 'docs/chinakuri/VOICEOVER_SCRIPT.md').write_text('\n'.join(md) + '\n')

# ------------------------------------------------------------------ html (for a phone-friendly PDF)
fonts = ROOT / 'public/chinakuri/fonts'
face = ''.join(
    f"@font-face{{font-family:'{fam}';src:url('file://{fonts}/{f}') format('woff2');font-weight:{w};}}"
    for fam, f, w in [
        ('Mukta', 'Mukta-500-devanagari.woff2', 500), ('Mukta', 'Mukta-500-latin.woff2', 500),
        ('Mukta', 'Mukta-700-devanagari.woff2', 700), ('Mukta', 'Mukta-700-latin.woff2', 700),
        ('Mukta', 'Mukta-800-devanagari.woff2', 800), ('Mukta', 'Mukta-800-latin.woff2', 800),
        ('Rozha One', 'RozhaOne-400-devanagari.woff2', 400), ('Rozha One', 'RozhaOne-400-latin.woff2', 400),
    ]
)
css = face + """
@page { size: A5; margin: 12mm 11mm 14mm; }
body { font-family: 'Mukta', sans-serif; color: #1d1a16; font-size: 12.5pt; line-height: 1.55; }
h1 { font-family: 'Rozha One', serif; font-weight: 400; font-size: 22pt; line-height: 1.2; margin: 0 0 2mm; }
.sub { color: #7a6a55; font-size: 10pt; margin-bottom: 6mm; }
h2 { font-family: 'Rozha One', serif; font-weight: 400; font-size: 17pt; margin: 0 0 1mm; color: #5a2a10; }
.ch { break-before: page; }
.meta { font-size: 9.5pt; color: #6b5a45; background: #f6efe4; border-left: 3px solid #c8742a; padding: 2mm 3mm; margin: 1mm 0 4mm; }
.line { margin: 0 0 3.2mm; break-inside: avoid; }
.tag { font-size: 8.5pt; color: #8a7760; font-weight: 700; letter-spacing: .2px; }
.tag b { color: #c8742a; }
.txt { font-size: 14pt; font-weight: 500; }
.para { border: 0; border-top: 1px dashed #d8c8b0; margin: 3.5mm 0 4mm; }
ol { padding-left: 5mm; font-size: 10.5pt; } li { margin-bottom: 1.5mm; }
table { border-collapse: collapse; width: 100%; font-size: 10pt; margin-top: 2mm; }
td, th { border-bottom: 1px solid #e6dccb; padding: 1.3mm 1.5mm; text-align: left; vertical-align: top; }
th { color: #6b5a45; }
h3 { font-size: 12pt; margin: 5mm 0 1mm; color: #5a2a10; }
"""
e = html.escape
h = [f'<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><style>{css}</style></head><body>',
     '<h1>चिनाकुरी: ज़मीन के नीचे का सच</h1>',
     f'<div class="sub">वॉयस-ओवर रिकॉर्डिंग स्क्रिप्ट · VEERBAL LODHI · कुल {tc(man["total"])} · {len(rows)} लाइनें</div>',
     '<h3>रिकॉर्डिंग से पहले</h3><ol>' + ''.join(f'<li>{e(t)}</li>' for t in TIPS) + '</ol>',
     '<h3>उच्चारण</h3><table><tr><th>शब्द</th><th>ऐसे बोलें</th></tr>' + ''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td></tr>' for a, b in PRON) + '</table>']
last_ch, last_para = None, None
for ch, para, sid, start, target, mx, text in rows:
    if ch['id'] != last_ch:
        if last_ch:
            h.append('</div>')
        n = ch['id'][2:]
        h.append(f'<div class="ch"><h2>अध्याय {n} — {e(ch["title"])}</h2>'
                 f'<div class="meta">{e(ch["titleEn"])} · फ़ाइल का नाम: <b>{ch["id"]}</b> · वीडियो में {tc(start)} से<br>अंदाज़: {e(MOOD[ch["id"]])}</div>')
        last_ch, last_para = ch['id'], para
    elif para != last_para:
        h.append('<hr class="para">')
        last_para = para
    h.append(f'<div class="line"><div class="tag"><b>{sid}</b> · {tc(start)} · लगभग {target:.1f} से. · अधिकतम {mx:.1f} से.</div>'
             f'<div class="txt">{e(text)}</div></div>')
h.append('</div></body></html>')
(ROOT / 'docs/chinakuri/VOICEOVER_SCRIPT.html').write_text(''.join(h))
print('wrote docs/chinakuri/VOICEOVER_SCRIPT.md and .html,', len(rows), 'lines')
