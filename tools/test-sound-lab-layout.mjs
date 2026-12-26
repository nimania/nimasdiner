import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import fs from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
const out=path.resolve("site-dist");
const dir=process.env.SOUND_LAB_PREVIEW_DIR || await fs.mkdtemp(path.join(os.tmpdir(),"diner-sound-lab-"));
await fs.mkdir(dir,{recursive:true});
const browser=process.env.CHROME_BIN || "google-chrome";
const mimes={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".ttf":"font/ttf"};
const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,"http://127.0.0.1");
  if(u.pathname==="/__layout-test"){
    const width=Number(u.searchParams.get("width"));
    const height=Number(u.searchParams.get("height"));
    if(![320,390,1440].includes(width)||!Number.isInteger(height)){res.writeHead(400).end();return}
    res.setHeader("Content-Type","text/html; charset=utf-8");
    res.end(`<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{display:block;border:0}</style><iframe id="preview" title="layout" width="${width}" height="${height}" src="/diner/music/"></iframe><pre id="result" style="display:none"></pre><script>
    document.querySelector("iframe").addEventListener("load",async()=>{
      const f=document.querySelector("iframe").contentWindow,d=f.document;
      await d.fonts.ready;
      const cards=[...d.querySelectorAll(".dsl-card")], links=[...d.querySelectorAll("a.dsl-link,a.dsl-yt-link")], grid=d.querySelector(".dsl-grid");
      const data={width:f.innerWidth,client:d.documentElement.clientWidth,scrollWidth:d.documentElement.scrollWidth,columns:f.getComputedStyle(grid).gridTemplateColumns.split(" ").length,cards:cards.length,links:links.length,minLink:Math.min(...links.map(a=>a.getBoundingClientRect().height)),allCardsFit:cards.every(c=>c.getBoundingClientRect().left>=-1&&c.getBoundingClientRect().right<=f.innerWidth+1),font:d.fonts.check("16px Vazirmatn")};
      document.querySelector("#result").setAttribute("data-report",JSON.stringify(data).replaceAll('"',"'"));
    });</script>`);
    return;
  }
  let filename=path.resolve(out,"."+u.pathname+(u.pathname.endsWith("/")?"index.html":""));
  if(!filename.startsWith(out+path.sep)){res.writeHead(403).end();return}
  try{const body=await fs.readFile(filename);res.setHeader("Content-Type",mimes[path.extname(filename)]||"application/octet-stream");res.end(body)}catch{res.writeHead(404).end()}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
function run(args){
 return new Promise((resolve,reject)=>{
  const p=spawn(browser,["--headless","--disable-gpu","--no-sandbox","--disable-dev-shm-usage","--hide-scrollbars","--virtual-time-budget=3500",...args]);
  let stdout="",stderr="";
  p.stdout.setEncoding("utf8").on("data",v=>stdout+=v);
  p.stderr.setEncoding("utf8").on("data",v=>stderr+=v);
  p.on("error",reject);p.on("exit",code=>code===0?resolve(stdout):reject(new Error("Chrome failed "+code+" "+stderr.slice(-1000))));
 });
}
try{
  for(const [width,height,columns] of [[1440,950,4],[390,844,1],[320,750,1]]){
    const target=base+"/__layout-test?width="+width+"&height="+height;
    const window="--window-size="+Math.max(width,500)+","+height;
    const dom=await run([window,"--dump-dom",target]);
    const raw=dom.match(/data-report="([^"]+)"/)?.[1];
    assert.ok(raw,"Browser did not report measured layout at "+width);
    const data=JSON.parse(raw.replaceAll("'","\""));
    assert.equal(data.width,width);assert.equal(data.columns,columns);assert.equal(data.cards,8);
    assert.ok(data.client+1>=data.scrollWidth,"Horizontal overflow at "+width);
    assert.ok(data.allCardsFit,"A card escaped viewport "+width);
    assert.ok(data.minLink>=43.5,"Tap target height below 44px");
    assert.ok(data.font,"Site font not loaded");
    await run([window,"--screenshot="+path.join(dir,"sound-lab-"+width+".png"),target]);
    console.log("Sound Lab browser",JSON.stringify(data));
  }
  console.log("Sound Lab screenshots:",dir);
}finally{server.close()}
