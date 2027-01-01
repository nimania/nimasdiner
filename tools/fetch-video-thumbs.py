#!/usr/bin/env python3
"""Thumbnails of the owner's videos used on pages -> assets/my-videos/<id>.webp, so they show without reaching YouTube."""
import io,json,pathlib,re,subprocess,urllib.request
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parent.parent
OUT=ROOT/"assets/my-videos";OUT.mkdir(parents=True,exist_ok=True)
own={v["id"] for v in json.loads((ROOT/"content/my-videos.json").read_text("utf-8"))["videos"]}
used={i for l in json.loads((ROOT/"content/video-topics.json").read_text("utf-8")).values() for i in l}
for f in (ROOT/"content/protest-places").glob("*.json"):used|=set(re.findall(r'"yt": ?"([\w-]{11})"',f.read_text("utf-8")))
used|=set(json.loads(subprocess.run(["node","-e","import('./tools/my-videos.mjs').then(m=>console.log(JSON.stringify(m.shelfIds())))"],cwd=ROOT,capture_output=True,text=True,check=True).stdout))
shorts={v["id"] for v in json.loads((ROOT/"content/my-videos.json").read_text("utf-8"))["videos"] if v["kind"]=="short"}
for v in sorted(used&own):
    path=OUT/(v+".webp")
    if path.exists():continue
    if v in shorts:
        # Shorts keep their upright frame.
        try:
            im=Image.open(io.BytesIO(urllib.request.urlopen(f"https://i.ytimg.com/vi/{v}/oardefault.jpg",timeout=30).read())).convert("RGB")
            im.resize((360,round(360*im.height/im.width)),Image.LANCZOS).save(path,"WEBP",quality=78,method=6);print(v,"oar");continue
        except Exception:pass
    for name in ("maxresdefault","hq720","sddefault","hqdefault"):
        try:im=Image.open(io.BytesIO(urllib.request.urlopen(f"https://i.ytimg.com/vi/{v}/{name}.jpg",timeout=30).read())).convert("RGB")
        except Exception:continue
        w,h=im.size
        if w<400:continue
        nh=round(w*9/16);im.crop((0,(h-nh)//2,w,(h-nh)//2+nh)).resize((640,360),Image.LANCZOS).save(path,"WEBP",quality=78,method=6);print(v,name);break
    else:print("missing",v)
