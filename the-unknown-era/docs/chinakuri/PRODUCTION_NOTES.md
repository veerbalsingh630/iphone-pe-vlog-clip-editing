# चिनाकुरी: ज़मीन के नीचे का सच — Production notes, publishing kit

**Channel:** VEERBAL LODHI · **Language:** Hindi (Devanagari) · **Runtime:** 11:49 · **Format:** 1920×1080, 30 fps, H.264 + AAC 320k, −14 LUFS

Companion files in this folder:

| File | What it holds |
| --- | --- |
| `NARRATION_SCRIPT.md` | Full Hindi narration with on-screen text in [brackets] |
| `SCENE_BY_SCENE.md` | All 157 scenes: timestamp, Hindi VO, visual, camera, character movement, environment animation, SFX, music, transition |
| `SOURCES.md` | Every fact with its sources, and what the film deliberately does not claim |
| `thumbnails/thumb-A…E.png` | Five thumbnails, 1280×720 (also rendered to `dist/chinakuri/`); D is the recommended one |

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
1:13 चिनाकुरी का इतिहास
2:22 खदान के अंदर की ज़िंदगी
3:43 हादसे से पहले
4:33 जब तबाही आई
5:30 ज़िंदगी की जंग
6:26 बचाव अभियान
7:11 इंसानी क़ीमत
8:09 जाँच और उसके बाद
9:24 जो इतिहास को कभी नहीं भूलना चाहिए
```

## 3. Voice direction

**Voice:** ElevenLabs premade voice **Brian** ("Deep, Resonant and Comforting", voice id `nPczCjzI2devNBz1zQrb`), model
`eleven_multilingual_v2`, language Hindi (`hi`), default voice settings. It is a stock synthetic voice, not a clone of any
real person. Numbers and dates are written out in Hindi words so they are read naturally.

**Speed:** 1.2× (requested by the channel), applied after generation with rubberband time-stretch, so the pitch and the
depth of the voice are kept.

**How it was made:**
1. One take per chapter (ch10 in two halves), 11 takes, 9,662 characters. Whole chapters keep the reading natural across
   sentences. The raw takes and their text are in `tts/source/chinakuri-brian/`.
2. `tts/split_by_silence.py` cuts each take into its sentences (132 in all) at the pauses, matching the pauses to the
   script's sentence lengths. The cuts were checked against ElevenLabs' own word timings for ch4, ch6 and ch7: every one
   falls on a sentence end.
3. `tts/ingest_chinakuri_voice.py --tempo 1.2 --gap 0.9` speeds each sentence up and lays the sentences on the film's
   timeline, which drives every shot, caption and sound cue.

**Pauses** (on the film timeline, after the speed-up):

| Where | Gap |
| --- | --- |
| Between sentences | 0.38 s, plus any pause written into the script |
| Between paragraphs | 0.77 s |
| Before each chapter (chapter card) | 4.2 s |
| After the hook (title card) | 7.0 s |
| End card | 9 s |

**Processing:** high-pass at 60 Hz; EQ +1.5 dB at 110 Hz for chest, −1.2 dB at 420 Hz to clear boxiness, +1 dB at 3 kHz for
presence; gentle compression (2.2:1) and a peak limiter. No pitch change.

**Licence:** the narration was generated on the channel's ElevenLabs account. ElevenLabs' free plan requires attribution
("ElevenLabs" credit) and does not include a commercial licence; a monetised upload needs a paid plan (Starter or higher)
at the time of generation, or the narration made again on one.

**Previous version:** the first cut (17:02) used the local Kokoro voice `hm_omega` at 0.90×. Its file is kept as
`dist/veerbal-lodhi-chinakuri-kokoro.mp4` (not in git); `tts/generate_chinakuri_vo.py` makes that narration again.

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

## 6. Titles (pair with thumbnail D)

1. **176 जानें लेने वाली खदान में 68 साल बाद फिर धमाका | चिनाकुरी की पूरी कहानी** (recommended: the thumbnail says
   "68 साल बाद फिर धमाका!", the title adds what makes it matter, 176 lives)
2. चिनाकुरी: एक ही खदान, दो धमाके, 68 साल का फ़ासला | 1958 vs 2026
3. ज़मीन के नीचे मौत का जाल: चिनाकुरी कोयला खदान की अनकही कहानी
4. चिनाकुरी: ज़मीन के नीचे का सच | 1958 की खदान त्रासदी से 2026 के धमाके तक (the film's own title)
5. चिनाकुरी खदान हादसा: ज़मीन के नीचे उस दिन क्या हुआ था?

## 7. Thumbnail concepts (one line of Hindi each)

**D. "68 साल बाद फिर धमाका!"** (recommended)
- **Image:** a mine roadway, timber sets lit by a fireball tearing down from the far end; sparks and coal fly outward, frozen
  mid-air. A miner silhouette with a lit head lamp runs towards camera, backlit by the blast.
- **Text:** one line across the bottom, cream with a thick black stroke; "फिर धमाका!" in red.
- **Why:** one line, a big bright focal point and a curiosity gap ("again?") that the video answers: 1958, then the 2026
  blast at the same colliery 68 years later. Reads at phone size. File: `thumb-D.png`.

**E. "फिर वही खदान, फिर मौत!"**
- Same image as D with a sharper line. Use it as the A/B test against D. File: `thumb-E.png`.

**A. "दो बार लौटी मौत"**
- **Image:** split screen. The 1958 pithead in sepia on the left, the 2026 pithead at night with floodlights on the right. The years 1958 and 2026 sit at the top.
- **Text:** huge cream lettering with a black stroke; "मौत" in red.
- **Why:** it tells the whole story (same place, twice) in one glance and reads at phone size. File: `thumb-A.png`.

**B. "176 ज़िंदगियाँ · एक धमाका"**
- **Image:** a field of 176 diyas under a red blast glow. A giant gold "176", with "1958" in the corner.
- **Why:** an emotional and factual hook using the official toll. File: `thumb-B.png`.

**C. "ज़मीन के नीचे क्या हुआ?"**
- **Image:** a lone miner silhouette facing camera in a smoky roadway with a fire glow behind. Text on the dark left side, with "चिनाकुरी · 1958" in red.
- **Why:** a curiosity hook. Best as an A/B test against A. File: `thumb-C.png`.

None of them shows a face. A, B and C carry the VEERBAL LODHI name; D and E carry no name at all (only the one line of text).

## 8. Description (paste into YouTube)

The first two lines are what search and the watch page show before "...more", so they carry the hook.

```
जिस चिनाकुरी कोलियरी में 1958 के एक धमाके ने 176 मज़दूरों की जान ली थी, वहीं 13 दिसंबर 2026 को फिर धमाका हुआ। 68 साल में क्या बदला, और क्या नहीं?

