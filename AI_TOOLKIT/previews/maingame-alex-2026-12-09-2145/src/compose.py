from PIL import Image, ImageDraw, ImageFont
import json
FONT='/home/claude/readonly/StarSoverign2/SovereignPixel.ttf'
F=lambda s: ImageFont.truetype(FONT,s)
BG=(16,22,43,255); PANEL=(10,16,32,255); GOLD=(255,209,102); MUT=(143,152,184); ICE=(143,211,255)
def ld(n): return Image.open(f'raw/{n}.png').convert('RGBA')
def up(im,s): return im.resize((im.width*s,im.height*s),Image.NEAREST)
def card(title,before,after,note=None,stack=False,blabel='BEFORE (today)',alabel='AFTER (proposal)'):
  pad=14; head=40
  if stack:
    W=max(before.width,after.width)+pad*2; H=head+24+before.height+pad+24+after.height+pad+(26 if note else 0)
  else:
    W=before.width+after.width+pad*3; H=head+24+max(before.height,after.height)+pad+(26 if note else 0)
  c=Image.new('RGBA',(W,H),BG); d=ImageDraw.Draw(c)
  d.text((pad,10),title,font=F(20),fill=GOLD)
  if stack:
    d.text((pad,head),blabel,font=F(14),fill=MUT); c.alpha_composite(before,(pad,head+22))
    y=head+22+before.height+pad; d.text((pad,y),alabel,font=F(14),fill=ICE); c.alpha_composite(after,(pad,y+22))
  else:
    d.text((pad,head),blabel,font=F(14),fill=MUT); c.alpha_composite(before,(pad,head+22))
    x=pad*2+before.width; d.text((x,head),alabel,font=F(14),fill=ICE); c.alpha_composite(after,(x,head+22))
  if note: d.text((pad,H-24),note,font=F(13),fill=MUT)
  return c
def box(im,w=None,h=None,col=PANEL):
  w=w or im.width+16; h=h or im.height+16; b=Image.new('RGBA',(w,h),col); b.alpha_composite(im,((w-im.width)//2,(h-im.height)//2)); return b
def labels(im,names,cell,s=13,col=MUT):
  out=Image.new('RGBA',(im.width,im.height+20),(0,0,0,0)); out.alpha_composite(im,(0,0)); d=ImageDraw.Draw(out)
  for i,n in enumerate(names):
    w=d.textlength(n,font=F(s)); d.text((cell*i+cell/2-w/2+ (im.width-cell*len(names))/2,im.height+3),n,font=F(s),fill=col)
  return out
def gif(frames,path,ms): 
  fr=[f.convert('RGB') for f in frames]; fr[0].save(path,save_all=True,append_images=fr[1:],duration=ms,loop=0)
names=json.load(open('raw/names.json'))
# 1 ships
b=box(up(ld('ships_b'),5),w=360,h=200)
fr=[]
for f in (0,1):
  a=up(ld(f'ships_a{f}'),5); a2=Image.new('RGBA',(a.width,a.height+0),(0,0,0,0)); a2.alpha_composite(a,(0,0))
  d=ImageDraw.Draw(a2)
  for (t,x,y) in [('Vorrani',40,0),('Celest',200,0),('Kethari',40,65),('Thal',200,65)]: d.text((x,y),t,font=F(12),fill=MUT)
  fr.append(card('1 · Ships: one per empire',b,box(a2,w=360,h=200),note='Today every empire flies the same ship, recoloured. Engines flicker.'))
gif(fr,'out/01_ships.gif',260)
# 2 planets
b=box(up(ld('planet_b'),6),w=220,h=220)
gif([card('2 · Planets: colony worlds',b,box(up(ld(f'planet_a{f}'),6),w=220,h=220),note='Night side shows city lights; a station orbits.') for f in range(8)],'out/02_planets.gif',180)
# 3 emblems
s3=Image.open('shots/s3.png').convert('RGBA'); cards=s3.crop((15,50,385,465))
aft=cards.copy()
for k,y in [('vorrani',100),('celest',232),('kethari',366)]:
  e=up(ld('emb_'+k),2); bg=Image.new('RGBA',(e.width+6,e.height+6),(0,0,0,0)); aft.alpha_composite(e,(318,y))
row=Image.new('RGBA',(370,90),PANEL); d=ImageDraw.Draw(row)
for i,k in enumerate(['vorrani','celest','kethari','thal','unmade']):
  e=up(ld('emb_'+k),3); row.alpha_composite(e,(12+i*72,6)); w=d.textlength(k.capitalize(),font=F(12)); d.text((12+i*72+25-w/2,62),k.capitalize(),font=F(12),fill=MUT)
a=Image.new('RGBA',(370,aft.height+100),BG); a.alpha_composite(aft,(0,0)); a.alpha_composite(row,(0,aft.height+10))
card('3 · Faction emblems',cards,a,note='Today the empire cards have names only.').convert('RGB').save('out/03_emblems.png')
# 4 buildings
b=box(up(ld('planet_b'),4),w=150,h=180)
gif([card('4 · Buildings: colony tile kit',b,box(up(ld(f'build_a{f}'),4)),note='Dome · spire · shipyard · shield pylon · lance battery',blabel='BEFORE (planet only)') for f in range(4)],'out/04_buildings.gif',350)
# 5 resources
bt=Image.new('RGBA',(380,120),PANEL); d=ImageDraw.Draw(bt)
for i,n in enumerate(names['res']): d.text((14+(i%3)*120,14+(i//3)*34),n,font=F(15),fill=(232,236,255))
ai=labels(up(ld('res_a'),4),names['res'],40,s=10)
card('5 · Resource icons',bt,box(ai),stack=True,blabel='BEFORE (words only)',note='7x7 icons, same format as your stat icons.').convert('RGB').save('out/05_resources.png')
# 6 tech
bt=Image.new('RGBA',(300,120),PANEL); d=ImageDraw.Draw(bt)
for i,n in enumerate(['Gunnery drills  Lv 3','Hull plating  Lv 2','Siege engineers  Lv 1','Evasive maneuvers  Lv 2']): d.text((14,12+i*26),n,font=F(15),fill=(232,236,255))
ti=labels(up(ld('tech_a'),5),names['tech'],80,s=12)
card('6 · Tech / upgrade icons',bt,box(ti),blabel='BEFORE (text)',note='Bars under each icon show the level.').convert('RGB').save('out/06_tech.png')
# 7 explosions
fr=[]
for i in list(range(10))+[9,9,9]:
  bb=box(up(ld(f'boom_b{min(i,9)}'),2),w=200,h=200) if i<10 else box(up(ld('boom_b9'),2),w=200,h=200)
  aa=box(up(ld(f'boom_a{min(i,9)}'),4),w=200,h=200)
  fr.append(card('7 · Explosions',bb,aa,note='Flash, fireball, sparks, then smoke.'))
gif(fr,'out/07_explosions.gif',110)
# 9 ui
card('9 · UI: choice buttons',ld('ui_b'),ld('ui_a'),note='Notched pixel corners, bevel, gold arrows, hazard stripe on risky picks.').convert('RGB').save('out/09_ui.png')
# 10 background
st=Image.open('shots/start.png').convert('RGBA').crop((0,300,400,580))
gif([card('10 · Space background',st,up(ld(f'bg_a{f}'),2),stack=True,note='Drifting starfield in 3 depths, twinkles, slow nebula.') for f in range(16)],'out/10_background.gif',140)
print('ok')
