# iphone-pe-vlog-clip-editing
Video projects made with Claude Code: code, scripts and docs. Rendered videos, footage, models and
installed packages are not stored here (see the `.gitignore` files).

| Folder | What it is |
| --- | --- |
| [`the-unknown-era/`](the-unknown-era/) | Remotion project for the animated documentaries (AI World War 3, AI Supremacy, America vs China AI war, "Degree Worthless"), their YouTube Shorts and the vlog edit. Narration is generated locally with Kokoro (`tts/`). See [`the-unknown-era/README.md`](the-unknown-era/README.md). |
| [`vlog-panipat/`](vlog-panipat/) | Scripts for the "Gwalior To Panipat for Thrift Market" vlog: clip proxies, speech transcription, edit list, original music and the audio mix. The iPhone clips themselves are not in the repo; put them in `vlog-panipat/raw/`. |

## Setup

```bash
cd the-unknown-era
npm install
python3 -m venv tts/.venv && tts/.venv/bin/pip install -r tts/requirements.txt
npm run tts:models   # downloads the Kokoro model files into tts/models/
```

Generated audio (narration and score), Shorts source clips and vlog proxies are rebuilt by the
project's `npm run` scripts before rendering.
