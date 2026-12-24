# Shorts cut from "Could AI Start World War 3?"

Three vertical Shorts (1080×1920, 30 fps), cut from the finished documentary. Each one keeps the
film's picture and mastered audio and adds four things: a title above the picture, word-by-word
captions below it, a red progress bar, and the film's end-title card with "Watch the full
documentary".

| # | File | Length | Taken from |
|---|---|---|---|
| 1 | `dist/shorts/short-1-ai-mistake-world-war-3.mp4` | 1:35 | the film's opening hook (0:00–0:13) + chapter 2 "When Machines Help Make War Decisions" |
| 2 | `dist/shorts/short-2-fake-video-world-war-3.mp4` | 1:26 | chapter 3 "The Wrong Signal" (hypothetical scenario) |
| 3 | `dist/shorts/short-3-ai-nuclear-weapons.mp4` | 1:35 | chapter 4 "The Nuclear Question" |

After uploading, set each Short's **Related video** to the full documentary. This puts a tappable
link to it under the Short.

---

## Short 1: Could One AI Mistake Start World War 3?

**Title:** Could One AI Mistake Start World War 3?
**Other options:** The AI Trap That Could Start World War 3 · Why Trusting AI Could Be Dangerous

**Description:**
What if World War 3 began not with a president's order, but with one AI mistake?
Militaries use AI to sort huge amounts of information. The real danger may be "automation bias":
people trusting a machine's recommendation more than their own judgment.
Full documentary on the channel: Could AI Start World War 3?
#AI #WorldWar3 #AutomationBias #ArtificialIntelligence #Shorts

## Short 2: Could One Fake Video Start World War 3?

**Title:** Could One Fake Video Start World War 3?
**Other options:** How a Deepfake Could Start a War · The Fake Video That Could Start WW3

**Description:**
A hypothetical scenario between two fictional countries. A false report, a manipulated video and a
misleading signal arrive in the middle of a crisis, and people react before the truth is confirmed.
A war doesn't need to begin with a machine firing a weapon. It could begin with humans
misunderstanding what a machine is telling them.
All synthetic media shown is labelled SIMULATED. Full documentary on the channel.
#AI #Deepfake #WorldWar3 #Misinformation #Shorts

## Short 3: What Happens When AI Meets Nuclear Weapons?

**Title:** What Happens When AI Meets Nuclear Weapons?
**Other options:** AI and Nuclear Weapons: The Real Danger · Should AI Be Anywhere Near Nuclear Weapons?

**Description:**
The concern is not that AI secretly controls nuclear weapons. It is that AI-assisted intelligence,
cyber operations and decision-support systems could make a nuclear crisis harder to understand.
Source: SIPRI, "Impact of Military Artificial Intelligence on Nuclear Escalation Risk" (June 2025)
https://www.sipri.org/publications/2025/sipri-insights-peace-and-security/impact-military-artificial-intelligence-nuclear-escalation-risk
Full documentary on the channel.
#AI #NuclearWeapons #SIPRI #WorldWar3 #Shorts

---

## Rebuilding the Shorts

```bash
npm run ww3:shorts        # cut clips, clean chapter-tag frames, captions -> public/ww3shorts, src/ww3shorts/shorts.json
npx remotion render WW3Short-1 dist/shorts/short-1-ai-mistake-world-war-3.mp4 --crf=18
npx remotion render WW3Short-2 dist/shorts/short-2-fake-video-world-war-3.mp4 --crf=18
npx remotion render WW3Short-3 dist/shorts/short-3-ai-nuclear-weapons.mp4 --crf=18
```

The cut points are frame numbers on the film's timeline, set in `SHORTS` at the top of
`scripts/build-shorts.py`. The layout is in `src/ww3shorts/Short.tsx`. The first seconds of each
chapter piece are re-rendered with `--props='{"hideChapterTags":true}'`, so the film's "CHAPTER 0X"
tag does not appear under the Short's own title. Run
`python3 scripts/build-shorts.py --captions-only` to rebuild only the captions.
