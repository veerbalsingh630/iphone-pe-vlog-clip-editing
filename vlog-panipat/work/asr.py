import sys, os, json, glob, time
import numpy as np, soundfile as sf, sherpa_onnx
M='models/sherpa-onnx-whisper-turbo'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f'{M}/turbo-encoder.int8.onnx',decoder=f'{M}/turbo-decoder.int8.onnx',tokens=f'{M}/turbo-tokens.txt',language='hi',task='transcribe',num_threads=4)
cfg=sherpa_onnx.VadModelConfig(); cfg.silero_vad.model='models/silero_vad.onnx'; cfg.silero_vad.min_silence_duration=0.35; cfg.silero_vad.min_speech_duration=0.25; cfg.silero_vad.max_speech_duration=20; cfg.silero_vad.threshold=0.45; cfg.sample_rate=16000
out={}
for w in sorted(glob.glob('work/wav16/*.wav')):
    name=os.path.basename(w)[:-4]
    a,sr=sf.read(w,dtype='float32')
    vad=sherpa_onnx.VoiceActivityDetector(cfg,buffer_size_in_seconds=200)
    segs=[]
    win=cfg.silero_vad.window_size
    i=0
    while i+win<=len(a):
        vad.accept_waveform(a[i:i+win]); i+=win
        while not vad.empty():
            segs.append((vad.front.start, np.array(vad.front.samples))); vad.pop()
    vad.flush()
    while not vad.empty():
        segs.append((vad.front.start, np.array(vad.front.samples))); vad.pop()
    res=[]
    t0=time.time()
    for st,s in segs:
        stt=rec.create_stream(); stt.set_option('max_tokens_per_second','40'); stt.set_option('max_context_tokens','440'); stt.accept_waveform(16000,s); rec.decode_stream(stt)
        txt=stt.result.text.strip()
        res.append({'s':round(st/16000,2),'e':round((st+len(s))/16000,2),'t':txt})
    out[name]=res
    print(f'== {name} ({len(a)/16000:.0f}s, {len(segs)} segs, {time.time()-t0:.0f}s)',flush=True)
    for r in res: print(f"  {r['s']:6.2f}-{r['e']:6.2f} {r['t']}",flush=True)
json.dump(out,open('work/transcript.json','w'),ensure_ascii=False,indent=1)
