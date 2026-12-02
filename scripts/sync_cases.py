#!/usr/bin/env python3
"""
ILLUMINATE 케이스북 자동 갱신 스크립트

하는 일
  1) 디투덴탈 홈페이지(https://www.d2dental.co.kr/case)의 케이스 목록을 읽는다.
  2) 제목·설명 글에서 증상(벌어진치아 / 파절치아 / 변색치아 / 배열·형태 치아성형)을 자동 분류한다.
  3) casebook/cases.json 을 만든다. (내용이 바뀐 경우에만 파일을 갱신한다)

안전장치
  - 홈페이지를 못 읽거나 케이스가 10건 미만으로 읽히면 아무것도 바꾸지 않고 오류로 끝낸다.
    (기존 케이스북이 빈 화면이 되는 것을 막기 위함)

수동 보정
  - scripts/casebook_overrides.json 에 케이스 ID별로 tags / title / hide 를 적어두면 자동 분류보다 우선한다.
"""
import html, json, os, re, sys, urllib.request
from datetime import datetime, timezone, timedelta
from urllib.parse import urljoin

SOURCE = "https://www.d2dental.co.kr/case"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "casebook", "cases.json")
OVERRIDES = os.path.join(ROOT, "scripts", "casebook_overrides.json")

TAG_GAP, TAG_FRACTURE, TAG_DISCOLOR, TAG_SHAPE = "벌어진치아", "파절치아", "변색치아", "배열·형태"
ORDER = [TAG_GAP, TAG_FRACTURE, TAG_DISCOLOR, TAG_SHAPE]

RULES = {
    TAG_GAP: r"벌어|다이아스테마|diastema|치간\s*간격(?!이\s*부족)|간격\s*및|치간\s*사이가\s*넓|치간이\s*넓|틈",
    TAG_FRACTURE: r"파절|깨진|깨짐|부러",
    TAG_DISCOLOR: r"변색|색상|쉐이드|셰이드|노랗|누런|검은|검게|테트라|BL\d|착색",
    TAG_SHAPE: r"형태|배열|성형|스마일\s*라인|왜소|돌출|부정교합|교정|나비치아|뚱뚱|짧고|돌아간",
}

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (D2-casebook-sync)"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read().decode("utf-8", "replace")

def clean(s):
    s = re.sub(r"<[^>]+>", "", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()

def display_title(raw):
    t = re.sub(r"\b[A-Z]\s*치과\s*", "", raw)               # 치과 이니셜 제거
    t = re.sub(r"시술\s*사례|시술사례|사례", "", t).strip(" -·")
    age = re.search(r"(\d{2}대|\d{2}세)", raw)
    sex = re.search(r"(남성|여성)", raw)
    foreign = "외국인 " if "외국인" in raw else ""
    if age or sex:
        base = (foreign + (age.group(1) + " " if age else "") + (sex.group(1) if sex else "")).strip()
        extra = re.sub(r"(\d{2}대|\d{2}세|남성|여성|외국인)", "", t).strip(" -·")
        return (base + (" · " + extra if extra else "")).strip()
    return t

def classify(text):
    return [tag for tag in ORDER if re.search(RULES[tag], text)]

def classify_case(raw_title, desc, reason):
    """내원 사유(reason)와 제목에 적힌 증상을 우선으로 하고, 거기서 못 찾으면 시술 설명(desc)에서 찾는다."""
    tags = classify(raw_title + " " + reason)
    return tags or classify(desc)

def parse(page):
    cases = []
    for it in re.findall(r"<li><article>(.*?)</article></li>", page, re.S):
        if "${" in it:                       # 페이지 안의 템플릿 조각은 건너뜀
            continue
        m = re.search(r"<h3>(.*?)</h3>", it, re.S)
        imgs = re.findall(r'<img[^>]*src="([^"]+)"', it)
        if not m or len(imgs) < 2:
            continue
        ps = [clean(p) for p in re.findall(r"<p>(.*?)</p>", it, re.S)]
        raw = clean(m.group(1))
        desc = ps[0] if ps else ""
        reason = ps[1] if len(ps) > 1 else ""
        before, after = urljoin(SOURCE, imgs[0]), urljoin(SOURCE, imgs[1])
        cid = re.sub(r"\.\w+$", "", before.split("/")[-1])
        cid = re.sub(r"_front_before$", "", cid)
        title = display_title(raw)
        tags = classify_case(raw, desc, reason)
        if title in ("", "사례", "시술 사례", "시술사례"):
            title = (tags[0] if tags else "심미 복원") + " 케이스"
        cases.append({
            "id": cid,
            "title": title,
            "desc": desc,
            "reason": reason,
            "before": before,
            "after": after,
            "tags": tags,
        })
    return cases

def main():
    try:
        page = fetch(SOURCE)
        cases = parse(page)
    except Exception as e:
        print("홈페이지를 읽지 못했습니다:", e); sys.exit(1)
    if len(cases) < 10:
        print(f"케이스가 {len(cases)}건만 읽혀 중단합니다(기존 파일 유지)."); sys.exit(1)

    ov = {}
    if os.path.exists(OVERRIDES):
        ov = json.load(open(OVERRIDES, encoding="utf-8"))
    final = []
    for c in cases:
        o = ov.get(c["id"], {})
        if o.get("hide"):
            continue
        for k in ("title", "tags", "desc", "reason"):
            if k in o:
                c[k] = o[k]
        final.append(c)

    kst = timezone(timedelta(hours=9))
    new = {"source": SOURCE, "count": len(final), "cases": final}
    old = {}
    if os.path.exists(OUT):
        try: old = json.load(open(OUT, encoding="utf-8"))
        except Exception: old = {}
    if {k: old.get(k) for k in ("source", "count", "cases")} == new:
        print("변경 없음 — 파일을 갱신하지 않았습니다."); return
    new["updated"] = datetime.now(kst).strftime("%Y-%m-%d")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(new, f, ensure_ascii=False, indent=1)
    print(f"케이스 {len(final)}건 저장:", OUT)

if __name__ == "__main__":
    main()
