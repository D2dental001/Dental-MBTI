# e-스타치과 메인 배너 영상 v6 — 원장님 진료(AI영상) · 엑스레이 설명(AI영상) · 복도 · 진료(AI영상) · 실제 전후 10초
import numpy as np, subprocess, sys, os
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw, ImageFont, ImageOps
A = '/home/claude/dental-mbti/assets/hp-studio/estar/'
S = '/home/claude/hero2/src/'; BL = '/home/claude/hero2/blog/'
FPS = 30; XF = 1.0
MODE = sys.argv[1] if len(sys.argv) > 1 else 'pc'
PC = MODE == 'pc'
W, H = (1920, 1080) if PC else (720, 1280)
FONT_M = '/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc'
FONT_B = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'

def load(p): return ImageOps.exif_transpose(Image.open(p)).convert('RGB')

def tone(im, b=1.05, c=1.02, warm=True, sharp=True):
    a = np.asarray(im, np.float32) / 255.
    a = 1 - (1 - a) ** 1.10
    if warm: a = a * np.array([1.012, 1.0, 0.978], np.float32)
    im = Image.fromarray(np.clip(a * 255, 0, 255).astype('uint8'))
    im = ImageEnhance.Brightness(im).enhance(b); im = ImageEnhance.Contrast(im).enhance(c)
    if sharp: im = im.filter(ImageFilter.UnsharpMask(1.2, 40, 2))
    return im

def cover(im, fx=.5, fy=.5, w=None, h=None):
    w = w or W; h = h or H
    k = max(w / im.width, h / im.height); iw, ih = int(im.width * k + .5), int(im.height * k + .5)
    im = im.resize((iw, ih), Image.LANCZOS)
    x = min(max(int(fx * iw - w / 2), 0), iw - w); y = min(max(int(fy * ih - h / 2), 0), ih - h)
    return im.crop((x, y, x + w, y + h))

def still_at(path, fx, fy, z0, z1, **t):
    c = cover(tone(load(path), **t), fx, fy, int(W * 1.12), int(H * 1.12)); cw, ch = c.size
    def at(t):
        e = t * t * (3 - 2 * t); z = z0 + (z1 - z0) * e
        vw = (cw / 1.12) * 1.06 / z; vh = vw * H / W; x0 = (cw - vw) / 2; y0 = (ch - vh) / 2
        return np.asarray(c.transform((W, H), Image.EXTENT, (x0, y0, x0 + vw, y0 + vh), Image.BICUBIC), np.float32)
    return at

def vid_at(path, fx, fy, span_s, edge=.03, b=1.05):
    """AI 영상 → 장면 길이에 맞춰 앞부분 span_s초를 사용"""
    p = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip().split(',')
    vw, vh = int(p[0]), int(p[1]); num, den = p[2].split('/'); vfps = float(num) / float(den)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, vh, vw, 3); last = min(len(fr) - 1, int(span_s * vfps))
    cache = {}
    def at(t):
        i = min(int(t * last), len(fr) - 1)
        if i not in cache:
            im = Image.fromarray(fr[i]); w_, h_ = im.size
            im = im.crop((int(w_ * edge), int(h_ * edge), int(w_ * (1 - edge)), int(h_ * (1 - edge))))
            cache.clear(); cache[i] = np.asarray(cover(tone(im, b=b, sharp=False), fx, fy), np.float32)
        return cache[i]
    return at

