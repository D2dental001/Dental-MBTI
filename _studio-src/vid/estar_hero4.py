# e-스타치과 메인 배너 영상 v4 (밝은 톤) — PC 1920x1080 / 모바일 720x1280
import numpy as np, subprocess, sys, os
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw, ImageFont, ImageOps
A = '/home/claude/dental-mbti/assets/hp-studio/estar/'
S = '/home/claude/hero2/src/'
FPS = 30; SCN = 4.6; XF = 1.0
MODE = sys.argv[1] if len(sys.argv) > 1 else 'pc'
W, H = (1920, 1080) if MODE == 'pc' else (720, 1280)
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc'
DOC_VIDEO = S + 'doctor.mp4'

def load(p): return ImageOps.exif_transpose(Image.open(p)).convert('RGB')

def tone(im, b=1.06, c=1.02, warm=True, sharp=True):
    """밝게: 그림자 살짝 띄우고 약간 따뜻하게, 비네팅 없음"""
    a = np.asarray(im, np.float32) / 255.
    a = 1 - (1 - a) ** 1.12            # 어두운 부분 리프트
    if warm: a = a * np.array([1.015, 1.0, 0.975], np.float32)
    im = Image.fromarray(np.clip(a * 255, 0, 255).astype('uint8'))
    im = ImageEnhance.Brightness(im).enhance(b); im = ImageEnhance.Contrast(im).enhance(c)
    if sharp: im = im.filter(ImageFilter.UnsharpMask(1.2, 40, 2))
    return im

def cover(im, fx=.5, fy=.5, scale=1.12):
    """프레임보다 12% 큰 캔버스로 잘라 둠 (천천히 줌하기 위해) — fx,fy: 피사체 중심"""
    cw, ch = int(W * scale), int(H * scale)
    k = max(cw / im.width, ch / im.height); w, h = int(im.width * k + .5), int(im.height * k + .5)
    im = im.resize((w, h), Image.LANCZOS)
    x = min(max(int(fx * w - cw / 2), 0), w - cw); y = min(max(int(fy * h - ch / 2), 0), h - ch)
    return im.crop((x, y, x + cw, y + ch))

def label(im, text):
    """'AI 생성 가상인물' 표시 (공정위 가상인물 표시 지침)"""
    d = ImageDraw.Draw(im); fs = int(H * (0.022 if MODE == 'pc' else 0.017))
    f = ImageFont.truetype(FONT, fs)
    tw = d.textlength(text, font=f); pad = fs * .55
    x = im.width - tw - pad * 2 - int(W * .035); y = int(H * .06)
    if MODE != 'pc': x = int(im.width - tw - pad * 2 - W * .05); y = int(H * .085)
    d.rounded_rectangle((x, y, x + tw + pad * 2, y + fs + pad * 1.4), radius=int(fs * .8), fill=(255, 255, 255, 200))
    d.text((x + pad, y + pad * .55), text, font=f, fill=(90, 74, 60))
    return im

# ── 장면 구성 ──
def still(path, fx=.5, fy=.5, z0=1.0, z1=1.07, lab=None, **t):
    im = tone(load(path), **t)
    if MODE != 'pc' and 'mfx' in t: pass
    c = cover(im, fx, fy)
    return ('still', c, z0, z1, lab)

# 모바일은 피사체 쪽으로 중심 이동
mf = (lambda pc, mo: pc if MODE == 'pc' else mo)
scenes = []
scenes.append(('video', DOC_VIDEO, mf(.5, .33)) if os.path.exists(DOC_VIDEO) else still(A + 'care.webp', mf(.5, .33), .45, 1.0, 1.08))
scenes.append(still(S + 'estar_hero_m1.png', mf(.5, .74), .4, 1.0, 1.06, lab='AI 생성 가상인물', b=1.02, sharp=False))
scenes.append(still(A + 'tourHall.webp', mf(.5, .55), .5, 1.06, 1.0, b=1.04))
scenes.append(('ba', A + 'hxSideB.webp', A + 'hxSideA.webp'))
scenes.append(still(A + 'tourAntique.webp', mf(.5, .45), .5, 1.0, 1.06, b=1.06))
scenes.append(still(S + 'estar_hero_m2.png', mf(.5, .72), .4, 1.06, 1.0, lab='AI 생성 가상인물', b=1.02, sharp=False))
scenes.append(still(A + 'lxPhl.webp', mf(.5, .45), .45, 1.0, 1.06, b=1.07))
scenes.append(still(S + 'estar_hero_m3.png', mf(.5, .78), .4, 1.0, 1.06, lab='AI 생성 가상인물', b=1.02, sharp=False))
scenes.append(still(A + 'tourEntry.webp', mf(.5, .3), .5, 1.06, 1.0, b=1.05))

