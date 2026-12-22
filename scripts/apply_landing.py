"""라이브 신청 페이지(자동 생성 결과)를 /apply 에 얹기.

쓰는 법: python scripts/apply_landing.py "<영상기법판>\\결과_최종_1안"
제목·선물이 정해지면 영상기법판에서 만들기.py 를 다시 돌린 뒤 이 파일도 한 번 더 실행하면 됩니다.

하는 일
1. 페이지에 실제로 쓰인 그림·글꼴만 public/apply-live/ 로 복사(그림 이름은 번호로)
2. 시안용 모형 창과 완료 화면 예시를 빼고, 버튼을 실제 카카오 로그인(/api/kakao/login)으로 바꿈
3. 결과를 src/lib/apply/landing.ts 로 저장(/apply 가 이 글자를 그대로 내보냄)
시안 모양이 바뀌어 바꿀 곳을 못 찾으면 멈춥니다(모형 창이 남은 채 열리는 일 막기).
"""
import json
import re
import shutil
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def swap(html, pattern, new, label):
    html, n = re.subn(pattern, lambda _: new, html, flags=re.S)
    if n != 1:
        sys.exit(f"멈춤: 「{label}」 자리를 {n}곳 찾음(1곳이어야 함). 시안 모양이 바뀌었는지 확인해 주세요.")
    return html


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1])
    html = (src / "index.html").read_text(encoding="utf-8").replace("\r\n", "\n")

    # 시안용 조각 빼기
    html = swap(html, r"<!-- 시안용: 실제 카카오 로그인[^>]*-->\s*<dialog class=\"mock\".*?</dialog>\n?", "", "모형 창")
    html = swap(html, r"  <div class=\"phone\">.*?\n  </div>\n(?=  <dl class=\"info\">)", "", "완료 화면 예시")
    html = swap(html, r"  // 신청 흐름\(시안\).*?(?=\}\n</script>)", "", "시안용 동작")
    html = swap(html, r" · 시안이라 로그인은 안 돼요", "", "시안 안내 글")
    html = swap(html, r"<meta name=\"claude:search\"[^>]*>\n?", "", "시안 설명")
    html = swap(html, r"<title>.*?</title>", "<title>1월 4일 록코치 무료 라이브 신청</title>", "탭 제목")
    # 실제 로그인 버튼
    m = re.search(r"<button class=\"kk\" id=\"kk\" type=\"button\">(.*?)</button>", html, re.S)
    if not m:
        sys.exit("멈춤: 카카오 로그인 버튼을 못 찾음")
    html = html.replace(m[0], f'<!--알림--><a class="kk" id="kk" href="/api/kakao/login">{m[1]}</a>')
    html = html.replace("</style>", ".bar a.kk{text-decoration:none}.bar .err{margin:0 0 8px;padding:10px 12px;border-radius:10px;background:#fff4d6;color:#5a3a00;font-size:16px;line-height:1.4}body:has(.err) .done{padding-bottom:270px!important}\n</style>", 1)
    if re.search(r"시안|모형", re.sub(r"<!--.*?-->|/\*.*?\*/|^\s*//.*?$", "", html, flags=re.S | re.M)):
        sys.exit("멈춤: 「시안」이나 「모형」 글자가 화면에 남아 있음")

    # 쓰인 재료만 복사
    out = ROOT / "public" / "apply-live"
    out.mkdir(parents=True, exist_ok=True)
    names = {}
    for ref in sorted(set(re.findall(r"재료/[^\"')\s]+", html)), key=len, reverse=True):
        f = src / urllib.parse.unquote(ref)
        names[ref] = f.name if f.name.isascii() and f.suffix == ".ttf" else f"{len(names) + 1:02d}{f.suffix.lower()}"  # 글꼴 이름은 완료 화면도 쓰므로 그대로
        shutil.copyfile(f, out / names[ref])
        html = html.replace(ref, f"/apply-live/{names[ref]}")

    (ROOT / "src" / "lib" / "apply" / "landing.ts").write_text(
        "// 자동 생성 파일 — 직접 고치지 말 것. scripts/apply_landing.py 로 다시 만듦.\n"
        f"export const LANDING_HTML = {json.dumps(html, ensure_ascii=False)};\n",
        encoding="utf-8", newline="\n",
    )
    blanks = re.findall(r"\[공란[^\]]*\]", html)
    print(f"완료: 재료 {len(names)}개, 글자 {len(html):,}자, 빈칸 {len(blanks)}곳 {blanks}")


main()