# ── 실제 케이스 전/후 (10초): 치료 전 → 밀어내며 치료 후 → 나란히 비교 ──
def ba_at(pb, pa, dy=-3):
    bg = (246, 240, 231)
    B = load(pb); Aa = load(pa)
    C = Image.new('RGB', B.size, (0, 0, 0)); C.paste(Aa, (0, dy)); Aa = C          # 치아 정중선·절단연 맞춤
    B = tone(B, b=1.03, warm=False, sharp=False); Aa = tone(Aa, b=1.03, warm=False, sharp=False)
    fT = ImageFont.truetype(FONT_B, int(H * (.026 if PC else .02)))
    fS = ImageFont.truetype(FONT_M, int(H * (.0165 if PC else .0125)))
    def card(im, w):
        h = int(w * im.height / im.width); c = im.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.0, 35, 2))
        m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), radius=int(min(w, h) * .05), fill=255)
        return c, m
    def pill(d, x, y, text, dark):
        tw = d.textlength(text, font=fT); p = fT.size * .6
        d.rounded_rectangle((x, y, x + tw + p * 2, y + fT.size + p * 1.2), radius=int(fT.size), fill=(60, 48, 40) if dark else (201, 168, 118))
        d.text((x + p, y + p * .45), text, font=fT, fill=(255, 255, 255))
    cw = int(W * (.58 if PC else .9)); bigB, mB = card(B, cw); bigA, _ = card(Aa, cw); ch = bigB.height
    x0 = (W - cw) // 2; y0 = int(H * (.11 if PC else .13))
    sw = int(W * (.36 if PC else .84)); smB, smM = card(B, sw); smA, _ = card(Aa, sw); sh = smB.height
    note = '실제 치료 사례 · 치료 결과는 개인에 따라 차이가 있을 수 있습니다'
    def at(t):
        T = t * 10.0  # 초
        im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im)
        if T < 7.4:
            e = min(max((T - 3.0) / 1.8, 0), 1); e = e * e * (3 - 2 * e); sx = int(cw * e)
            z = 1 + .03 * min(T / 7.4, 1)
            cB = bigB.resize((int(cw * z), int(ch * z)), Image.BICUBIC).crop((int(cw * (z - 1) / 2), int(ch * (z - 1) / 2), int(cw * (z - 1) / 2) + cw, int(ch * (z - 1) / 2) + ch))
            cA = bigA.resize((int(cw * z), int(ch * z)), Image.BICUBIC).crop((int(cw * (z - 1) / 2), int(ch * (z - 1) / 2), int(cw * (z - 1) / 2) + cw, int(ch * (z - 1) / 2) + ch))
            c = cB.copy()
            if sx > 0: c.paste(cA.crop((0, 0, sx, ch)), (0, 0))
            im.paste(c, (x0, y0), mB)
            if 0 < sx < cw: d.line((x0 + sx, y0, x0 + sx, y0 + ch), fill=(255, 255, 255), width=5)
            pill(d, x0 + 22, y0 + 20, '치료 전' if e < .5 else '치료 후', e < .5)
            d.text((x0, y0 + ch + int(H * .018)), note, font=fS, fill=(120, 104, 88))
        else:
            k = min((T - 7.4) / .6, 1)
            if PC:
                gap = int(W * .02); xa = (W - sw * 2 - gap) // 2; xb = xa + sw + gap; ya = yb = int(H * .16)
            else:
                xa = xb = (W - sw) // 2; ya = int(H * .1); yb = ya + sh + int(H * .045)
            for (cc, xx, yy, lab, dark) in ((smB, xa, ya, '치료 전', True), (smA, xb, yb, '치료 후', False)):
                im.paste(cc, (xx, yy), smM); pill(d, xx + 16, yy + 14, lab, dark)
            d.text((xa, max(ya, yb) + sh + int(H * .016)), note, font=fS, fill=(120, 104, 88))
            if k < 1:  # 앞 장면에서 부드럽게 넘어가기
                prev = np.asarray(Image.new('RGB', (W, H), bg), np.float32)
                return np.asarray(im, np.float32) * k + prev * (1 - k) if False else np.asarray(im, np.float32) * k + np.asarray(last_big(), np.float32) * (1 - k)
        return np.asarray(im, np.float32)
    def last_big():
        im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im); im.paste(bigA, (x0, y0), mB); pill(d, x0 + 22, y0 + 20, '치료 후', False)
        d.text((x0, y0 + ch + int(H * .018)), note, font=fS, fill=(120, 104, 88)); return im
    return at

mf = (lambda pc, mo: pc if PC else mo)
# (함수, 길이초)
scenes = [
    (vid_at(S + 'doctor.mp4', mf(.5, .33), .45, 5.5), 5.0),
    (vid_at(S + 'xray.mp4', mf(.5, .42), .45, 6.5) if os.path.exists(S + 'xray.mp4') else still_at(S + 'xray.png', mf(.5, .42), .45, 1.0, 1.06), 5.4),
    (still_at(A + 'tourHall.webp', mf(.5, .55), .5, 1.06, 1.0, b=1.04), 4.4),
    (vid_at(S + 'treat.mp4', mf(.5, .62), .45, 6.5) if os.path.exists(S + 'treat.mp4') else still_at(S + 'treat.png', mf(.5, .62), .45, 1.0, 1.06), 5.4),
    (ba_at(BL + 'before.png', BL + 'after.png'), 10.0),
]

if os.environ.get('PREVIEW'):
    for i, (fn, d) in enumerate(scenes):
        for tt in ([.2, .45, .62, .9] if d >= 10 else [.6]):
            Image.fromarray(np.clip(fn(tt), 0, 255).astype(np.uint8)).save(f'/home/claude/hero2/pv4_{MODE}_{i}_{int(tt*100)}.jpg', quality=80)
    sys.exit(0)

xf = int(XF * FPS); lens = [int(d * FPS) for _, d in scenes]
starts = []; acc = 0
for L in lens: starts.append(acc); acc += L - xf
total = acc + xf  # 시작은 첫 장면 그대로, 반복 연결용 겹침은 영상 끝에
out = f'/home/claude/hero2/hero6_{MODE}.mp4'
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                       '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23' if PC else '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out + '.tmp.mp4'], stdin=subprocess.PIPE)
n = len(scenes); first = scenes[0][0](0.0)
for f in range(total):
    i = max(k for k in range(n) if starts[k] <= f); lf = f - starts[i]
    a = scenes[i][0](min(lf / lens[i], 1.0))
    if i > 0 and lf < xf:
        j = i - 1; b = scenes[j][0]((lens[j] - xf + lf) / lens[j]); k = lf / xf; k = k * k * (3 - 2 * k); a = a * k + b * (1 - k)
    if f >= acc:  # 영상 끝: 다음 반복의 첫 장면으로 부드럽게
        k = (f - acc + 1) / xf; k = k * k * (3 - 2 * k); a = a * (1 - k) + first * k
    o = np.clip(a, 0, 255).astype(np.uint8); ff.stdin.write(o.tobytes())
    if lf == lens[i] // 2: Image.fromarray(o).save(f'/home/claude/hero2/chk6_{MODE}_{i}.jpg', quality=82)
    if f == int(2.0 * FPS) and PC: Image.fromarray(o).save('/home/claude/hero2/poster6.jpg', quality=88)
    if f in (0, 15): Image.fromarray(o).save(f'/home/claude/hero2/start_{MODE}_{f}.jpg', quality=82)
ff.stdin.close(); rc = ff.wait()
if rc == 0: os.replace(out + '.tmp.mp4', out)
print('ffmpeg', rc, round(total / FPS, 1), 's', out)