# 전/후 장면: 밝은 아이보리 바탕 위 사진 카드, 가운데서 좌→우로 '치료 후'가 드러남
def ba_frames(pb, pa):
    bg = Image.new('RGB', (W, H), (246, 240, 231))
    B = tone(load(pb), b=1.04, warm=False); Aa = tone(load(pa), b=1.04, warm=False)
    cw = int(W * (.62 if MODE == 'pc' else .92)); ch = int(cw * B.height / B.width)
    B = B.resize((cw, ch), Image.LANCZOS); Aa = Aa.resize((cw, ch), Image.LANCZOS)
    x0, y0 = (W - cw) // 2, int(H * (.16 if MODE == 'pc' else .28))
    f = ImageFont.truetype(FONT, int(H * (.024 if MODE == 'pc' else .016)))
    def at(t):
        e = min(max((t - .3) / .45, 0), 1); e = e * e * (3 - 2 * e); sx = int(cw * e)
        im = bg.copy(); card = B.copy()
        if sx > 0: card.paste(Aa.crop((0, 0, sx, ch)), (0, 0))
        m = Image.new('L', (cw, ch), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, cw - 1, ch - 1), radius=int(H * .02), fill=255)
        im.paste(card, (x0, y0), m)
        d = ImageDraw.Draw(im)
        if 0 < sx < cw: d.line((x0 + sx, y0, x0 + sx, y0 + ch), fill=(255, 255, 255), width=4)
        d.text((x0, y0 + ch + int(H * .02)), '실제 치료 사례 · 치료 결과는 개인에 따라 차이가 있을 수 있습니다', font=f, fill=(120, 104, 88))
        tag = ImageFont.truetype(FONT, int(H * (.026 if MODE == 'pc' else .018)))
        d.text((x0 + 18, y0 + 14), 'Before' if e < .5 else 'After', font=tag, fill=(255, 255, 255), stroke_width=2, stroke_fill=(80, 64, 50))
        return np.asarray(im, np.float32)
    return at

def vid_reader(path, fx):
    """AI 영상 → 장면 길이에 맞춰 프레임 공급 (느리게 늘려서 사용)"""
    p = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=width,height,nb_read_frames', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip().split(',')
    vw, vh, n = int(p[0]), int(p[1]), int(p[2])
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, vh, vw, 3)
    cache = {}
    def at(t):
        i = min(int(t * min(len(fr) - 1, 132)), len(fr) - 1)
        if i not in cache:
            im = Image.fromarray(fr[i]); cw_, ch_ = im.size; im = im.crop((int(cw_*.03), int(ch_*.03), int(cw_*.97), int(ch_*.97)))
            im = tone(im, b=1.05, sharp=False)
            cache.clear(); cache[i] = np.asarray(cover(im, fx, .45, 1.0).resize((W, H), Image.LANCZOS), np.float32)
        return cache[i]
    return at

def still_at(c, z0, z1, lab=None):
    LB = None
    if lab:
        LB = label(Image.new('RGBA', (W, H), (0, 0, 0, 0)), lab)
        LA = np.asarray(LB, np.float32); LAa = LA[..., 3:4] / 255.; LAc = LA[..., :3]
    cw, ch = c.size
    def at(t):
        e = t * t * (3 - 2 * t); z = z0 + (z1 - z0) * e
        vw = (cw / 1.12) * 1.06 / z; vh = vw * H / W
        x0 = (cw - vw) / 2; y0 = (ch - vh) / 2
        fr = np.asarray(c.transform((W, H), Image.EXTENT, (x0, y0, x0 + vw, y0 + vh), Image.BICUBIC), np.float32)
        if LB is not None: fr = fr * (1 - LAa) + LAc * LAa
        return fr
    return at

fns = []
for s in scenes:
    if s[0] == 'still': fns.append(still_at(s[1], s[2], s[3], s[4]))
    elif s[0] == 'ba': fns.append(ba_frames(s[1], s[2]))
    else: fns.append(vid_reader(s[1], s[2]))

if os.environ.get('PREVIEW'):
    for i,fn in enumerate(fns): Image.fromarray(np.clip(fn(.75),0,255).astype(np.uint8)).save(f'/home/claude/hero2/pv_{MODE}_{i}.jpg',quality=80)
    sys.exit(0)
n = len(fns); per = int(SCN * FPS); xf = int(XF * FPS); step = per - xf; total = step * n
out = f'/home/claude/hero2/hero_{MODE}.mp4'
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                       '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23' if MODE == 'pc' else '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out + '.tmp.mp4'], stdin=subprocess.PIPE)
for f in range(total):
    i = f // step; lf = f - i * step
    a = fns[i](lf / per)
    if lf < xf:
        j = (i - 1) % n; b = fns[j]((step + lf) / per); k = lf / xf; k = k * k * (3 - 2 * k); a = a * k + b * (1 - k)
    o = np.clip(a, 0, 255).astype(np.uint8); ff.stdin.write(o.tobytes())
    if lf == step // 2: Image.fromarray(o).save(f'/home/claude/hero2/chk_{MODE}_{i}.jpg', quality=82)
    if f == step // 3 and MODE == 'pc': Image.fromarray(o).save('/home/claude/hero2/poster.jpg', quality=88)
ff.stdin.close(); rc = ff.wait()
if rc == 0: os.replace(out + '.tmp.mp4', out)
print('ffmpeg', rc, round(total / FPS, 1), 's', out)
