#!/usr/bin/env python3
"""Full index of the owner's YouTube channel -> content/my-videos.json (public titles, dates and lengths only).
Runs in GitHub Actions with yt-dlp; nothing is downloaded. An empty or much smaller answer never replaces a good index."""
import json,pathlib,subprocess,datetime,sys
ROOT=pathlib.Path(__file__).resolve().parent.parent
OUT=ROOT/"content/my-videos.json"
CHANNEL="https://www.youtube.com/channel/UCYDOVO7EpX3QNEf9Ddk1-AQ"
def flat(url):
    r=subprocess.run(["yt-dlp","-J","--flat-playlist","--ignore-errors","--extractor-args","youtubetab:approximate_date","--extractor-args","youtube:lang=fa",url],capture_output=True,text=True)
    print(url,r.returncode,r.stderr[-400:],file=sys.stderr)
    try:return json.loads(r.stdout).get("entries") or []
    except ValueError:return []
old=json.loads(OUT.read_text("utf-8")) if OUT.exists() else {"videos":[]}
known={v["id"]:v for v in old["videos"]}
found={}
for tab,kind in (("videos","video"),("shorts","short"),("streams","live")):
    for e in flat(f"{CHANNEL}/{tab}"):
        if not e or not e.get("id"):continue
        ts=e.get("timestamp");v=dict(known.get(e["id"],{}))
        v.update(id=e["id"],title=" ".join((e.get("title") or v.get("title") or "").split()),kind=kind)
        if e.get("duration"):v["seconds"]=int(e["duration"])
        # Dates from a list page are approximate; the first one stored stays.
        if ts and not v.get("date"):v["date"]=datetime.datetime.fromtimestamp(ts,datetime.timezone.utc).date().isoformat()
        found[v["id"]]=v
if len(found)<max(10,len(known)*.8):sys.exit(f"Only {len(found)} videos; keeping the old index of {len(known)}.")
lists=[]
for p in flat(f"{CHANNEL}/playlists"):
    if not p or not p.get("id"):continue
    ids=[e["id"] for e in flat("https://www.youtube.com/playlist?list="+p["id"]) if e and e.get("id") in found]
    if ids:lists.append({"id":p["id"],"title":p.get("title",""),"videos":ids})
vids=sorted(found.values(),key=lambda v:(v.get("date",""),v["id"]),reverse=True)
OUT.write_text('{"lists":'+json.dumps(lists,ensure_ascii=False)+',\n"videos":[\n'+",\n".join(json.dumps(v,ensure_ascii=False) for v in vids)+"\n]}\n","utf-8")
print(len(vids),"videos",len(lists),"lists")
