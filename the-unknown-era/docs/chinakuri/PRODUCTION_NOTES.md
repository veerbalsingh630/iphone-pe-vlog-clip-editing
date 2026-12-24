# चिनाकुरी: ज़मीन के नीचे का सच — Production notes, publishing kit

**Channel:** VEERBAL LODHI · **Language:** Hindi (Devanagari) · **Runtime:** 17:02 · **Format:** 1920×1080, 30 fps, H.264 + AAC 320k, −14 LUFS

Companion files in this folder:

| File | What it holds |
| --- | --- |
| `NARRATION_SCRIPT.md` | Full Hindi narration with on-screen text in [brackets] |
| `SCENE_BY_SCENE.md` | All 157 scenes: timestamp, Hindi VO, visual, camera, character movement, environment animation, SFX, music, transition |
| `SOURCES.md` | Every fact with its sources, and what the film deliberately does not claim |
| `thumbnails/thumb-A/B/C.png` | Three thumbnails, 1280×720 (also rendered to `dist/chinakuri/`) |

## 1. Concept

A serious, cinematic 2D-animated documentary. It opens on the 13 December 2026 blast at Chinakuri No. 3, then goes 68 years back to
19 February 1958, when an explosion at Chinakuri Nos. 1 and 2 killed 176 miners by the official count. It then follows the story
through:

- the history of the Raniganj coalfield;
- daily life underground;
- the gas, the explosion and the struggle in the smoke;
- the rescue, the sealing and the flooding;
- the human cost and the inquiry;
- the 2026 parallel and the lessons.

Nothing is invented: no dialogue, no eyewitness words, no dates or tolls beyond the sources. Where sources disagree (175 / 176 /
182 / 183, or 42–50 in 2026), the film says so on screen. Everyone appears as a silhouette or a featureless figure. Every
recreated scene carries the tag "प्रतीकात्मक दृश्य".

## 2. Chapters (YouTube timestamps)

```
0:00 अँधेरा ज़मीन के नीचे
1:37 चिनाकुरी का इतिहास
3:16 खदान के अंदर की ज़िंदगी
5:10 हादसे से पहले
6:24 जब तबाही आई
7:48 ज़िंदगी की जंग
9:06 बचाव अभियान
10:11 इंसानी क़ीमत
11:33 जाँच और उसके बाद
13:23 जो इतिहास को कभी नहीं भूलना चाहिए
```

## 3. Voice direction

**Engine:** Kokoro (local, open-weight) Hindi male voice `hm_omega`. It is a synthetic voice, not a clone of any real person.

**Speed:** base 0.90×. Hook lines run at 0.84× for weight. Numbers and dates are written out for natural Hindi reading.

**Character:** deep, calm, measured. No shouting and no melodrama; the facts carry the weight.

**Pauses** (`tts/generate_chinakuri_vo.py`):

| Where | Gap |
| --- | --- |
| Between sentences | 0.42 s |
| Between paragraphs | 0.85 s |
| Before each chapter (chapter card) | 4.2 s |
| After the hook (title card) | 7.0 s |
| End card | 9 s |

**Processing:**
- Pitch is lowered slightly (rubberband ×0.95, about −0.9 semitone).
- EQ: +3.2 dB at 105 Hz for chest, −1.6 dB at 450 Hz to clear boxiness, +1.6 dB at 2.9 kHz for presence, −2 dB at 8 kHz to soften sibilance.

**Checking:** every chapter was transcribed back with Whisper (small) to confirm the Hindi is intelligible, including ड़ words and numbers.

## 4. Sound direction

All sound is synthesised in `tts/sound_design_chinakuri.py`: no samples, no stock or copyrighted music.

**Score:** dark and restrained, in D phrygian.
- Low string-like pads and drones carry the base.
- A bansuri-like flute carries two themes for the human moments.
- Bass pulse, ticks and toms carry tension.
- The arc rises in ch1, ch5 and ch10. Ch6 and ch8 are very sparse.

**Strategic silence:** the score drops out completely at four points, leaving only ambience and SFX:
- the gas science pause in ch3;
- the blast itself in ch5;
- the end of ch9;
- the moment before the 2026 map in ch10.

**Ambience:** one bed per scene, chosen by the scene's location:

| Location | Bed |
| --- | --- |
| Mine | rumble, drips, creaking timber |
| Deep section | sub drone |
| Colliery yard, 1958 | wind, distant engine chuffs, metal clanks |
| Night, 2026 | crickets, generator hum |
| Fire | roar and crackle |
| Water | rush and pumps |
| Court / room | room tone, murmur, clock |
| Village | evening wind, birds |
| Memorial | near-silence |

