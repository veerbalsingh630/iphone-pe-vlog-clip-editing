import subprocess, json, os, sys
from PIL import Image, ImageDraw
RAW='raw'; OUT='sheets'
TM="zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,"
N=8
for f in sorted(os.listdir(RAW)):
    p=f'{RAW}/{f}'
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]).decode())
    hdr=f.endswith('.mov')
    tiles=[]
    for i in range(N):
        t=dur*(i+0.5)/N
        o=f'work/_t{i}.jpg'
        vf=(TM if hdr else '')+'scale=-2:240'
        subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.2f}','-i',p,'-frames:v','1','-vf',vf,o],check=True)
        tiles.append((t,Image.open(o).convert('RGB')))
    w=sum(im.width for _,im in tiles); h=240
    sheet=Image.new('RGB',(w,h+20),'black'); d=ImageDraw.Draw(sheet); x=0
    for t,im in tiles:
        sheet.paste(im,(x,20)); d.text((x+3,4),f'{t:.0f}s',fill='yellow'); x+=im.width
    d.text((w-200,4),f'{f} {dur:.0f}s',fill='cyan')
    sheet.save(f'{OUT}/{f.split(".")[0]}.jpg',quality=80)
    print(f, round(dur,1), sheet.size)
