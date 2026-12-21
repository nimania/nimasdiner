from pathlib import Path
import json, html, argparse
parser=argparse.ArgumentParser(description='Generate historical 1402 archive pages from source records.')
parser.add_argument('--output',type=Path,default=Path(__file__).resolve().parents[2]/'kerman-csr/1402')
root=parser.parse_args().output
root.mkdir(parents=True,exist_ok=True)
sessions=json.loads(Path(__file__).with_name('sessions-source.json').read_text())
esc=lambda x:html.escape(str(x),quote=True)
persian=lambda x:str(x).translate(str.maketrans('0123456789','۰۱۲۳۴۵۶۷۸۹'))
slugs=[
['mohammadreza-bahraman','samad-hassanzadeh','mahmoud-oliai','bahram-shakouri','ahmad-meydari'],
['sajjad-gharaghi','davoud-pirani','mohammad-zargham-afshar','mohammadmehdi-jafari'],
['mahdieh-pourshad','amin-shoul-sirjani','nafiseh-azad','matma-representative'],
['tahereh-kharestani','shouzab-jabari','saeed-askarzadeh','barzin-behrouj'],
['hamidreza-mirzadeh','touraj-fathi','ali-ranjbaran','mohammadsadegh-farhadinia'],
['somayeh-cheshmi','ali-siamaki','reza-bahaeddini'],
['ali-hajimoradi','mohammadbagher-karimi','mohammadreza-sadeghi']]
short=['افتتاحیه و سخنرانی‌های کلیدی','حقوق و قانون','تعامل با جامعه','الزامات درون‌سازمانی','تنوع زیستی و محیط‌زیست','فناوری‌های نو','آب و پساب']
summary=[
'افتتاحیه، نقطهٔ مشترک آغاز برنامه با حضور اعلام‌شدهٔ نمایندگان اتاق ایران، خانهٔ معدن و یک اقتصاددان بود. عنوان‌های جداگانهٔ سخنرانی‌ها در تصویر مرجع نیامده است.',
'این پنل به چارچوب‌های حقوقی و قانونی ایفای مسئولیت اجتماعی در معدن‌کاری اختصاص داشت. ترکیب سمت‌های اعلام‌شده، پیوندی میان صنعت، دستگاه اجرایی، پژوهش تقنینی و یک بنیاد اجتماعی نشان می‌دهد.',
'محور پنل، رابطهٔ شرکت با جامعه و الزامات تعامل اجتماعی بود؛ سمت‌ها از کارآفرینی اجتماعی، رسانه، جامعه‌شناسی و بخش مسئولیت اجتماعی صنعت حکایت دارند.',
'موضوع پنل، جایگاه مسئولیت اجتماعی در درون شرکت‌ها و الزامات سازمانی آن بود. حضور اعلام‌شدهٔ کمیته‌ها و تشکل‌های صنعتی و یک نمایندهٔ شرکت، امکان نگاه سازمانی و اجرایی را نشان می‌دهد.',
'این پنل مسئولیت‌پذیری سازمانی در قبال محیط‌زیست و تنوع زیستی را در دستور کار داشت؛ ترکیب اعلام‌شده از رسانه و محیط‌زیست تا نهاد ناظر، معدن و اکولوژی را دربر می‌گیرد.',
'این نشست آنلاین به استفاده از فناوری‌های نو با رویکرد توسعهٔ پایدار در معدن‌کاری اختصاص داشت. نمایندگان فناوری، مشاوره و تحقیق و توسعه در برنامه اعلام شده‌اند.',
'این پنل آنلاین بر مدیریت آب و پساب در صنعت معدن‌کاری تمرکز داشت و ترکیبی از پژوهش دانشگاهی، تشکل صنعت آب و مدیریت انرژی صنعتی را معرفی می‌کرد.']
keywords=[['افتتاحیه','اقتصاد','سیاست‌گذاری'],['حقوق','قانون','حکمرانی'],['جامعه محلی','تعامل اجتماعی','مشارکت'],['حاکمیت شرکتی','مدیریت','ساختار سازمانی'],['تنوع زیستی','محیط‌زیست','حفاظت'],['فناوری','نوآوری','تحقیق و توسعه'],['آب','پساب','مدیریت منابع']]
related=[
'افتتاحیهٔ پیش‌نویس دورهٔ سوم و طرح سیاست‌های ملی مسئولیت اجتماعی.',
'کارگاه مسئولیت اجتماعی و حاکمیت شرکتی؛ شفافیت و گزارش‌دهی پایداری.',
'کارگاه آموزش و جوامع محلی؛ طراحی و ارزیابی اثربخشی پروژه‌ها.',
'کارگاه مسئولیت اجتماعی و حاکمیت شرکتی؛ گزارش‌دهی پایداری و اثربخشی.',
'کارگاه حفاظت از گونه‌های گیاهی و جانوری و ارائهٔ اقلیم.',
'ارتباط تحلیلی با گزارش‌دهی و ارزیابی؛ کارگاه مستقل فناوری در پیش‌نویس فعلی دیده نمی‌شود.',
'ارتباط تحلیلی با پایداری محیط‌زیستی؛ کارگاه مستقل آب و پساب در پیش‌نویس فعلی دیده نمی‌شود.']
# Coordinates within original posters, from visually checking the supplied posters. Used only as CSS crop views.
sizes=[(914,920),(928,934),(928,936),(918,934),(916,928),(922,924),(936,938)]
coords=[[(837,247,129),(94,246,129),(837,429,129),(92,429,129),(474,605,129)],[(119,329,114),(118,468,114),(118,607,114),(119,739,114)],[(98,270,118),(98,415,118),(98,567,118),(98,719,118)],[(87,311,115),(87,450,115),(89,588,115),(89,725,115)],[(97,277,115),(98,419,115),(97,560,115),(97,699,115)],[(106,345,124),(106,500,124),(106,652,124)],[(130,358,122),(130,507,122),(130,652,122)]]
affiliations=[
[['iran-chamber','mine-house'],['iran-chamber'],['csr-commission'],['mining-commission'],[]],
[['mining-commission'],['health-ministry'],['majlis-research'],['social-excellence-foundation']],
[['social-entrepreneurship'],['payamema','csr-promotion'],[],['matma']],
[['csr-committee'],['mining-commission'],['iron-ore-association'],['gohar-steel']],
[[],['doe'],[],['kent']],
[['fanap'],['gkm'],['gohar-steel']],
[['sharif-water'],['water-federation'],['goharzamin']]]
orgs={
'payamema':('روزنامهٔ پیام ما','برگزارکننده'),
'csr-commission':('کمیسیون مسئولیت اجتماعی و حاکمیت شرکتی اتاق ایران','برگزارکننده'),
'golgohar':('شرکت معدنی و صنعتی گل‌گهر','حامی'),
'goharzamin':('شرکت سنگ‌آهن گهرزمین','حامی'),
'gohar-steel':('شرکت توسعهٔ آهن و فولاد گل‌گهر','حامی'),
'iran-chamber':('اتاق بازرگانی، صنایع، معادن و کشاورزی ایران','همراه'),
'mine-house':('خانهٔ معدن ایران','همراه'),
'mining-commission':('کمیسیون معدن و صنایع معدنی اتاق ایران','همراه'),
'social-excellence-foundation':('بنیاد تعالی اجتماعی زندگی','همراه'),
'unknown-partner':('نشان سبزرنگ در تصویر مرجع همراهان (نام نیازمند تأیید)','همراه'),
'health-ministry':('وزارت بهداشت، درمان و آموزش پزشکی','وابستگی اعلام‌شدهٔ فرد'),
'majlis-research':('مرکز پژوهش‌های مجلس شورای اسلامی','وابستگی اعلام‌شدهٔ فرد'),
'social-entrepreneurship':('کمیتهٔ کارآفرینی اجتماعی اتاق ایران','وابستگی اعلام‌شدهٔ فرد'),
'csr-promotion':('کمیتهٔ ترویج مسئولیت اجتماعی اتاق ایران','وابستگی اعلام‌شدهٔ فرد'),
'matma':('گروه معدنی متما','معرفی نماینده در پنل'),
'csr-committee':('کمیتهٔ مسئولیت اجتماعی اتاق ایران','وابستگی اعلام‌شدهٔ فرد'),
'iron-ore-association':('انجمن سنگ‌آهن ایران','وابستگی اعلام‌شدهٔ فرد'),
'doe':('سازمان حفاظت محیط‌زیست','وابستگی اعلام‌شدهٔ فرد'),
'kent':('دانشگاه کنت لندن','وابستگی اعلام‌شدهٔ فرد'),
'fanap':('فناپ','وابستگی اعلام‌شدهٔ فرد'),
'gkm':('GKM Consultants','وابستگی اعلام‌شدهٔ فرد'),
'sharif-water':('اندیشکدهٔ آب و محیط‌زیست دانشگاه شریف','وابستگی اعلام‌شدهٔ فرد'),
'water-federation':('فدراسیون صنعت آب ایران','وابستگی اعلام‌شدهٔ فرد')}
people=[]
for i,s in enumerate(sessions):
    s.update(day=10 if i<5 else 11,mode='حضوری' if i<5 else 'آنلاین',type='افتتاحیه' if i==0 else 'پنل تخصصی',short=short[i],analysis=summary[i],keywords=keywords[i],related_1405=related[i],poster=s['id']+'.webp',status='برنامه اعلام‌شده؛ برگزاری و حضور واقعی نیازمند سند مستقل')
    for j,p in enumerate(s['participants']):
        w,h=sizes[i];x,y,c=coords[i][j]
        p.update(id=slugs[i][j],photo='media/portraits/'+slugs[i][j]+'.webp',session=s['id'],kind='organization-representative' if slugs[i][j]=='matma-representative' else 'person',affiliations=affiliations[i][j],portrait={'w':w,'h':h,'x':x,'y':y,'c':c})
        people.append(p)
