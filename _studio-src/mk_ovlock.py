# ov-case2(디투덴탈 원본) → e-스타 ovCase2 / ovCase2Lk 생성. 좌상단만 BEFORE, 나머지 3칸 AFTER(락)
from PIL import Image, ImageDraw, ImageFilter, ImageFont
S='/home/claude/d2dental/public/img/stm/ov-case2.webp'; D='/home/claude/dental-mbti/assets/hp-studio/estar/'
src=Image.open(S).convert('RGB')
F='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
f1=ImageFont.truetype(F,60,index=1); f2=ImageFont.truetype(F,40,index=1)
cols=[(85,1185),(1213,2315)]; rows=[(52,785),(813,1548)]
badges={(1,0):(1237,76,1414,145),(0,1):(110,837,287,906),(1,1):(1237,837,1414,906)}
def pill(sz):
  w,h=sz; sc=4; m=Image.new('L',(w*sc,h*sc),0); ImageDraw.Draw(m).rounded_rectangle([0,0,w*sc-1,h*sc-1],radius=h*sc//2,fill=255); return m.resize(sz,Image.LANCZOS)
out=src.copy()
for (c,r),bb in badges.items():
  x0,x1=cols[c]; y0,y1=rows[r]
  pan=src.crop((x0,y0,x1,y1)).filter(ImageFilter.GaussianBlur(24))
  pan=Image.blend(pan,Image.new('RGB',pan.size,(24,19,16)),0.42)
  mk=Image.new('L',pan.size,0);ImageDraw.Draw(mk).rounded_rectangle([0,0,pan.size[0]-1,pan.size[1]-1],radius=22,fill=255)
  out.paste(pan,(x0,y0),mk)
  b=src.crop(bb); out.paste(b,bb[:2],pill(b.size))
  d=ImageDraw.Draw(out); cx=(x0+x1)//2; cy=(y0+y1)//2
  lw,lh=56,46; ly=cy-150
  d.rounded_rectangle([cx-lw//2,ly,cx+lw//2,ly+lh],radius=8,outline='white',width=7)
  d.arc([cx-18,ly-42,cx+18,ly+6],180,360,fill='white',width=7)
  d.line([cx-18,ly-18,cx-18,ly],fill='white',width=7);d.line([cx+18,ly-18,cx+18,ly],fill='white',width=7)
  d.ellipse([cx-6,ly+14,cx+6,ly+26],fill='white')
  t='시술 후 사진은 회원 전용입니다'; tw=d.textlength(t,font=f1); d.text((cx-tw/2,cy-60),t,font=f1,fill='white')
  t2='카카오톡 채널 추가 후 공개'; tw2=d.textlength(t2,font=f2); pw=tw2+80
  d.rounded_rectangle([cx-pw/2,cy+40,cx+pw/2,cy+120],radius=40,fill=(254,229,0)); d.text((cx-tw2/2,cy+50),t2,font=f2,fill=(30,25,20))
out.resize((1500,1000),Image.LANCZOS).save(D+'ovFixLk.webp','WEBP',quality=88)
src.resize((1500,1000),Image.LANCZOS).save(D+'ovFix.webp','WEBP',quality=88)
out.crop((0,780,1250,1600)).resize((625,410)).save('/tmp/ovfix/lk_bl.png')
