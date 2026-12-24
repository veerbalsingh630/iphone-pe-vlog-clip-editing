"""Narration for "What If Your College Degree Becomes WORTHLESS Tomorrow? | Elon Musk" → src/degree/data/script.json.

Each sentence: (id, text) or (id, text, caption) or (id, text, caption, opts). opts: {"speed": 0.9, "pause": 0.6}.
`speed` paces suspense (slower) and punchlines (quicker); `pause` adds air before a sentence (a held beat for a joke
or a reveal). Each chapter has a target start (the brief's timestamps); tts/generate_degree_vo.py lays chapters on those
targets and pins the film to exactly 10:43. Every Musk quote is a verified public statement: docs/degree/SOURCES.md.
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src", "degree", "data", "script.json")

SLOW = {"speed": 0.9}
BEAT = {"pause": 0.55}

CHAPTERS = [
    ("intro", "The Shocking Question", 0.0, [
        [("i1", "What if the degree you spent years earning becomes less valuable than you ever imagined?", None, {"speed": 0.92})],
        [("i2", "Picture it."),
         ("i3", "Four years of college. Thousands of dollars in tuition. And one very long night before every single exam.")],
        [("i4", "Then, the big day. You throw your cap in the air."),
         ("i5", "Your parents frame the certificate. Your grandmother tells the neighbors."),
         ("i6", "Twice.", None, {"pause": 0.35, "speed": 1.05})],
        [("i7", "Your future is secure.", None, {"speed": 0.95}),
         ("i8", "And then you meet a machine that can write code, analyze data and design products in seconds.", None, {"pause": 0.5}),
         ("i9", "It never sleeps. It never asks for a raise. And it never went to college.")],
        [("i10", "Elon Musk has repeatedly warned that artificial intelligence could transform almost every part of human life.", "ELON MUSK"),
         ("i11", "Which raises a disturbing question.", None, {"speed": 0.95}),
         ("i12", "Are we preparing students for a future that is already disappearing?", None, SLOW)],
    ]),
    ("ch1", "The World Is Changing Faster", 55.0, [
        [("c1", "To understand the danger, look at how fast the world is moving."),
         ("c2", "Not long ago, computers filled entire rooms, and only a few experts knew how to use them."),
         ("c3", "Then they moved onto our desks. Then into our pockets.")],
        [("c4", "Now artificial intelligence can write essays, create images, write software and explain almost anything in seconds."),
         ("c5", "Tech companies are pouring hundreds of billions of dollars into chips and data centers to make it even smarter.", "AI DATA CENTERS · 2025–2026"),
         ("c6", "Robots are learning to sort, lift and assemble. Cars are learning to drive themselves.")],
        [("c7", "But the biggest change is not that machines are getting smarter."),
         ("c8", "It's that knowledge is getting cheaper.", None, {"pause": 0.3, "speed": 0.93})],
        [("c9", "For centuries, a university was where you went to find information. Libraries. Professors. Very expensive textbooks."),
         ("c10", "Today, that information lives in your pocket. And it even talks back.")],
        [("c11", "So when knowledge is almost free, what exactly are we paying for?", None, SLOW)],
    ]),
    ("ch2", "The Problem With Traditional Education", 125.0, [
        [("e1", "For generations, the education system has followed one simple formula."),
         ("e2", "Go to school. Memorize the information. Pass the exam.", None, {"speed": 1.05}),
         ("e3", "Get into university. Earn a degree. Get a job.", None, {"speed": 1.05}),
         ("e4", "Repeat until retirement.", None, {"pause": 0.35, "speed": 1.02})],
        [("e5", "To be fair, that formula built the modern world and gave millions of people a better life."),
         ("e6", "But it was designed for a slower world."),
         ("e7", "In many classrooms, the setup has barely changed in a century. Rows of desks, a teacher at the board, and a bell that tells you when to think.")],
        [("e8", "Students spend years memorizing facts that a phone can now answer before they finish asking."),
         ("e9", "And memorizing information is not the same as knowing what to do with it.")],
        [("e10", "Meanwhile, the bill keeps growing. In the United States, student debt has climbed to almost one point nine trillion dollars.", "U.S. STUDENT DEBT · $1.88 TRILLION · FED, SEPT 2026"),
         ("e11", "In a world powered by AI, simply knowing facts may not be enough."),
         ("e12", "The advantage could go to people who ask better questions, solve unfamiliar problems, and adapt fast.")],
        [("e13", "And one of the most famous men in technology has been saying something like this for years.")],
    ]),
    ("ch3", "What Elon Musk Has Been Saying", 200.0, [
        [("m1", "Elon Musk leads Tesla and SpaceX, companies that build cars, rockets, robots and AI.", "ELON MUSK"),
         ("m2", "And on education, he has never been shy.")],
        [("m3", "In March 2020, at a conference in Washington, he said: you don't need college to learn stuff. Everything is available, basically for free.", "MUSK · SATELLITE 2020 CONFERENCE · MARCH 2020"),
         ("m4", "Then he went further. Colleges, he said, are basically for fun and to prove you can do your chores, but they're not for learning."),
         ("m5", "Your mother has been saying the chores part for years.", None, {"pause": 0.5, "speed": 1.04})],
        [("m6", "In 2020, hiring for Tesla's AI team, he posted: educational background is irrelevant, but all must pass hardcore coding test.", "MUSK ON TWITTER · FEB 2020"),
         ("m7", "In other words: don't show me the paper. Show me what you can do.")],
        [("m8", "And here's the twist.", None, {"pause": 0.3, "speed": 0.92}),
         ("m9", "The man questioning degrees has two of them, in physics and economics, from the University of Pennsylvania.", "UNIVERSITY OF PENNSYLVANIA · PHYSICS + ECONOMICS"),
         ("m10", "He was also accepted into a PhD program at Stanford. He left after two days.", "STANFORD · 1995"),
         ("m11", "Two days. Most of us take longer than that to return a library book.", None, {"pause": 0.4, "speed": 1.04})],
        [("m12", "So Musk is not saying that learning is worthless. He is questioning whether a classroom is the only place it can happen.")],
    ]),
    ("ch4", "Will AI Replace Your Degree?", 275.0, [
        [("r1", "Now imagine a company with a difficult job to fill."),
         ("r2", "Ten years ago, it might have needed a whole team of graduates. Weeks of meetings. Gallons of coffee."),
         ("r3", "Today, AI can already help write the code, draft the report, crunch the numbers and sketch the design.")],
        [("r4", "Does that mean every professional will disappear?"),
         ("r5", "No. Doctors, engineers and pilots still need real qualifications, and thank goodness for that.", None, {"pause": 0.25}),
         ("r6", "But the skills employers want are shifting fast.")],
        [("r7", "The World Economic Forum expects about one hundred seventy million jobs to be created by 2030, and ninety-two million to be displaced.", "WEF FUTURE OF JOBS 2025 · +170M / −92M BY 2030"),
         ("r8", "And employers expect nearly forty percent of workers' core skills to change in the same period.", "39% OF CORE SKILLS EXPECTED TO CHANGE"),
         ("r9", "In America, more than half the states have dropped degree requirements for many government jobs.", "SKILLS-FIRST HIRING · NGA, 2025")],
        [("r10", "So picture the job interview of the future.", None, {"speed": 0.94}),
         ("r11", "The interviewer doesn't ask where you studied."),
         ("r12", "She asks: what can you actually do?", None, {"pause": 0.2, "speed": 0.94}),
         ("r13", "Can you solve a real problem? Can you build something people want?")],
        [("r14", "Musk goes even further. In 2023 he said there will come a point where no job is needed.", "MUSK · LONDON · NOV 2023"),
         ("r15", "In 2024 he said: probably none of us will have a job.", "MUSK · VIVATECH · MAY 2024"),
         ("r16", "Those are predictions, not facts. But if he is even partly right, every degree is about to be tested like never before.", "PREDICTION, NOT FACT")],
    ]),
    ("ch5", "The Future of Universities", 365.0, [
        [("u1", "So, are universities doomed?"),
         ("u2", "Not so fast.", None, {"pause": 0.2, "speed": 1.04}),
         ("u3", "A university is more than lectures and textbooks. It's labs, research, mentors and friends. The people who will one day hire you, and the people you will hire.")],
        [("u4", "But the way students learn could change dramatically."),
         ("u5", "Imagine every student with a personal AI tutor."),
         ("u6", "A tutor that knows your weak spots, explains things five different ways, and never sighs and says, we covered this last week."),
         ("u7", "It's even awake at three in the morning, when you finally decide to start studying.", None, {"pause": 0.3})],
        [("u8", "Imagine learning engineering inside a realistic simulation, or practicing surgery in a virtual operating room."),
         ("u9", "Musk has argued that learning should be as engaging as a video game."),
         ("u10", "In 2014 he even helped start a tiny school called Ad Astra, built on one idea: teach to the problem, not the tools.", "AD ASTRA SCHOOL · 2014"),
         ("u11", "His example: don't lecture about screwdrivers and wrenches. Give students an engine, and let them take it apart.")],
        [("u12", "The university of the future may look very different from the one your parents remember.")],
    ]),
    ("ch6", "The Skills That Could Matter Most", 440.0, [
        [("k1", "So if the old formula is breaking, what should you actually learn?"),
         ("k2", "Here are five skills that could matter more than ever."),
         ("k2b", "And the funny thing? Not one of them comes with a certificate.", None, {"pause": 0.2})],
        [("k3", "Number one. Critical thinking.", "01 · CRITICAL THINKING", {"speed": 0.95}),
         ("k4", "Information is everywhere, and so is misinformation. Knowing what to trust is a superpower."),
         ("k5", "Because AI can be wrong. Very confidently wrong.", None, {"pause": 0.15})],
        [("k6", "Number two. Creativity.", "02 · CREATIVITY", {"speed": 0.95}),
         ("k7", "AI can produce a thousand ideas in a minute. Someone still has to decide which one deserves to exist.")],
        [("k8", "Number three. Communication.", "03 · COMMUNICATION", {"speed": 0.95}),
         ("k9", "A brilliant idea is worth very little if nobody understands it. Not your team, not your customers, not your future boss."),
         ("k9b", "Clear explaining is how ideas turn into products, and products turn into careers.")],
        [("k10", "Number four. Adaptability.", "04 · ADAPTABILITY", {"speed": 0.95}),
         ("k11", "The tools you learn this year may be outdated in three. The ability to learn again might be the most valuable degree of all.")],
        [("k12", "And number five. Real experience.", "05 · REAL EXPERIENCE", {"speed": 0.95}),
         ("k13", "Build something. Break it. Fix it. Fail, and try again.", None, {"speed": 1.04}),
         ("k14", "No textbook can teach you what your first failure will."),
         ("k15", "And yes, your first failure will be embarrassing. That's how you know it's working.", None, {"pause": 0.3, "speed": 1.03})],
    ]),
    ("ch7", "The Big Question", 525.0, [
        [("q1", "Maybe the real question is not whether education will become useless."),
         ("q2", "It's whether education can change as fast as the world around it."),
         ("q2b", "Because the world is not waiting for anyone's graduation day.")],
        [("q3", "History is full of experts whose world quietly disappeared."),
         ("q4", "Switchboard operators. Typists. Map makers who never imagined a phone that knows every street."),
         ("q4b", "They were not lazy. The world simply moved, and the people who moved with it found new work.")],
        [("q5", "For centuries, we measured success with certificates, grades and titles."),
         ("q6", "But the future may ask for something much harder to frame on a wall.", None, {"pause": 0.2}),
         ("q7", "Knowledge, yes. But also creativity, practical skill, and the courage to reinvent yourself, again and again.")],
        [("q8", "The danger is not only artificial intelligence."),
         ("q9", "The danger is believing that what made you successful yesterday will automatically make you successful tomorrow.", None, SLOW)],
    ]),
    ("ch8", "The Final Message", 590.0, [
        [("f1", "So, will your college degree become worthless tomorrow?", None, {"speed": 0.94}),
         ("f2", "Probably not.", None, {"pause": 0.45})],
        [("f3", "But its value may depend more and more on what you can actually do with the knowledge behind it."),
         ("f4", "Learning is not pointless. Learning without adapting might be.")],
        [("f5", "The future belongs to people who stay curious, build useful skills, and work with technology instead of running from it."),
         ("f6", "Because the real competition may not be humans versus machines."),
         ("f7", "It may be people who adapt, versus people who refuse to change.", None, SLOW)],
        [("f8", "Now, tell me something."),
         ("f9", "If AI could teach you almost anything, would you still spend four years in college?", None, {"speed": 0.95}),
         ("f10", "Let me know in the comments.")],
    ]),
]

WORDS = [
    (r"\bAI\b", "A.I."), (r"\bPhD\b", "P.H.D."), (r"\bU\.S\.", "U.S."), (r"\bxAI\b", "X A.I."),
    (r"\bAd Astra\b", "Add Astra"), (r"\bVivaTech\b", "Viva Tech"),
]
YEARS = {"1995": "nineteen ninety-five", "2014": "twenty fourteen", "2020": "twenty twenty", "2023": "twenty twenty-three",
         "2024": "twenty twenty-four", "2030": "twenty thirty"}


def spoken(text: str) -> str:
    s = text
    for k, v in WORDS:
        s = re.sub(k, v, s)
    s = re.sub(r"\b(1995|2014|2020|2023|2024|2030)\b", lambda m: YEARS[m.group(1)], s)
    return s


def main() -> None:
    chapters = []
    for cid, title, target, paras in CHAPTERS:
        ps = []
        for para in paras:
            row = []
            for item in para:
                sid, text = item[0], item[1]
                e = {"id": sid, "text": text}
                tts = spoken(text)
                if tts != text:
                    e["tts"] = tts
                if len(item) > 2 and item[2]:
                    e["caption"] = item[2]
                if len(item) > 3 and item[3]:
                    e.update(item[3])
                row.append(e)
            ps.append(row)
        chapters.append({"id": cid, "title": title, "target": target, "file": f"{cid}.wav", "paragraphs": ps})
    words = sum(len(s["text"].split()) for c in chapters for p in c["paragraphs"] for s in p)
    data = {"title": "What If Your College Degree Becomes WORTHLESS Tomorrow? | Elon Musk", "channel": "The Unknown Era",
            "notes": "Fact-checked as of December 22, 2026 (docs/degree/SOURCES.md). 'tts' is the spoken form; 'caption' a short on-screen label.",
            "words": words, "chapters": chapters}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(data, open(OUT, "w"), indent=1)
    for c in chapters:
        print(f"{c['id']:6s} {sum(len(s['text'].split()) for p in c['paragraphs'] for s in p):4d} words  {c['title']}")
    print("total", words, "words ->", OUT)


if __name__ == "__main__":
    main()
