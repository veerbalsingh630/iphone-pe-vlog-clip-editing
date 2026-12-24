"""Narration for "America vs China: The Secret War for AI Supremacy" → src/aiwar/data/script.json.

Each sentence: (id, text) or (id, text, caption). The spoken form ("tts") is derived automatically:
acronyms are spelled out and years/numbers written as words so Kokoro reads them naturally.
Chapter start times are not fixed here: tts/generate_aiwar_vo.py lays the chapters end to end.
Fact notes for every claim: docs/aiwar/SOURCES.md.
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src", "aiwar", "data", "script.json")

CHAPTERS = [
    ("intro", "The War Nobody Can See", [
        [("i1", "There is a war going on right now."),
         ("i2", "No armies are marching. No missiles are flying.")],
        [("i3", "This war is fought over something smaller than a fingernail."),
         ("i4", "A chip, etched with billions of tiny switches, made in only a handful of factories on Earth.")],
        [("i5", "Whoever can design these chips, build them and power them can train the most capable artificial intelligence."),
         ("i6", "And Washington and Beijing have both said they intend to lead the world in AI.")],
        [("i7", "On one side, the United States, home of the companies that design the most advanced AI chips."),
         ("i8", "On the other, China, the world's biggest manufacturing power, racing to build its own."),
         ("i9", "And in between, an island that makes most of the world's most advanced chips.")],
        [("i10", "This is not a secret plot."),
         ("i11", "It is a competition fought mostly out of sight: in factories, in export rules, and in data centers that never switch off.")],
        [("i12", "This is America versus China. The secret war for AI supremacy.")],
    ]),
    ("ch1", "Why AI Chips Matter", [
        [("c1", "To understand this war, start with what artificial intelligence actually needs."),
         ("c2", "A modern AI model learns by studying huge amounts of text, images and code, adjusting billions of numbers again and again."),
         ("c3", "That takes an almost unimaginable amount of math.")],
        [("c4", "A typical computer processor has a handful of powerful cores that work through tasks a few at a time."),
         ("c5", "A graphics processor, or GPU, has thousands of smaller cores working in parallel.", "GPU · GRAPHICS PROCESSING UNIT"),
         ("c6", "Built to draw video games, GPUs turned out to be perfect for AI.")],
        [("c7", "Link tens of thousands of them together and you get an AI data center: a warehouse of machines that can draw as much electricity as a small city.")],
        [("c8", "Chips are the engines. Electricity is the fuel. Data is the raw material."),
         ("c9", "Control the engines, and you can slow down a rival.")],
        [("c10", "That simple idea sits at the heart of the rivalry between the world's two largest economies."),
         ("c11", "And one company makes most of those engines.")],
    ]),
    ("ch2", "Jensen Huang and the Nvidia Empire", [
        [("n1", "Jensen Huang was born in Taiwan in 1963 and moved to the United States as a child.", "JENSEN HUANG"),
         ("n2", "In 1993, he co-founded Nvidia, a small company making graphics chips for video games.", "NVIDIA · FOUNDED 1993")],
        [("n3", "In 2006, Nvidia released CUDA, software that let scientists program its chips for any kind of heavy math.", "CUDA · 2006"),
         ("n4", "Few people noticed at the time.")],
        [("n5", "Then, in 2012, a neural network called AlexNet, trained on just two Nvidia graphics cards, crushed a famous image recognition contest.", "ALEXNET · 2012"),
         ("n6", "The modern AI boom had found its engine.")],
        [("n7", "When ChatGPT arrived in late 2022, demand for Nvidia's data center chips exploded.", "CHATGPT · NOV 2022"),
         ("n8", "In October 2025, Nvidia became the first company ever valued at five trillion dollars.", "$5 TRILLION · OCT 2025")],
        [("n9", "But Nvidia designs its chips. It does not manufacture them."),
         ("n10", "Its most advanced processors are produced by TSMC, in Taiwan."),
         ("n11", "And for years, one of its biggest markets was China.")],
        [("n12", "That left Nvidia caught in the middle.")],
    ]),
    ("ch3", "China's Technological Ambition", [
        [("h1", "China has been preparing for this moment for years."),
         ("h2", "In 2015, Beijing launched Made in China 2025, a plan to lead in high-tech manufacturing.", "MADE IN CHINA 2025"),
         ("h3", "In 2017, it set a goal to become the world's leading center of AI innovation by 2030.", "AI DEVELOPMENT PLAN · 2017")],
        [("h4", "It has vast amounts of data, millions of engineers, and tech giants such as Alibaba, Tencent, Baidu and ByteDance.")],
        [("h5", "Then came the company that shocked Silicon Valley."),
         ("h6", "In January 2025, a little-known Chinese lab called DeepSeek released R1, a reasoning model that rivalled top American systems on several tests.", "DEEPSEEK R1 · JAN 2025"),
         ("h7", "DeepSeek said it had trained an earlier model for a fraction of the usual cost, a claim some experts questioned.", "COMPANY'S CLAIM"),
         ("h8", "On January 27, Nvidia lost nearly six hundred billion dollars in market value in a single day.", "NVIDIA · JAN 27, 2025")],
        [("h9", "Meanwhile, Huawei was building China's answer to Nvidia."),
         ("h10", "Placed on a US trade blacklist in 2019, Huawei surprised Washington in 2023 with a smartphone powered by an advanced chip made in China.", "HUAWEI · 2023"),
         ("h11", "Today its Ascend AI chips, made by China's largest chipmaker, SMIC, power a growing number of Chinese data centers.")],
        [("h12", "In December 2026, DeepSeek said its latest model was trained on both Nvidia and Huawei chips.", "DEEPSEEK · DEC 2026"),
         ("h13", "But Huawei's chips still trail Nvidia's best, and China cannot yet make the most advanced chips at scale."),
         ("h14", "To see why, follow a chip from design to factory.")],
    ]),
    ("ch4", "The Chip War", [
        [("w1", "Making an advanced chip may be the hardest manufacturing job on Earth."),
         ("w2", "The designs come mostly from American companies like Nvidia, AMD and Apple, using design software that is largely American."),
         ("w3", "The machines that print the finest circuits come from one Dutch company, ASML, and each costs well over a hundred million dollars.", "EUV LITHOGRAPHY · ASML")],
        [("w4", "And the most advanced factories are run by TSMC in Taiwan, which makes the vast majority of the world's most cutting-edge chips.", "TSMC · TAIWAN"),
         ("w5", "Taiwan sits roughly a hundred miles off China's coast."),
         ("w6", "Beijing claims the self-governed island as its own."),
         ("w7", "That is why many analysts see Taiwan as one of the most important, and most fragile, points in the global economy.")],
        [("w8", "In October 2022, the United States began restricting sales of advanced AI chips and chipmaking tools to China.", "U.S. EXPORT CONTROLS · OCT 2022"),
         ("w9", "Washington said the aim was to keep the most powerful computing away from China's military."),
         ("w10", "The Netherlands and Japan later added limits of their own.")],
        [("w11", "China answered with money, pouring tens of billions of dollars into its own chip industry."),
         ("w12", "And with leverage of its own: rare earth minerals, which China dominates and modern electronics depend on.")],
        [("w13", "TSMC is now building factories in Arizona, and in December 2026 it announced another hundred billion dollars of investment there.", "TSMC ARIZONA · DEC 2026"),
         ("w14", "Yet the most advanced chips are still made overwhelmingly in Taiwan.")],
    ]),
    ("ch5", "Donald Trump and the Political Battle", [
        [("p1", "Donald Trump made the rivalry with China a central theme of his politics."),
         ("p2", "In his first term, his administration put tariffs on hundreds of billions of dollars of Chinese goods and added Huawei to a trade blacklist.", "FIRST TERM · 2018–2019")],
        [("p3", "When he returned to the White House in January 2025, his message on AI was simple: build faster at home."),
         ("p4", "He announced Stargate, a private AI infrastructure venture of up to five hundred billion dollars.", "STARGATE · JAN 2025"),
         ("p5", "His AI Action Plan called for more data centers, fewer regulations, and American AI exported to allies.", "AI ACTION PLAN · JULY 2025")],
        [("p6", "Then came the trade war."),
         ("p7", "In April 2025, tariffs between the two countries soared above one hundred percent, before both sides stepped back.", "TARIFFS · APRIL 2025"),
         ("p8", "In October, China expanded its controls on rare earth exports."),
         ("p9", "Weeks later, Trump and China's leader, Xi Jinping, met in South Korea and agreed to a one-year truce.", "BUSAN, SOUTH KOREA · OCT 2025"),
         ("p10", "In May 2026, Trump visited Beijing.", "BEIJING · MAY 2026")],
        [("p11", "On chips, Trump took a different path from his predecessor."),
         ("p12", "He scrapped a Biden-era rule that would have limited AI chip exports around the world."),
         ("p13", "And he began allowing some chip sales to China, as long as the US government received a share of the money."),
         ("p14", "That approach led to the most controversial chip decision of all.")],
    ]),
    ("ch6", "The Nvidia H200 Controversy", [
        [("x1", "The H200 is one of Nvidia's most powerful chips from its previous generation, called Hopper."),
         ("x2", "In December 2025, Trump announced that Nvidia could sell it to approved customers in China, with twenty-five percent going to the US government.", "ANNOUNCED · DEC 2025"),
         ("x3", "In January 2026, it became official: export licenses reviewed case by case, and a twenty-five percent tariff on the chips.", "IN FORCE · JAN 2026")],
        [("x4", "Supporters said it would keep Chinese companies using American technology and bring money back to America."),
         ("x5", "Critics in both parties warned it could hand China the computing power it was struggling to build.")],
        [("x6", "By May 2026, Washington had approved more than eight hundred thousand H200s and similar chips for Chinese buyers, according to a congressional committee.", "APPROVED: 879,000+ CHIPS"),
         ("x7", "But far fewer were delivered."),
         ("x8", "Beijing, pushing its companies toward domestic chips, held back on approving imports."),
         ("x9", "In November 2026, Nvidia said it had stopped shipping H200s to China.", "NVIDIA · NOV 2026")],
        [("x10", "In December, federal prosecutors charged three men with allegedly diverting more than two and a half billion dollars of servers with Nvidia chips to China.", "ALLEGED · DEC 2026"),
         ("x11", "Nvidia itself was not charged.")],
        [("x12", "Days later, Congress passed a package of bills to tighten AI chip exports.", "PASSED BY CONGRESS · DEC 21, 2026"),
         ("x13", "It is not law yet. As this film was made, it was waiting for the president's decision.", "NOT YET LAW")],
        [("x14", "One chip. Two capitals. And still no final answer.")],
    ]),
    ("ch7", "Elon Musk and the Next AI Revolution", [
        [("m1", "While governments argue over chips, Elon Musk is buying them by the hundreds of thousands."),
         ("m2", "In 2023, he launched xAI and its chatbot, Grok.", "xAI · 2023"),
         ("m3", "In Memphis, Tennessee, xAI built Colossus, one of the largest AI supercomputers in the world, filled with Nvidia chips.", "COLOSSUS · MEMPHIS"),
         ("m4", "Its successor, Colossus 2, is designed to run at the scale of a gigawatt.")],
        [("m5", "In February 2026, SpaceX acquired xAI, bringing rockets, satellites and AI under one roof.", "SPACEX + xAI · FEB 2026"),
         ("m6", "At Tesla, Musk is betting on AI in the physical world: cars that drive themselves, and humanoid robots called Optimus."),
         ("m7", "Tesla launched a small robotaxi service in Austin in 2025 and has been expanding it since.", "ROBOTAXI · AUSTIN · 2025")],
        [("m8", "Musk's companies also show how tangled this rivalry is."),
         ("m9", "One of Tesla's most productive factories is in Shanghai, and China is one of its biggest markets.", "TESLA · SHANGHAI"),
         ("m10", "Competition is real, but American and Chinese companies still depend on each other.")],
        [("m11", "And every one of these machines needs one thing above all.")],
    ]),
    ("ch8", "The Hidden Battle for Energy and Data", [
        [("e1", "Electricity."),
         ("e2", "In 2025, data centers used about one and a half percent of the world's electricity, roughly as much as Germany.", "DATA CENTERS · 2025 · IEA"),
         ("e3", "The International Energy Agency expects that to nearly double by 2030.", "IEA BASE CASE"),
         ("e4", "Every chip turns power into heat, so giant halls need cooling systems running day and night, many of them using water.")],
        [("e5", "Here, many analysts say, China has an edge."),
         ("e6", "In 2025, it added roughly ten times as much new power capacity as the United States.", "NEW POWER CAPACITY · 2025"),
         ("e7", "America has the best chips but is short on power. China has the power but is short on the best chips.")],
        [("e8", "For American families, the boom is not abstract."),
         ("e9", "In the largest US power grid, an independent monitor linked billions of dollars in added power costs to data center demand.", "PJM GRID · MARKET MONITOR"),
         ("e10", "Supporters point to construction jobs and tax revenue. Critics note that once built, the giant halls employ relatively few people.")],
        [("e11", "The race for AI is also a race for power plants.")],
    ]),
    ("final", "Who Will Control the Future?", [
        [("f1", "So who is winning?"),
         ("f2", "The honest answer: no one, yet.")],
        [("f3", "America leads in the most advanced chips, the biggest AI companies, and the money flowing into them."),
         ("f4", "China is strong in manufacturing, in electricity, and in open AI models that anyone can download."),
         ("f5", "And Taiwan makes the chips that both sides depend on.")],
        [("f6", "Export controls may slow China down. They may also push it to build everything itself."),
         ("f7", "Selling chips may keep China using American technology, or help it catch up faster.")],
        [("f8", "The decisions being made right now, in Washington, in Beijing, in Taipei, and inside a few companies, will shape the decades ahead.")],
        [("f9", "Artificial intelligence may become the most powerful tool humanity has ever built."),
         ("f10", "The real question is not only who builds it first."),
         ("f11", "It is who decides how it is used.")],
    ]),
]

YEARS = {"1963": "nineteen sixty-three", "1993": "nineteen ninety-three", "2006": "two thousand six", "2012": "twenty twelve",
         "2015": "twenty fifteen", "2017": "twenty seventeen", "2019": "twenty nineteen", "2022": "twenty twenty-two",
         "2023": "twenty twenty-three", "2025": "twenty twenty-five", "2026": "twenty twenty-six", "2030": "twenty thirty"}
WORDS = [
    (r"\bxAI\b", "X A.I."), (r"\bAI\b", "A.I."), (r"\bGPUs\b", "G.P.U.s"), (r"\bGPU\b", "G.P.U."), (r"\bTSMC\b", "T.S.M.C."),
    (r"\bASML\b", "A.S.M.L."), (r"\bSMIC\b", "S.M.I.C."), (r"\bAMD\b", "A.M.D."), (r"\bUS\b", "U.S."), (r"\bCUDA\b", "Cooda"),
    (r"\bAlexNet\b", "Alex Net"), (r"\bChatGPT\b", "Chat G.P.T."), (r"\bDeepSeek\b", "Deep Seek"), (r"\bR1\b", "R one"),
    (r"\bH200s\b", "H two hundreds"), (r"\bH200\b", "H two hundred"), (r"\bByteDance\b", "Byte Dance"),
    (r"\bJanuary 27\b", "January twenty-seventh"), (r"\bBiden-era\b", "Biden era"),
    (r"\bHuawei's\b", "Wah way's"), (r"\bHuawei\b", "Wah way"), (r"\bXi\b", "Shee"), (r"\bBaidu\b", "Bye doo"),
]


def spoken(text: str) -> str:
    s = text
    for k, v in WORDS:
        s = re.sub(k, v, s)
    s = re.sub(r"\b(In|in|By|by) (January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})\b",
               lambda m: f"{m.group(1)} {m.group(2)}, {YEARS[m.group(3)]}", s)
    s = re.sub(r"\b(1963|1993|2006|2012|2015|2017|2019|2022|2023|2025|2026|2030)\b", lambda m: YEARS[m.group(1)], s)
    return s


def main() -> None:
    chapters = []
    for cid, title, paras in CHAPTERS:
        ps = []
        for para in paras:
            row = []
            for item in para:
                sid, text = item[0], item[1]
                e = {"id": sid, "text": text}
                tts = spoken(text)
                if tts != text:
                    e["tts"] = tts
                if len(item) > 2:
                    e["caption"] = item[2]
                row.append(e)
            ps.append(row)
        chapters.append({"id": cid, "title": title, "file": f"{cid}.wav", "paragraphs": ps})
    words = sum(len(s["text"].split()) for c in chapters for p in c["paragraphs"] for s in p)
    data = {"title": "America vs China: The Secret War for AI Supremacy", "channel": "The Unknown Era",
            "notes": "Fact-checked as of December 22, 2026 (docs/aiwar/SOURCES.md). 'tts' is the spoken form; 'caption' a short on-screen label.",
            "words": words, "chapters": chapters}
    json.dump(data, open(OUT, "w"), indent=1)
    for c in chapters:
        print(f"{c['id']:6s} {sum(len(s['text'].split()) for p in c['paragraphs'] for s in p):4d} words  {c['title']}")
    print("total", words, "words ->", OUT)


if __name__ == "__main__":
    main()
