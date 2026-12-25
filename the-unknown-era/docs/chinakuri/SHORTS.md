# चिनाकुरी — 5 YouTube Shorts

Cut from the full film (Brian narration, 1.2x) by `scripts/build-chinakuri-shorts.py`; render with
`scripts/render-chinakuri-shorts.sh`. Files: `dist/shorts/chinakuri-short-<n>-<slug>.mp4`, 1080×1920, 30 fps, about
49–67 s each. Every Short closes on the film's end card with "पूरी डॉक्यूमेंट्री चैनल पर देखें".

For each Short: paste the title, paste the description, and replace `[पूरी डॉक्यूमेंट्री का लिंक]` with the long video's
link (or set the long video as the Short's "Related video" in YouTube Studio, which gives a tappable link on the Short).

**Covers** (1080×1920 JPG, under 2 MB): `docs/chinakuri/thumbnails/shorts/chinakuri-short-<n>-<slug>-cover.jpg`, made by
`src/chinakuri/ShortThumbs.tsx` (`npx remotion still src/chinakuri/thumb-entry.tsx Chinakuri-ShortThumb out.png
--props='{"id":"1"}'`). The text sits in the top third, clear of the Shorts buttons and caption. No channel name.

| Short | Cover text | Scene |
| --- | --- | --- |
| 1 | 68 साल बाद / फिर धमाका! | the blast down the roadway, a miner running toward camera |
| 2 | दिखती नहीं, / पर मार देती है! · मीथेन | methane molecules drifting through a lamp-lit roadway |
| 3 | 176 / मज़दूर, एक धमाका · 19 फ़रवरी 1958 | the 176 memorial lamps under a red glow |
| 4 | बचने का / सिर्फ़ एक रास्ता | a miner in the smoke, cold light at the end of the roadway |
| 5 | 2026 / फिर वही खदान! | the colliery at night, emergency lights, families at the fence |

Every description keeps the last two lines: the visuals are symbolic animation, and the narration is a synthetic voice
credited to ElevenLabs (required on ElevenLabs' free plan).

---

## Short 1 · 68 साल बाद उसी खदान में फिर धमाका! (67 s)

The film's opening: the invisible gas, the 13 December 2026 blast at Chinakuri No. 3, and the 1958 disaster at the same
colliery that killed 176 miners.

**Title**
```
68 साल बाद उसी खदान में फिर धमाका! | चिनाकुरी की सच्ची कहानी #shorts
```

**Description**
```
13 दिसंबर 2026 को आसनसोल के पास चिनाकुरी नंबर 3 खदान में धमाका हुआ। लेकिन यह पहली बार नहीं था। 19 फ़रवरी 1958 को इसी चिनाकुरी की ज़मीन के नीचे हुए विस्फोट में आधिकारिक आँकड़ों के मुताबिक़ 176 मज़दूरों की जान गई थी।

पूरी कहानी: [पूरी डॉक्यूमेंट्री का लिंक]

दृश्य प्रतीकात्मक एनिमेशन हैं। नैरेशन सिंथेटिक (AI) आवाज़ में है। आवाज़: ElevenLabs (elevenlabs.io)

#चिनाकुरी #Chinakuri #CoalMine #HindiDocumentary #shorts
```

---

## Short 2 · कोयला खदान का सबसे ख़ामोश क़ातिल (49 s)

Methane explained: no colour, no smell; firedamp; explosive between about 5 and 15 per cent; then afterdamp and carbon
monoxide.

**Title**
```
मीथेन: कोयला खदान का सबसे ख़ामोश क़ातिल | न दिखती है, न सूँघी जा सकती है #shorts
```

**Description**
```
कोयले की परतों में छिपी मीथेन गैस का न रंग होता है, न गंध। हवा में इसकी मात्रा लगभग 5 से 15 प्रतिशत हो जाए, तो एक चिंगारी काफ़ी है। और धमाके के बाद आती है आफ़्टरडैम्प, यानी कार्बन मोनोऑक्साइड वाली ज़हरीली हवा।

चिनाकुरी खदान हादसे की पूरी कहानी: [पूरी डॉक्यूमेंट्री का लिंक]

दृश्य प्रतीकात्मक एनिमेशन हैं। नैरेशन सिंथेटिक (AI) आवाज़ में है। आवाज़: ElevenLabs (elevenlabs.io)

#मीथेन #CoalMine #MineSafety #चिनाकुरी #shorts
```

---

## Short 3 · 19 फ़रवरी 1958: 176 मज़दूर, एक धमाका (56 s)

The day of the disaster: the gas outburst from the lower seam, the spark, the explosion and fires, the ventilation
destroyed, and 176 lives by the official count. It also says that the sources disagree on how many were underground and
on the exact time.

**Title**
```
19 फ़रवरी 1958: जब एक धमाके ने 176 मज़दूरों की जान ले ली | चिनाकुरी #shorts
```

**Description**
```
19 फ़रवरी 1958। चिनाकुरी कोलियरी के पिट 1 और 2 में नीचे की परत से अचानक भारी मात्रा में ज्वलनशील गैस निकली, और एक चिंगारी ने उसे छू लिया। आधिकारिक आँकड़ों के मुताबिक़ 176 मज़दूरों की जान गई (कुछ स्रोतों में 175, 182 या 183)।

पूरी डॉक्यूमेंट्री: [पूरी डॉक्यूमेंट्री का लिंक]

दृश्य प्रतीकात्मक एनिमेशन हैं। नैरेशन सिंथेटिक (AI) आवाज़ में है। आवाज़: ElevenLabs (elevenlabs.io)

#चिनाकुरी #Chinakuri1958 #IndianHistory #CoalMine #shorts
```

---

## Short 4 · खदान में धमाके के बाद बचने का सिर्फ़ एक रास्ता (54 s)

What survivors of a mine explosion face: darkness, dust, afterdamp, broken ventilation, and the race to fresh air and the
shaft. It ends on the film's promise not to invent the words of those who died.

**Title**
```
खदान में धमाके के बाद बचने का सिर्फ़ एक रास्ता होता है | चिनाकुरी 1958 #shorts
```

**Description**
```
किसी भी खदान में धमाके के बाद असली लड़ाई वहीं से शुरू होती है। अँधेरा, धूल, और बिना चेतावनी बेहोश कर देने वाली कार्बन मोनोऑक्साइड। बचने का एक ही रास्ता होता है: ताज़ी हवा की तरफ़, शाफ़्ट की तरफ़।

1958 में चिनाकुरी में फँसे लोगों के आख़िरी पलों का कोई प्रामाणिक बयान उपलब्ध नहीं है, इसलिए हम उनके शब्द नहीं गढ़ते।

पूरी डॉक्यूमेंट्री: [पूरी डॉक्यूमेंट्री का लिंक]

दृश्य प्रतीकात्मक एनिमेशन हैं। नैरेशन सिंथेटिक (AI) आवाज़ में है। आवाज़: ElevenLabs (elevenlabs.io)

#चिनाकुरी #MineSafety #CoalMine #HindiDocumentary #shorts
```

---

## Short 5 · 2026: उसी चिनाकुरी में फिर मीथेन का धमाका (59 s)

The 2026 blast: about 1.3 km from the 1958 site (per reports), 58 trapped at first count, 36 bodies recovered by
24 December, 42–50 deaths in different reports, and ECL's preliminary finding of accumulated methane; then "68 years
apart, the gas has not changed". It leaves out the arrests and the union leader's claim, which a Short cannot give
their full context.

**Title**
```
2026: 68 साल बाद उसी चिनाकुरी में फिर मीथेन धमाका | क्या बदला? #shorts
```

**Description**
```
13 दिसंबर 2026 को चिनाकुरी नंबर 3 खदान में धमाका हुआ, रिपोर्टों के मुताबिक़ 1958 के हादसे वाली जगह से सिर्फ़ लगभग 1.3 किलोमीटर दूर। ईस्टर्न कोलफ़ील्ड्स की शुरुआती जाँच के मुताबिक़ जमा हुई मीथेन गैस इसकी वजह बनी। 68 साल में तकनीक बदली, क़ानून बने, लेकिन ज़मीन के नीचे की वह गैस नहीं बदली।

आँकड़े 24 दिसंबर 2026 तक की रिपोर्टों पर आधारित हैं; मृतकों की संख्या रिपोर्टों में 42 से 50 के बीच है और जाँच जारी है।

पूरी डॉक्यूमेंट्री: [पूरी डॉक्यूमेंट्री का लिंक]

दृश्य प्रतीकात्मक एनिमेशन हैं। नैरेशन सिंथेटिक (AI) आवाज़ में है। आवाज़: ElevenLabs (elevenlabs.io)

#चिनाकुरी #Asansol #CoalMineBlast #MineSafety #shorts
```

---

## Posting order

1 → 3 → 2 → 5 → 4, one a day after the long video goes live. Short 1 is the strongest hook and points straight at the
film; recheck the 2026 figures before posting Short 5.
