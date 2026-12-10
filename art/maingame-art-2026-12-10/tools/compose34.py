from PIL import Image, ImageDraw, ImageFont
FONT='/home/claude/mickyy212/starsoverign2/SovereignPixel.ttf'
F=lambda s: ImageFont.truetype(FONT,s)
BG=(16,22,43); GOLD=(255,209,102); MUT=(143,152,184); ICE=(143,211,255)
def card(title,before,after,note,bl='BEFORE (today)',al='AFTER (proposal)'):
  pad=14;head=40;W=before.width+after.width+pad*3;H=head+24+max(before.height,after.height)+pad+26
  c=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(c);d.text((pad,10),title,font=F(20),fill=GOLD)
  d.text((pad,head),bl,font=F(14),fill=MUT);c.paste(before,(pad,head+22))
  x=pad*2+before.width;d.text((x,head),al,font=F(14),fill=ICE);c.paste(after,(x,head+22))
  d.text((pad,H-24),note,font=F(13),fill=MUT);return c
L=lambda n:Image.open('raw/'+n+'.png').convert('RGB')
card('3 · Faction emblems (fixed: nothing clipped)',L('emp_before'),L('emp_after'),
 'Real empire screen. Emblem sits beside the description, inside the card.').save('out/03_emblems_v2.png')
fr=[card('4 · Buildings: the ones the game has',L('bld_before'),L(f'bld_after{f}'),
 'Same buttons as the Systems planet panel. Each building gets its own pixel tile.') for f in range(4)]
fr[0].save('out/04_buildings_v2.gif',save_all=True,append_images=fr[1:],duration=350,loop=0)
print(fr[0].size)
