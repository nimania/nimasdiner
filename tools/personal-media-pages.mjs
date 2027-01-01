// Independent personal archive pages. Diner routes remain unchanged.
const coverURL=key=>'/assets/nima-media/'+key+'.webp';
const coverKey=key=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key||'');
const base="https://nimania.net";
import fs from 'node:fs';
// A text may be online before its video exists, or outlive a video that was taken down (owner, 1 Jan 2027).
// The video is shown only while it is public on the channel: its id is in content/my-videos.json.
const publicVideos=new Set(JSON.parse(fs.readFileSync(new URL('../content/my-videos.json',import.meta.url),'utf8')).videos.map(v=>v.id));
const hasVideo=ep=>!!ep.youtubeId&&(!ep.text||publicVideos.has(ep.youtubeId));
const BASE=ep=>ep.programme||'jan-kalam';
// Episodes without a cover use the video's own thumbnail (owner: YouTube cards always carry their picture).
const thumb=ep=>coverKey(ep.cover)?'':!hasVideo(ep)?(ep.image?'<img class="person-cover" src="'+e(ep.image)+'" alt="'+e(ep.title)+'" width="1024" height="576" loading="lazy" decoding="async">':''):'<img class="person-cover" src="/assets/my-videos/'+ep.youtubeId+'.webp" alt="'+e('کاور ویدئو: '+ep.title)+'" width="640" height="360" loading="lazy" decoding="async">';
const faDate=d=>new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Tehran'}).format(new Date(d+'T12:00:00Z')).replace(/\s*ه\.?\s*ش\.?$/,'');
const channel="https://www.youtube.com/@nimaafsharnaderi";
const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const css='.person-body{background:#f5f2ed;color:#242626;font:16px/1.95 Vazirmatn,Tahoma,sans-serif;margin:0}.person-body *{box-sizing:border-box}.person-body a{color:inherit;text-decoration:none}.person-body a:hover{text-decoration:underline;text-underline-offset:4px}.person-shell{width:min(1060px,calc(100% - 32px));margin:auto}.person-header{background:#fffdfa;border-bottom:1px solid #d9d5cc}.person-header-inner{display:flex;justify-content:space-between;align-items:center;gap:25px;padding:18px 0}.person-brand{font-weight:800;font-size:20px}.person-nav{display:flex;gap:18px;flex-wrap:wrap;font-size:13px;font-weight:700}.person-hero{padding:65px 0 52px;border-bottom:1px solid #d9d5cc}.person-kicker{font:700 12px/1.6 sans-serif;letter-spacing:1px;color:#93633c}.person-hero h1{font-size:clamp(31px,5vw,58px);line-height:1.5;margin:16px 0}.person-lead{max-width:790px;font-size:19px;color:#525757}.person-section{padding:42px 0;border-bottom:1px solid #d9d5cc}.person-section h2{font-size:25px;margin:0 0 18px}.person-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.person-card{background:#fffdfa;border:1px solid #dbd5ca;border-radius:5px;padding:23px}.person-card h3{font-size:21px;margin:6px 0}.person-card p{font-size:14px;color:#606463;margin:0}.person-small{font-size:13px;color:#746b5b}.person-cta{display:inline-block;background:#242626;color:white!important;border-radius:3px;padding:10px 20px;font-weight:700;margin-top:14px}.person-note{background:#ede4d5;border-right:4px solid #aa8159;padding:18px;font-size:14px}.person-footer{background:#242626;color:#fff;margin-top:36px;padding:30px 0}.person-footer a{color:#fff}.person-article{padding:45px 0}.person-article h1{font-size:clamp(29px,4vw,49px)}.person-article h2{margin-top:34px}.person-article p{max-width:830px}.person-article iframe{width:min(100%,860px);aspect-ratio:16/9;border:0;border-radius:4px}.person-article a{text-decoration:underline}.person-list{line-height:2.3;overflow-wrap:anywhere}.person-skip{position:absolute;right:-9999px}.person-skip:focus{right:10px;top:10px;background:#fff;z-index:99;padding:10px}@media(max-width:700px){.person-header-inner{flex-direction:column;align-items:flex-start}.person-grid{grid-template-columns:1fr}.person-hero{padding:38px 0}.person-lead{font-size:17px}}';
function coverImage(key,title,{square=false,lazy=false}={}){
 return coverKey(key)?'<img class="person-cover" src="'+coverURL(key)+'" alt="'+e('کاور: '+title)+'" width="'+(square?'820':'1000')+'" height="'+(square?'820':'563')+'" decoding="async"'+(lazy?' loading="lazy"':'')+'>':'';
}
function card(kind,title,detail,href,image='',square=false,pic=''){
 return '<article class="person-card">'+(pic||coverImage(image,title,{square,lazy:true}))+'<div class="person-small">'+e(kind)+'</div><h3>'+(href?'<a href="'+e(href)+'">'+e(title)+'</a>':e(title))+'</h3><p>'+e(detail)+'</p></article>';
}
function page(pages,path,title,desc,body,structured,lastmod,image=''){
 const url=base+'/'+path;
 const json=structured?'<script type="application/ld+json">'+JSON.stringify(structured).replace(/</g,"\\u003c")+'</script>':'';
 const html='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(title)+' | نیما افشارنادری</title><meta name="description" content="'+e(desc)+'"><meta name="robots" content="index,follow"><link rel="canonical" href="'+url+'"><meta property="og:title" content="'+e(title)+'"><meta property="og:description" content="'+e(desc)+'"><meta property="og:url" content="'+url+'"><meta property="og:site_name" content="نیما افشارنادری">'+(coverKey(image)?'<meta property="og:image" content="'+base+coverURL(image)+'">':'')+'<link rel="stylesheet" href="/site-v2.css"><style>'+css+'.person-cover{display:block;width:100%;height:auto;border-radius:4px;margin:0 0 16px}.person-article .person-cover{max-width:760px}.person-card .person-cover{max-height:270px;object-fit:contain;background:#e6e2db}.person-body a:focus-visible{outline:2px solid currentColor;outline-offset:4px}</style>'+json+'</head><body class="person-body"><a class="person-skip" href="#main">رفتن به محتوا</a><header class="person-header"><div class="person-shell person-header-inner"><a class="person-brand" href="/media/">نیما افشارنادری</a><nav aria-label="ناوبری اصلی" class="person-nav"><a href="/media/">آثار و فعالیت‌ها</a><a href="/photography/">عکاسی و فوتوبلاگ</a><a href="/jan-kalam/">جان کلام</a><a href="'+channel+'" target="_blank" rel="noopener noreferrer">یوتیوب</a><a href="/">داینر</a></nav></div></header><main id="main">'+body+'</main><footer class="person-footer"><div class="person-shell">نیما افشارنادری · روزنامه‌نگار، عکاس، پژوهشگر و تحلیل‌گر · <a href="/photography/">عکاسی</a> · <a href="/jan-kalam/">جان کلام</a> · <a href="/">داینر نیما</a></div></footer></body></html>';
 pages.push({path:path+'index.html',content:html,index:true,title,description:desc,lastmod:lastmod||new Date().toISOString().slice(0,10),searchText:body.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,20000)});
}
export function renderPersonalMediaPages({pages,catalog,collections={schemaVersion:1,items:[]}}){
 if(catalog?.schemaVersion!==1||!Array.isArray(catalog.episodes))throw Error('Invalid personal media catalog');
 const media='<section class="person-hero"><div class="person-shell"><p class="person-kicker">JOURNALISM · PHOTOGRAPHY · RESEARCH · ANALYSIS</p><h1>روایت، مشاهده، تحقیق و تحلیل</h1><p class="person-lead">پایگاه شخصی و حرفه‌ای نیما افشارنادری؛ روزنامه‌نگار، عکاس، پژوهشگر و تحلیل‌گر سیاسی، اجتماعی و اقتصادی. اینجا آثار شخصی و پیوندهای مستند آنها گردآوری می‌شوند؛ بدون انتقال تحریریه یا محتوای پندار.</p><a class="person-cta" href="/jan-kalam/">آرشیو جان کلام</a></div></section><section class="person-shell person-section"><h2>حوزه‌های فعالیت</h2><div class="person-grid">'+card('JOURNALISM','روزنامه‌نگاری','گزارش‌ها، گفتگوها و یادداشت‌های منتشرشده؛ فهرست آثار به‌تدریج تکمیل می‌شود.')+card('PHOTOGRAPHY','عکاسی','مجموعه‌عکس‌ها، عکاسی مستند، فوتوبلاگ و پروژه‌های تصویری.','/photography/')+card('RESEARCH','پژوهش و تحلیل','پژوهش‌ها و بررسی‌های سیاسی، اجتماعی و اقتصادی.')+card('VIDEO','جان کلام و روایت‌های تصویری','ویدئوها، چکیده‌ها، اسناد و ارجاعات منابع.','/jan-kalam/')+card('REPORTING','جانِ ماجرا','پشت خبرهای مهم؛ چه چیز تغییر کرده و چه چیز هنوز معلوم نیست.','/jan-e-majara/')+card('EVERYDAY','نکته‌های نیما','اقتصاد رفتاری و روان‌شناسی در تصمیم‌های روزمره.','/noktehaye-nima/')+'</div></section><section class="person-shell person-section"><h2>فعالیت‌های تخصصی دیگر</h2><p>«داینر نیما» به‌عنوان حوزه مستقل آموزش، کتاب و مشاوره رستوران‌داری در صفحه اصلی سایت حفظ می‌شود.</p><a href="/" class="person-cta">ورود به داینر نیما</a></section>';
 page(pages,'media/','آثار و فعالیت‌های نیما افشارنادری','آرشیو آثار حرفه‌ای نیما افشارنادری در روزنامه‌نگاری، عکاسی، پژوهش و تحلیل سیاسی، اجتماعی و اقتصادی.',media);
 const seen=new Set(), published=[];
 for(const ep of catalog.episodes){
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(ep.slug||'')||seen.has(ep.slug))throw Error('Invalid or duplicate episode slug: '+ep.slug);
  seen.add(ep.slug);
  if(ep.status==='draft')continue;
  if(ep.status!=='published'||!(/^[\w-]{11}$/.test(ep.youtubeId||'')||(ep.text&&!ep.youtubeId))||!/^\d{4}-\d{2}-\d{2}$/.test(ep.publishedAt||'')||!ep.title||!ep.summary||!Array.isArray(ep.sources)||!ep.sources.length||ep.sources.some(s=>!s.title||!/^https:\/\//.test(s.url||'')))throw Error('Published episodes must have primary video, date, description and HTTPS sources: '+ep.slug);
  if((ep.chapters||[]).some(x=>!Number.isFinite(x.startSeconds)||x.startSeconds<0||!x.title))throw Error('Invalid chapter: '+ep.slug);
  published.push(ep);
 }
 published.sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));
 const archive=published.length?'<div class="person-grid">'+published.filter(ep=>BASE(ep)==='jan-kalam').map(ep=>card((hasVideo(ep)?'':'متن، بدون ویدئو · ')+faDate(ep.publishedAt),ep.title,ep.summary,'/jan-kalam/'+ep.slug+'/',ep.cover,false,thumb(ep))).join('')+'</div>':'<div class="person-note">پرونده‌های قسمت‌ها پس از تکمیل و تطبیق لینک ویدئو، تاریخ و منابع اصلی منتشر می‌شوند. تا آن زمان، <a href="'+channel+'" target="_blank" rel="noopener noreferrer">ویدئوهای کانال یوتیوب</a> در دسترس‌اند.</div>';
 const hub='<section class="person-hero"><div class="person-shell"><p class="person-kicker">JAN KALAM / DOCUMENTED VIDEO ARCHIVE</p><h1>جان کلام</h1><p class="person-lead">آرشیو مستند روایت‌های ویدئویی؛ همراه با نسخه اصلی، چکیده، فهرست زمانی، منابع و ارجاعات قابل بررسی.</p><a class="person-cta" href="'+channel+'" target="_blank" rel="noopener noreferrer">کانال ویدئوها</a></div></section><section class="person-shell person-section"><h2>قسمت‌هایی که متن هم دارند</h2>'+archive+'</section><section class="person-shell person-section"><h2>شیوه روایت و نقل</h2><p>نقل سخنان اشخاص به معنای تأیید آنها نیست. در هر پرونده، ادعاهای گویندگان، داده‌های مستند و تفسیر تحلیلی از یکدیگر تفکیک می‌شوند.</p></section>';
 page(pages,'jan-kalam/','جان کلام؛ ویدئوها و ارجاعات','آرشیو جان کلام: ویدئوها، چکیده مطالب، مستندات، منابع و ارجاعات؛ نقل مطالب به‌معنی تأیید آنها نیست.',hub);
 for(const ep of published){
   const heading='<div class="person-shell person-article"><p class="person-kicker"><a href="/'+BASE(ep)+'/">'+(BASE(ep)==='barayand'?'برآیند':'جان کلام')+' ←</a></p><h1>'+e(ep.title)+'</h1><p class="person-small">'+(hasVideo(ep)?'انتشار ویدئو':'تاریخ متن')+': <time datetime="'+ep.publishedAt+'">'+faDate(ep.publishedAt)+'</time></p><p class="person-lead">'+e(ep.summary)+'</p>'+coverImage(ep.cover,ep.title)+(hasVideo(ep)?'<iframe title="'+e(ep.title)+'" loading="lazy" src="https://www.youtube-nocookie.com/embed/'+ep.youtubeId+'" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><p><a class="person-cta" href="https://www.youtube.com/watch?v='+ep.youtubeId+'" target="_blank" rel="noopener noreferrer">ویدئوی اصلی در یوتیوب</a></p>':'<p class="person-note">ویدئوی این متن روی کانال نیست.</p>');
   const chapters=(ep.chapters||[]).length?'<section><h2>فهرست زمانی</h2><ol class="person-list">'+ep.chapters.map(c=>'<li><a href="https://www.youtube.com/watch?v='+ep.youtubeId+'&t='+Math.floor(c.startSeconds)+'s" target="_blank" rel="noopener noreferrer">'+e(c.title)+'</a></li>').join('')+'</ol></section>':'';
   const sections=(ep.sections||[]).map(s=>'<section>'+(s.title?'<h2>'+e(s.title)+'</h2>':'')+(s.paragraphs||[]).map(p=>'<p>'+e(p)+'</p>').join('')+'</section>').join('');
   const sources='<section><h2>منابع و ارجاعات</h2><ol class="person-list">'+ep.sources.filter(s=>hasVideo(ep)||!ep.youtubeId||!s.url.includes(ep.youtubeId)).map(s=>'<li><a href="'+e(s.url)+'" target="_blank" rel="noopener noreferrer">'+e(s.title)+'</a>'+(s.note?' — '+e(s.note):'')+'</li>').join('')+'</ol></section>';
   const ending='<aside class="person-note">نقل سخنان اشخاص به معنای تأیید آنها نیست. ارجاعات این صفحه برای امکان بررسی مستقل منابع درج شده‌اند.</aside></div>';
   const schema={'@context':'https://schema.org','@type':'VideoObject',name:ep.title,description:ep.summary,uploadDate:ep.publishedAt,embedUrl:'https://www.youtube-nocookie.com/embed/'+ep.youtubeId,contentUrl:'https://www.youtube.com/watch?v='+ep.youtubeId,thumbnailUrl:'https://i.ytimg.com/vi/'+ep.youtubeId+'/hqdefault.jpg',...(!ep.cover?{author:{'@type':'Person',name:'نیما افشارنادری'}}:{})};
   page(pages,BASE(ep)+'/'+ep.slug+'/',ep.title,ep.summary,heading+chapters+(ep.text&&hasVideo(ep)?'<p class="person-small">'+(ep.text==='short'?'این نسخهٔ کوتاه‌تر متن برنامه است؛ گفتار کامل در ویدئوست.':'متن زیر برای اجرای همین برنامه نوشته شده است؛ گفتار ویدئو ممکن است کمی فرق کند.')+'</p>':'')+sections+sources+ending,hasVideo(ep)?schema:{'@context':'https://schema.org','@type':'Article',headline:ep.title,description:ep.summary,datePublished:ep.publishedAt,inLanguage:'fa',author:{'@type':'Person',name:'نیما افشارنادری'}},ep.publishedAt,ep.cover);
 }

 renderCollections(pages,collections);
}
const groups={
 'jan-e-majara':{label:'جانِ ماجرا',description:'گزارش‌های مستقل پشت خبر: چه تغییر کرده، سندش چیست و چه چیز هنوز روشن نیست.'},
 'noktehaye-nima':{label:'نکته‌های نیما',description:'نکته‌های کوتاه دربارهٔ اقتصاد رفتاری، روان‌شناسی و تصمیم‌های روزمره.'}
};
function renderCollections(pages,catalog){
 if(catalog?.schemaVersion!==1||!Array.isArray(catalog.items))throw Error('Invalid media collections');
 const keys=new Set();
 for(const x of catalog.items){
  const key=x.kind+'/'+x.slug;
  if(!Object.hasOwn(groups,x.kind)||!coverKey(x.slug)||!coverKey(x.cover)||keys.has(key)||!x.title||!x.summary||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!x.paragraphs?.length||!x.sources?.length||x.sources.some(a=>!a.title||!/^https:\/\//.test(a.url)))throw Error('Invalid media entry: '+key);
  keys.add(key);
 }
 for(const [kind,group] of Object.entries(groups)){
  const items=catalog.items.filter(x=>x.kind===kind).sort((a,b)=>b.date.localeCompare(a.date));
  const hero='<section class="person-hero"><div class="person-shell"><h1>'+e(group.label)+'</h1><p class="person-lead">'+e(group.description)+'</p></div></section>';
  const grid='<section class="person-shell person-section"><h2>آخرین نوشته‌ها</h2><div class="person-grid">'+items.map(x=>card(x.date,x.title,x.summary,'/'+kind+'/'+x.slug+'/',x.cover,kind==='noktehaye-nima')).join('')+'</div></section>';
  page(pages,kind+'/',group.label,group.description,hero+grid,null,items[0]?.date);
  for(const x of items){
   const path=kind+'/'+x.slug+'/';
   const html='<article class="person-shell person-article"><p><a href="/'+kind+'/">'+e(group.label)+'</a></p><h1>'+e(x.title)+'</h1><p class="person-small"><time datetime="'+x.date+'">'+e(x.date)+'</time></p><p class="person-lead">'+e(x.summary)+'</p><figure style="margin:24px 0">'+coverImage(x.cover,x.title,{square:kind==='noktehaye-nima'})+(x.coverNote?'<figcaption class="person-small">'+e(x.coverNote)+'</figcaption>':'')+'</figure>'+x.paragraphs.map(p=>'<p>'+e(p)+'</p>').join('')+'<section><h2>منابع</h2><ul class="person-list">'+x.sources.map(a=>'<li><a href="'+e(a.url)+'" rel="noopener noreferrer">'+e(a.title)+'</a></li>').join('')+'</ul></section></article>';
   const structured={'@context':'https://schema.org','@type':'Article',headline:x.title,description:x.summary,image:base+coverURL(x.cover),datePublished:x.date,inLanguage:'fa',author:{'@type':'Person',name:'نیما افشارنادری'},mainEntityOfPage:base+'/'+path};
   page(pages,path,x.title,x.summary,html,structured,x.date,x.cover);
  }
 }
}
