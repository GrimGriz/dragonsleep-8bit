rm -rf seq; mkdir seq; python3 - <<'PY'
import json,os
i=0
for s,a,n in json.load(open('edit.json')):
    for k in range(n):
        src='black.jpg' if s=='black' else 'frames/%s/%05d.jpg'%(s,a+k)
        assert os.path.exists(src),src
        os.symlink(os.path.abspath(src),'seq/%05d.jpg'%i); i+=1
print(i)
PY
ffmpeg -v error -y -framerate 30 -i seq/%05d.jpg -f s16le -ar 48000 -ac 2 -i track.raw -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest dragonsleep-general-trailer.mp4