**SFX:**
- 37 hit types placed on the frame, including the cage gate, pick strikes, sparks, gas hiss, the outburst, the explosion with debris, a far boom, the fan winding down, the alarm bell, rescue footsteps, mask breathing, stamps and the pump.
- Whooshes sit on whip pans and wipes; an impact sits on every flash cut.

**Mix:**
- Side-chain ducking under the voice: music −70 %, ambience −45 %, SFX −35 % while narration plays.
- Reverb: 3.6 s on the score, 2.4 s on the SFX.
- Soft tanh glue on the mix bus.

**Master:** −14 LUFS integrated with a −2 dBFS limiter ceiling (stays under −1 dBTP after AAC), in `scripts/master-audio.mjs`.

## 5. Editing instructions (as built)

**Pacing:** 157 scenes, median 5.9 s. Hook shots are short (1–5 s, on the beat of each line); ch6 and ch8 hold longer (6–12 s) to let the silence work.

**Always moving:** no static slides. Every scene has one or more of these:
- a camera move (dolly, push-in, track, zoom, shake);
- moving figures;
- environment animation (smoke, embers, dust, flicker, water, gas).

**Transitions:**
- Hard cuts in action.
- Crossfades and dips to black for time jumps and grief.
- Whip pans for energy in history.
- White flash cuts only for the blast moments.

**Text on screen:**
- Hindi lower-third captions (Mukta 700) for key statements and figures.
- Date stamps, name cards, the timeline, the toll comparison and the ownership chart carry their own text, so captions are suppressed there to avoid doubling.

**Typography:** Rozha One for titles, Tiro Devanagari Hindi for statements, Mukta for captions. All three are under the SIL Open Font License.

**Grade:** warm amber for 1958 and history, cold blue for 2026, sepia for archives. Film grain, vignette and thin letterbox bars throughout.

**Sensitivity:**
- No faces, no lip-sync, no gore.
- The 2026 accused are not named, and the film states that the charges are still to be proven in court.
- The operator is described only as "एक निजी कंपनी".

**Rebuilding the video:** `./scripts/render-chinakuri.sh`. It renders in chunks (resumable), then mixes the narration with the bed, then masters.

## 6. पाँच टाइटल (5 Hindi titles)

1. **चिनाकुरी: ज़मीन के नीचे का सच | 1958 की खदान त्रासदी से 2026 के धमाके तक** (recommended)
2. 176 मज़दूर, एक धमाका: चिनाकुरी कोयला खदान हादसे की पूरी कहानी
3. एक ही खदान, दो त्रासदियाँ: चिनाकुरी 1958 और 2026
4. चिनाकुरी खदान हादसा: ज़मीन के नीचे उस दिन क्या हुआ था?
5. भारत की सबसे भयानक खदान त्रासदियों में से एक: चिनाकुरी की अनकही कहानी

## 7. Three thumbnail concepts (3–5 Hindi words each)

**A. "दो बार लौटी मौत"** (recommended)
- **Image:** split screen. The 1958 pithead in sepia on the left, the 2026 pithead at night with floodlights on the right. The years 1958 and 2026 sit at the top.
- **Text:** huge cream lettering with a black stroke; "मौत" in red.
- **Why:** it tells the whole story (same place, twice) in one glance and reads at phone size. File: `thumb-A.png`.

**B. "176 ज़िंदगियाँ · एक धमाका"**
- **Image:** a field of 176 diyas under a red blast glow. A giant gold "176", with "1958" in the corner.
- **Why:** an emotional and factual hook using the official toll. File: `thumb-B.png`.

**C. "ज़मीन के नीचे क्या हुआ?"**
- **Image:** a lone miner silhouette facing camera in a smoky roadway with a fire glow behind. Text on the dark left side, with "चिनाकुरी · 1958" in red.
- **Why:** a curiosity hook. Best as an A/B test against A. File: `thumb-C.png`.

All three carry only the VEERBAL LODHI name, and show no faces.

## 8. SEO description (paste into YouTube)