19 फ़रवरी 1958। आसनसोल के पास चिनाकुरी कोलियरी (पिट 1 और 2, रानीगंज कोलफ़ील्ड)। ज़मीन के सैकड़ों मीटर नीचे मीथेन गैस का विस्फोट हुआ और आधिकारिक आँकड़ों के मुताबिक़ 176 मज़दूर कभी ऊपर नहीं लौटे। इस डॉक्यूमेंट्री में देखिए रानीगंज में कोयला खनन का इतिहास, खदान के अंदर की ज़िंदगी, मीथेन का ख़तरा, धमाके का दिन, धुएँ में ज़िंदगी की जंग, बचाव की कोशिशें, कोर्ट ऑफ़ इन्क्वायरी और संसद की बहस, और फिर 68 साल बाद 2026 का हादसा। साथ में वे सवाल भी, जिनके जवाब आज भी पूरे नहीं मिले।

अध्याय
0:00 अँधेरा ज़मीन के नीचे
1:13 चिनाकुरी का इतिहास
2:22 खदान के अंदर की ज़िंदगी
3:43 हादसे से पहले
4:33 जब तबाही आई
5:30 ज़िंदगी की जंग
6:26 बचाव अभियान
7:11 इंसानी क़ीमत
8:09 जाँच और उसके बाद
9:24 जो इतिहास को कभी नहीं भूलना चाहिए

ज़रूरी बातें
• 1958 की मौतों के आँकड़े अलग-अलग स्रोतों में 175, 176, 182 और 183 बताए गए हैं; आधिकारिक आँकड़ा 176 है।
• 2026 की घटना की जानकारी 24 दिसंबर 2026 तक की रिपोर्टों पर आधारित है। मृतकों की संख्या रिपोर्टों में 42 से 50 के बीच बताई गई है और जाँच जारी है।
• FIR में नामज़द लोगों की गिरफ़्तारी हुई है; आरोप अभी अदालत में साबित होने बाक़ी हैं।
• इस वीडियो के सभी दृश्य प्रतीकात्मक एनिमेशन हैं। किसी व्यक्ति का चेहरा, आवाज़ या बयान दिखाया या गढ़ा नहीं गया है।
• नैरेशन एक सिंथेटिक (AI) आवाज़ में है। आवाज़: ElevenLabs (elevenlabs.io)

मुख्य स्रोत
लोकसभा बहस, 8 मई 1958 और 2 अप्रैल 1959 (eparlib.nic.in) · कोयला मंत्रालय (coal.gov.in) · Outlook · Governance Now · The Week · The Federal · NewsDrum · Down To Earth · Business Standard · ThePrint · Al Jazeera · Deccan Herald

उन सभी मज़दूरों की याद में, जो ज़मीन के नीचे गए और लौटकर नहीं आए। 🙏

आपके हिसाब से 68 साल बाद भी खदानों में ऐसे हादसे क्यों हो रहे हैं? कमेंट में ज़रूर बताइए।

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

- Upload `dist/veerbal-lodhi-chinakuri.mp4`, then title 1, the description above (section 8) (chapters included), tags, and thumbnail D (test E against it).
- Category: Education, or News & Politics. Language: Hindi. Captions: Hindi. The on-screen Hindi lower thirds cover key statements; YouTube's auto-captions can be checked against `NARRATION_SCRIPT.md`.
- Altered or synthetic content: the visuals are clearly animated, not realistic. Disclose the synthetic narration in the description (already included).
- Recheck the 2026 figures on the day of upload. If the toll or the inquiry status changes, update the description notes; the film itself dates its 2026 figures to 24 December 2026.