assert len(people)==27 and len({p['id'] for p in people})==27
byid={s['id']:s for s in sessions}
data={'schema_version':2,'edition':2,'year':1402,'title':'دومین همایش توسعهٔ پایدار در صنعت معدن‌کاری','subtitle':'دریچه‌ای نو به مسئولیت اجتماعی شرکتی','dates':'۱۰ و ۱۱ بهمن ۱۴۰۲','venue':'اتاق بازرگانی ایران، ساختمان اصلی، طبقهٔ دهم، سالن همایش‌ها؛ روز دوم آنلاین در اسکای‌روم','evidence':'تصاویر مرجع اعلام برنامه؛ نه صورت‌جلسه، نه تأیید حضور یا متن سخنان','sessions':sessions,'organizations':[{'id':k,'name':v[0],'role':v[1],'logo':('media/logos/'+k+'.webp') if k in {'payamema','csr-commission','golgohar','goharzamin','gohar-steel','iran-chamber','mine-house','mining-commission','social-excellence-foundation','unknown-partner','matma'} else None} for k,v in orgs.items()],'source_images':['cover.webp',*[s['poster'] for s in sessions],'partners.webp'],'documents':['cover.webp',*[s['poster'] for s in sessions],'partners.webp']}
(root/'archive-data.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def link(p,relative): return relative+p
def crumbs(relative,items):
    return '<div class="crumb"><a href="'+relative+'../">سمپوزیوم کرمان</a> / <a href="'+relative+'">بایگانی ۱۴۰۲</a>'+''.join(' / '+esc(x) for x in items)+'</div>'
navs=[('معرفی دوره',''),('برنامه و نشست‌ها','program/'),('اشخاص','people/'),('موضوعات','topics/'),('نهادها','organizations/'),('مستندات','documents/')]
def page(path,title,body,section='',trail=[],description='بایگانی مستند دورهٔ دوم همایش توسعهٔ پایدار در صنعت معدن‌کاری، بهمن ۱۴۰۲.'):
    out=root/path/'index.html';out.parent.mkdir(parents=True,exist_ok=True)
    rel='../'*len([x for x in path.split('/') if x]) or './'
    nav=''.join(f'<a href="{rel+url}"'+(' aria-current="page"' if url==section else '')+f'>{name}</a>' for name,url in navs)
    content=f'''<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="only light"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="description" content="{esc(description)}"><title>{esc(title)} | بایگانی دورهٔ دوم، ۱۴۰۲</title><link rel="icon" href="{rel}../../assets/favicon.svg"><link rel="stylesheet" href="{rel}archive.css"><script defer src="{rel}archive.js"></script></head><body><a class="skip" href="#main">رفتن به محتوا</a><div class="top"><div class="wrap"><span>پیشینهٔ سمپوزیوم ملی مسئولیت اجتماعی و حاکمیت شرکتی</span><a href="{rel}../">وب‌سایت دورهٔ سوم</a></div></div><header class="mast"><div class="wrap"><div class="logos"><img class="historic-mark" src="{rel}media/logos/edition-emblem.webp" alt="نشان دوره دوم"><img src="{rel}media/logos/payamema.webp" alt="روزنامه پیام ما"><img src="{rel}media/logos/csr-commission.webp" alt="کمیسیون مسئولیت اجتماعی و حاکمیت شرکتی اتاق ایران"></div><div><div class="brand">بایگانی و پیشینهٔ سمپوزیوم</div><div class="muted">مسئولیت اجتماعی و حاکمیت شرکتی در صنایع و معادن</div></div></div></header><nav class="navigation" aria-label="ناوبری بایگانی"><div class="wrap"><div class="navlinks">{nav}</div><a class="back" href="{rel}../">سمپوزیوم ۱۴۰۵</a></div></nav><main class="wrap" id="main">{crumbs(rel,trail)}{body}</main><footer><div class="wrap"><div><strong>بایگانی مستند دورهٔ دوم</strong><p>۱۰ و ۱۱ بهمن ۱۴۰۲ · بر اساس تصاویر مرجع اعلام برنامه</p></div><div><a href="{rel}documents/">منابع و روش ثبت</a><a href="{rel}archive-data.json">دادهٔ ساختاریافته (JSON)</a><a href="{rel}../">وب‌سایت دورهٔ سوم</a></div></div></footer></body></html>'''
    out.write_text(content)
def heading(title,desc='',kicker='دورهٔ دوم · ۱۴۰۲'):
    return f'<header class="pageheading"><p class="eyebrow">{esc(kicker)}</p><h1>{esc(title)}</h1>'+ (f'<p class="lead">{esc(desc)}</p>' if desc else '')+'</header>'
def portrait(p,rel,klass='portrait'):
    return f'<img class="{klass}" src="{rel}media/portraits/{p["id"]}.webp" alt="{esc(p["name"])}" width="192" height="192" loading="lazy" decoding="async">'
logo_ids={'payamema','csr-commission','golgohar','goharzamin','gohar-steel','iran-chamber','mine-house','mining-commission','social-excellence-foundation','unknown-partner','matma'}
def logo(oid,rel):
    return f'<img class="orglogo" src="{rel}media/logos/{oid}.webp" alt="{esc(orgs[oid][0])}" width="240" height="180" loading="lazy" decoding="async">' if oid in logo_ids else ''
def partner_marks(ids,rel):
    return '<div class="partner-marks">'+''.join(f'<a href="{rel}organizations/#{oid}">{logo(oid,rel)}<span>{esc(orgs[oid][0])}</span></a>' for oid in ids)+'</div>'
def person_card(p,rel,show_session=True):
    s=byid[p['session']]
    return f'<article class="person card" data-filter-item data-text="{esc(p["name"]+" "+p["role"]+" "+s["title"])}" data-category="{s["id"]}">{portrait(p,rel)}<div><h3><a href="{rel}people/{p["id"]}/">{esc(p["name"])}</a></h3><p>{esc(p["role"])}</p>'+ (f'<a class="textlink" href="{rel}sessions/{s["id"]}/">{esc(s["short"])}</a>' if show_session else '')+'</div></article>'
def source_card(s,rel):
    return f'<div class="sourcetext"><h3>مبنای ثبت اطلاعات</h3><p>تصویر مرجع اعلام برنامهٔ «{esc(s["title"])}» در بایگانی منبع نگهداری شده است.</p><a href="{rel}documents/#{s["id"]}">روش مستندسازی و شناسهٔ مرجع</a></div>'
def session_card(s,rel,id_attr=False):
    mini=''.join(f'<a href="{rel}people/{p["id"]}/" title="{esc(p["name"])}">{portrait(p,rel,"mini-portrait")}</a>' for p in s['participants'])
    return f'<article class="session card"'+(f' id="{s["id"]}"' if id_attr else '')+f' data-filter-item data-text="{esc(s["title"]+" "+" ".join(p["name"]+" "+p["role"] for p in s["participants"]))}" data-category="{s["day"]}"><div><div class="meta">{persian(s["day"])} بهمن · {esc(s["slot"])}</div><h3><a href="{rel}sessions/{s["id"]}/">{esc(s["title"])}</a></h3><div class="mini-people">{mini}</div><p>{esc("، ".join(p["name"] for p in s["participants"]))}</p><a class="textlink" href="{rel}sessions/{s["id"]}/">پروندهٔ نشست و اشخاص</a></div></article>'
def stats():
    return '<div class="stats">'+''.join(f'<div><strong>{n}</strong><span>{label}</span></div>' for n,label in [('۲','روز'),('۷','نشست شامل افتتاحیه'),('۲۶','شخص نام‌برده'),('۱','نمایندهٔ بی‌نام'),('۹','تصویر مرجع')])+'</div>'
notice='<aside class="notice"><strong>یادداشت مستندسازی</strong><p>سمت‌ها، تاریخ‌ها و اسامی بازنویسی از تصاویر مرجع اعلام برنامه هستند. عنوان موضوع هر پنل تأیید می‌شود، اما حضور قطعی افراد، سخنان، گرداننده و خروجی جلسه بدون گزارش مستقل قابل اثبات نیست.</p></aside>'
# Overview – preserve every pre-existing deep link, now pointing to the appropriate session file.
overview=f'''<section class="hero"><div><p class="eyebrow light">بایگانی دورهٔ دوم · ۱۰ و ۱۱ بهمن ۱۴۰۲</p><h1>{data['title']}</h1><p class="subtitle">{data['subtitle']}</p><p>روز نخست در اتاق بازرگانی ایران با افتتاحیه و چهار پنل هم‌زمان در دو سالن؛ روز دوم با دو پنل آنلاین در اسکای‌روم.</p><div class="actions"><a class="btn white" href="program/">برنامهٔ کامل</a><a class="btn outline" href="people/">نمایهٔ اشخاص</a></div></div><div class="editionmark"><img src="media/logos/edition-emblem.webp" alt="نشان تاریخی دومین همایش" width="240" height="180"></div></section>{stats()}<section class="section"><div class="sectionhead"><h2>کاوش در بایگانی</h2></div><div class="tilegrid">'''
for title,desc,url in [('رویداد و نشست‌ها','جدول زمانی، افتتاحیه، شش پنل و پروندهٔ مستقل هر نشست.','program/'),('اشخاص و سمت‌ها','نمایهٔ اشخاص اعلام‌شده، نقش و سمت تاریخی و نشست مرتبط.','people/'),('محورهای موضوعی','نقشهٔ مفهومی پنل‌ها و پیوند تحلیلی با برنامهٔ دورهٔ سوم.','topics/'),('شبکهٔ نهادها','برگزارکنندگان، حامیان، همراهان و وابستگی‌های سازمانی.','organizations/'),('مستندات و روش ثبت','۹ تصویر مرجع، سوابق استخراج و دادهٔ ساختاریافته.','documents/')]:
    overview+=f'<a class="tile card" href="{url}"><h3>{title}</h3><p>{desc}</p><span class="textlink">مشاهدهٔ بایگانی</span></a>'
overview+='</div></section><section class="section"><div class="sectionhead"><h2>نقشهٔ برنامهٔ دورهٔ دوم</h2><a href="program/">همهٔ نشست‌ها</a></div>'
for day in (10,11):
    overview+=f'<h3 class="daylabel" id="day{day-9}">{persian(day)} بهمن ۱۴۰۲ · '+('حضوری' if day==10 else 'آنلاین')+'</h3><div class="sessiongrid">'+''.join(session_card(s,'./',True) for s in sessions if s['day']==day)+'</div>'
overview+='</section><section class="section" id="partners"><div class="sectionhead"><h2>برگزارکنندگان، حامیان و همراهان</h2><a href="organizations/">شبکهٔ نهادها</a></div><div class="card logo-section"><h3>برگزارکنندگان</h3>'+partner_marks(['payamema','csr-commission'],'./')+'<h3>حامیان</h3>'+partner_marks(['golgohar','goharzamin','gohar-steel'],'./')+'<h3>همراهان</h3>'+partner_marks(['iran-chamber','mine-house','mining-commission','social-excellence-foundation','unknown-partner'],'./')+'</div></section>'+notice

page('',data['title'],overview)
# Program
program=heading('برنامه و نشست‌ها','برنامهٔ اعلام‌شدهٔ دو روز؛ نشست‌های حضوری موازی و نشست‌های آنلاین.')+notice
program+='<section class="section"><h2>۱۰ بهمن · حضوری</h2><p>اتاق بازرگانی ایران، ساختمان اصلی، طبقهٔ دهم، سالن همایش‌ها</p><div class="timeline"><div class="timebar">۸:۳۰ تا ۱۰:۰۰ · سالن اصلی</div>'+session_card(sessions[0],'../')+'</div>'
for time,inds in [('۱۰:۳۰ تا ۱۱:۴۵',[1,2]),('۱۲:۰۰ تا ۱۳:۱۵',[3,4])]:
    program+=f'<div class="timeline"><div class="timebar">{time} · دو نشست هم‌زمان</div><div class="trackgrid">'+''.join(session_card(sessions[i],'../') for i in inds)+'</div></div>'
program+='</section><section class="section"><h2>۱۱ بهمن · آنلاین</h2><p>برگزاری اعلام‌شده در اسکای‌روم</p><div class="sessiongrid">'+''.join(session_card(s,'../') for s in sessions[5:])+'</div></section>'
page('program', 'برنامه و نشست‌ها',program,'program/',['برنامه'])
# independent session dossier pages
for s in sessions:
    rel='../../'; title=s['title']
    body=heading(title, f'{persian(s["day"])} بهمن ۱۴۰۲ · {s["slot"]}',s['type']+' · دورهٔ دوم')+f'<section class="dossier"><div><section class="card detail"><h2>پروندهٔ نشست</h2><p>{esc(s["analysis"])}</p><div class="tags">'+''.join(f'<a href="{rel}topics/#{s["id"]}">{esc(x)}</a>' for x in s['keywords'])+'</div><dl><dt>شیوهٔ برگزاری</dt><dd>'+s['mode']+'</dd><dt>سند مرجع</dt><dd><a href="'+rel+'documents/#'+s['id']+'">تصویر مرجع اعلام برنامه</a></dd><dt>وضعیت ثبت</dt><dd>اعلام‌شده در برنامه؛ گزارش برگزاری در دست نیست</dd><dt>متن سخنان و خروجی</dt><dd>در آرشیو دریافت نشده است</dd></dl></section><section class="section"><h2>اشخاص و نمایندگان معرفی‌شده</h2><div class="peoplegrid">'+''.join(person_card(p,rel,False) for p in s['participants'])+'</div></section></div><aside class="card sourcebox">'+source_card(s,rel)+'</aside></section><section class="section card detail"><h2>ارتباط موضوعی با دورهٔ سوم</h2><p>'+esc(s['related_1405'])+'</p><p class="muted">این تطبیق، تحلیل موضوعی بر اساس پیش‌نویس دورهٔ سوم است؛ نه گزارش محتوای سخنان دورهٔ دوم.</p></section>'+notice
    page('sessions/'+s['id'],title,body,'program/',['برنامه',s['short']])
# Searchable people directory
opts='<option value="">همهٔ نشست‌ها</option>'+''.join(f'<option value="{s["id"]}">{esc(s["short"])}</option>' for s in sessions)
directory=heading('نمایهٔ اشخاص','۲۶ شخص نام‌برده و یک نمایندهٔ سازمانی بدون نام؛ سمت‌ها مربوط به زمان اعلام برنامه در بهمن ۱۴۰۲ هستند.')+f'<div class="filterbar" data-filter><div><label for="query">جست‌وجوی نام، سمت یا موضوع</label><input id="query" type="search" placeholder="مثلاً گل‌گهر یا محیط‌زیست" data-query></div><div><label for="category">نشست مرتبط</label><select id="category" data-category-select>{opts}</select></div><button data-clear class="btn" type="button">پاک‌کردن</button></div><p class="muted resultcount" data-count aria-live="polite">۲۷ رکورد برنامه</p><div class="peoplegrid" data-results>'+''.join(person_card(p,'../') for p in people)+'</div><p data-empty hidden class="notice">نتیجه‌ای پیدا نشد.</p>'+notice
page('people','نمایهٔ اشخاص',directory,'people/',['اشخاص'])
for p in people:
    s=byid[p['session']]; rel='../../';orglinks=''.join(f'<li><a href="{rel}organizations/#{o}">{esc(orgs[o][0])}</a></li>' for o in p['affiliations'])
    unknown=p['kind']!='person'
    title=p['name']
    desc='نام شخص نماینده در تصویر مرجع ذکر نشده است.' if unknown else 'سمت ثبت‌شده در تصویر مرجع دورهٔ دوم، بهمن ۱۴۰۲'
    body=heading(title,desc,'پروندهٔ نمایندهٔ سازمانی' if unknown else 'پروندهٔ شخص')+f'<section class="profile card">{portrait(p,rel)}<div><h2>{esc(p["role"])}</h2><p class="muted">سمت تاریخی طبق سند برنامه</p><dl><dt>رویداد مادر</dt><dd><a href="{rel}">{data["title"]}</a></dd><dt>نشست</dt><dd><a href="{rel}sessions/{s["id"]}/">{esc(s["title"])}</a></dd><dt>تاریخ و محل</dt><dd>{persian(s["day"])} بهمن ۱۴۰۲ · {esc(s["slot"])}</dd><dt>نقش در برنامه</dt><dd>'+('نمایندهٔ سازمانی بدون نام' if unknown else 'سخنران کلیدی اعلام‌شده' if s['id']=='opening' else 'عضو معرفی‌شدهٔ پنل')+'</dd></dl></div></section>'
    if orglinks:body+='<section class="section"><h2>وابستگی‌های سازمانی در سند</h2><ul class="plainlist">'+orglinks+'</ul></section>'
    body+=f'<section class="section"><h2>نشست مرتبط</h2>{session_card(s,rel)}<p class="muted">موضوع داده‌شده، عنوان نشست است و نباید به عنوان موضوع یا موضع شخصی فرد تفسیر شود.</p></section><section class="section"><h2>سند مرجع</h2><div class="sourcebox card">{source_card(s,rel)}</div></section>'+notice
    page('people/'+p['id'],title,body,'people/',['اشخاص',title])
# Topics
topics=heading('محورهای موضوعی','طبقه‌بندی پژوهشی بر اساس عنوان نشست‌ها؛ بدون انتساب نظر فردی یا نتیجه‌گیری از سخنرانی‌های در دسترس نبود‌ه.')+'<section class="section"><h2>شش محور تخصصی</h2><div class="topicgrid">'
for s in sessions[1:]:
    topics+=f'<article class="card topic" id="{s["id"]}"><p class="meta">{esc(s["short"])}</p><h3><a href="../sessions/{s["id"]}/">{esc(s["title"])}</a></h3><p>{esc(s["analysis"])}</p><div class="topicnext"><strong>ارتباط موضوعی با پیش‌نویس ۱۴۰۵</strong><p>{esc(s["related_1405"])}</p></div><a href="../sessions/{s["id"]}/">پرونده و اشخاص مرتبط</a></article>'
topics+='</div></section><section class="section card detail" id="opening"><h2>افتتاحیه و سطح سیاست‌گذاری</h2><p>'+esc(sessions[0]['analysis'])+'</p><a href="../sessions/opening/">پروندهٔ افتتاحیه</a></section><section class="section card detail"><h2>جمع‌بندی تحلیلی</h2><p>ساختار دورهٔ دوم از حقوق و سازوکارهای درون‌سازمانی تا تعامل اجتماعی، محیط‌زیست، فناوری و منابع آب گسترده بود. این تفکیک، مسئولیت اجتماعی را در کنار حکمرانی و توسعهٔ پایدار قرار می‌دهد. از نظر ساختار برنامه، روز نخست امکان انتخاب میان دو محور موازی و روز دوم امکان پیگیری دو مسئلهٔ فنی را فراهم می‌کرد. برای شناخت دستاوردها، متن ارائه‌ها، گزارش پنل‌ها و بیانیه یا جمع‌بندی رسمی لازم است.</p></section>'+notice
page('topics','محورهای موضوعی',topics,'topics/',['موضوعات'])
# Organizations
organization=heading('شبکهٔ نهادها و سازمان‌ها','تفکیک نقش‌های معرفی‌شده در تصویر مرجع رسمی از وابستگی‌های سازمانیِ اشخاص؛ این دو لزوماً یک چیز نیستند.')
for role,title in [('برگزارکننده','برگزارکنندگان'),('حامی','حامیان'),('همراه','همراهان'),('other','نهادهای مرتبط از طریق اشخاص معرفی‌شده')]:
    organization+=f'<section class="section"><h2>{title}</h2><div class="orggrid">'
    for oid,(name,kind) in orgs.items():
        if (kind==role) or (role=='other' and kind not in ['برگزارکننده','حامی','همراه']):
            associated=[p for p in people if oid in p['affiliations']]
            associated_html=''.join(f'<li><a href="../people/{p["id"]}/">{esc(p["name"])}</a> · <a href="../sessions/{p["session"]}/">{esc(byid[p["session"]]["short"])}</a></li>' for p in associated)
            organization+=f'<article class="card org" id="{oid}">{logo(oid,"../")}<p class="meta">{esc(kind)}</p><h3>{esc(name)}</h3>'+ (f'<ul class="plainlist">{associated_html}</ul>' if associated_html else ('<p class="muted">نام دقیق نشان در تصویر موجود خوانا نیست و نیازمند تأیید است.</p>' if oid=='unknown-partner' else '<p class="muted">نمایندهٔ مشخصی به این عنوان در فهرست برنامه شناسایی نشده است.</p>'))+'</article>'
    organization+='</div></section>'
organization+=notice
page('organizations','شبکهٔ نهادها و سازمان‌ها',organization,'organizations/',['نهادها'])
# Images supplied by user are reference source records only, not visitor-facing poster galleries.
docs=heading('مستندات و روش ثبت','اطلاعات دورهٔ دوم از نه تصویر مرجع ارسالی استخراج، بازخوانی و به رکوردهای مستقل تبدیل شده است. تصاویر کامل به‌عنوان منبع کاری نگهداری می‌شوند، نه محتوای نمایش سایت.')+'<div class="sourcegrid">'
for source_id,title,url in [('cover','اطلاعات اصلی همایش','../'),*[(s['id'],s['title'],'../sessions/'+s['id']+'/') for s in sessions],('partners','برگزارکنندگان، حامیان و همراهان','../organizations/')]:
    docs+=f'<article class="card reference" id="{source_id}"><p class="meta">تصویر مرجع</p><h3>{esc(title)}</h3><a href="{url}">اطلاعات استخراج‌شده</a></article>'
docs+='</div><section class="section card detail"><h2>دادهٔ ساختاریافته</h2><p>فهرست رویداد، نشست‌ها، اشخاص، نقش‌ها و نهادها با شناسه‌های پایدار برای انتقال به سایت اصلی دبیرخانه.</p><div class="actions"><a class="btn" href="../archive-data.json" download>دریافت دادهٔ JSON</a></div></section>'+notice
page('documents','مستندات و روش ثبت',docs,'documents/',['مستندات'])
