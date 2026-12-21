# Coordinates and deterministic ImageMagick invocations only; no pixel editing in Python.
import pathlib,json,subprocess,argparse
parser=argparse.ArgumentParser(description='Extract actual portraits and logos from archive source images using ImageMagick.')
parser.add_argument('--archive',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parents[2]/'kerman-csr/1402')
p=parser.parse_args().archive
data=json.loads((p/'archive-data.json').read_text())
assets=p/'media'; (assets/'portraits').mkdir(parents=True,exist_ok=True);(assets/'logos').mkdir(exist_ok=True)
def run(args): subprocess.run(['magick',*map(str,args)],check=True,stdout=subprocess.DEVNULL)
for s in data['sessions']:
 for person in s['participants']:
  a=person['portrait']; c=a['c']; x=round(a['x']-c/2); y=round(a['y']-c/2)
  if person['id']=='amin-shoul-sirjani': y+=10
  if person['id']=='nafiseh-azad': y+=8
  target=assets/'portraits'/f"{person['id']}.webp"
  run([p/s['poster'],'-crop',f'{c}x{c}+{x}+{y}','+repage','-resize','192x192','-alpha','set','(','-size','192x192','xc:none','-fill','white','-draw','circle 96,96 96,1',')','-compose','DstIn','-composite','-quality','92',target])
# Independent physical crops; color key original pale blue only when safe; leave marks unredrawn.
logos={
 'payamema':('partners.webp','204x88+384+122'),
 'csr-commission':('partners.webp','231x199+64+45'),
 'golgohar':('partners.webp','143x80+478+397'),
 'goharzamin':('partners.webp','96x70+329+393'),
 'gohar-steel':('partners.webp','88x75+115+398'),
 'iran-chamber':('partners.webp','128x127+514+588'),
 'mine-house':('partners.webp','125x123+310+620'),
 'mining-commission':('partners.webp','134x130+76+580'),
 'social-excellence-foundation':('partners.webp','95x75+466+777'),
 'unknown-partner':('partners.webp','123x77+205+803'),
 'matma':('community.webp','116x116+39+661'),
 'edition-emblem':('cover.webp','427x414+166+74')
}
for name,(source,crop) in logos.items():
 src=p/source; target=assets/'logos'/f'{name}.webp'
 args=[src,'-crop',crop,'+repage']
 if source=='partners.webp':
  # color sampled from cropped image corner; retain non-background logo pixels.
  bg=subprocess.check_output(['magick',str(src),'-crop',crop,'+repage','-format','%[pixel:p{0,0}]','info:'],text=True).strip()
  args+=['-alpha','set','-fuzz','9%','-transparent',bg,'-trim','+repage']
 args+=['-resize','240x180','-gravity','center','-background','none','-extent','240x180','-quality','95',target]
 run(args)
run([assets/'portraits'/'matma-representative.webp','-gravity','center','-background','none','-extent','240x192',assets/'logos'/'matma.webp'])
print('Cropped',len(list((assets/'portraits').glob('*.webp'))),'source portraits/representative marks and',len(logos),'logos/emblems.')