```
13 दिसंबर 2026 को आसनसोल के पास चिनाकुरी नंबर 3 कोयला खदान में एक ज़ोरदार धमाका हुआ। लेकिन चिनाकुरी के नाम के साथ यह पहली त्रासदी नहीं थी।

19 फ़रवरी 1958 को इसी चिनाकुरी कोलियरी (पिट 1 और 2, रानीगंज कोलफ़ील्ड) में हुए विस्फोट में आधिकारिक आँकड़ों के मुताबिक़ 176 मज़दूरों की जान गई थी। इस डॉक्यूमेंट्री में देखिए रानीगंज में कोयला खनन का इतिहास, खदान के अंदर की ज़िंदगी, मीथेन गैस का ख़तरा, धमाके का दिन, बचाव की कोशिशें, कोर्ट ऑफ़ इन्क्वायरी और संसद की बहस, और 68 साल बाद 2026 में फिर हुआ हादसा। साथ में वे सवाल भी, जिनके जवाब आज भी पूरे नहीं मिले।

अध्याय
0:00 अँधेरा ज़मीन के नीचे
1:37 चिनाकुरी का इतिहास
3:16 खदान के अंदर की ज़िंदगी
5:10 हादसे से पहले
6:24 जब तबाही आई
7:48 ज़िंदगी की जंग
9:06 बचाव अभियान
10:11 इंसानी क़ीमत
11:33 जाँच और उसके बाद
13:23 जो इतिहास को कभी नहीं भूलना चाहिए

ज़रूरी बातें
• 1958 की मौतों के आँकड़े अलग-अलग स्रोतों में 175, 176, 182 और 183 बताए गए हैं; आधिकारिक आँकड़ा 176 है।
• 2026 की घटना की जानकारी 24 दिसंबर 2026 तक की रिपोर्टों पर आधारित है। मृतकों की संख्या रिपोर्टों में 42 से 50 के बीच बताई गई है और जाँच जारी है।
• FIR में नामज़द लोगों की गिरफ़्तारी हुई है; आरोप अभी अदालत में साबित होने बाक़ी हैं।
• इस वीडियो के सभी दृश्य प्रतीकात्मक एनिमेशन हैं। किसी व्यक्ति का चेहरा, आवाज़ या बयान दिखाया या गढ़ा नहीं गया है। नैरेशन एक सिंथेटिक (AI) आवाज़ में है।

मुख्य स्रोत
लोकसभा बहस, 8 मई 1958 और 2 अप्रैल 1959 (eparlib.nic.in) · कोयला मंत्रालय (coal.gov.in) · Outlook · Governance Now · The Week · The Federal · NewsDrum · Down To Earth · Business Standard · ThePrint · Al Jazeera · Deccan Herald

उन सभी मज़दूरों की याद में, जो ज़मीन के नीचे गए और लौटकर नहीं आए।

#चिनाकुरी #Chinakuri #CoalMineDisaster #HindiDocumentary #Asansol
```

## 9. Tags (comma-separated, under 500 characters)

```
चिनाकुरी, Chinakuri, Chinakuri mine disaster, Chinakuri 1958, चिनाकुरी खदान हादसा, Chinakuri blast 2026, Asansol mine blast, आसनसोल खदान धमाका, Kulti coal mine, Raniganj coalfield, रानीगंज, coal mine disaster India, कोयला खदान हादसा, methane explosion, mine safety India, ECL, Hindi documentary, हिंदी डॉक्यूमेंट्री, भारत का इतिहास, VEERBAL LODHI
```

## 10. Hashtags

`#चिनाकुरी #Chinakuri #CoalMineDisaster #HindiDocumentary #Asansol`. YouTube shows the first three above the title.

## 11. Pinned comment

```
इस वीडियो का हर तथ्य सरकारी रिकॉर्ड, संसद की बहस और विश्वसनीय रिपोर्टों पर आधारित है। जहाँ स्रोतों में अंतर है, वहाँ हमने वह अंतर भी बताया है। 🙏

1958 और 2026, दोनों हादसों में जान गँवाने वाले मज़दूरों और उनके परिवारों के लिए हमारी गहरी संवेदनाएँ।

आपकी राय में, 68 साल बाद भी खदानों में ऐसे हादसे क्यों हो रहे हैं? और क्या आपके इलाक़े में भी कोई ऐसी घटना है जिसे इतिहास भूल गया? कमेंट में ज़रूर बताइए।
```

## 12. Upload checklist

- Upload `dist/veerbal-lodhi-chinakuri.mp4`, then title 1, the description above (chapters included), tags, and thumbnail A.
- Category: Education, or News & Politics. Language: Hindi. Captions: Hindi. The on-screen Hindi lower thirds cover key statements; YouTube's auto-captions can be checked against `NARRATION_SCRIPT.md`.
- Altered or synthetic content: the visuals are clearly animated, not realistic. Disclose the synthetic narration in the description (already included).
- Recheck the 2026 figures on the day of upload. If the toll or the inquiry status changes, update the description notes; the film itself dates its 2026 figures to 24 December 2026.
