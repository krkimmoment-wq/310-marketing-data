"""라이브 신청 페이지(신청 페이지 스레드의 최종 html)를 /apply 에 얹기.

쓰는 법: python scripts/apply_landing.py "<원본.html 과 재료 폴더가 든 폴더>"
페이지가 바뀌면 새 원본.html 로 한 번 더 실행하면 됩니다.

하는 일
1. 페이지에 실제로 쓰인 그림·영상·글꼴만 public/apply-page/ 로 복사(이름은 번호로)
2. 신청 버튼(data-kakao)을 실제 카카오 로그인(/api/kakao/login)으로 잇고, 시안 안내 글을 뺌
3. 결과를 src/lib/apply/landing.ts 로 저장(/apply 가 이 글자를 그대로 내보냄)
시안 모양이 바뀌어 바꿀 곳을 못 찾으면 멈춥니다(눌러도 신청이 안 되는 페이지가 열리는 일 막기).
"""
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# 로그인이 안 됐을 때 뜨는 알림. 카카오에서 돌아오면 페이지 맨 위라서 화면 위쪽에 붙여 둠(신청 버튼을 가리지 않게), 8초 뒤 사라짐
ERR_CSS = "<style>.err{position:fixed;z-index:9;left:50%;top:16px;transform:translateX(-50%);width:min(90%,420px);margin:0;padding:18px 20px;border-radius:14px;background:#14234d;color:#fff;font-weight:700;font-size:19px;line-height:1.5;text-align:center;animation:err-off 0s 8s forwards}@keyframes err-off{to{visibility:hidden}}</style>\n"


def swap(html, pattern, new, label):
    html, n = re.subn(pattern, lambda _: new, html, flags=re.S)
    if n != 1:
        sys.exit(f"멈춤: 「{label}」 자리를 {n}곳 찾음(1곳이어야 함). 시안 모양이 바뀌었는지 확인해 주세요.")
    return html


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1])
    html = (src / "원본.html").read_text(encoding="utf-8").replace("\r\n", "\n")

    html = swap(html, r'<div class="toast"[^>]*></div>\n?', "", "시안 안내 자리")
    html = swap(html, r"  var toast=document\.querySelector\('\.toast'\),t;\n", "", "시안 안내 변수")
    html = swap(
        html,
        r"    b\.addEventListener\('click',function\(\)\{\n      toast\..*?\n    \}\);\n",
        "    b.addEventListener('click',function(){location.href='/api/kakao/login'});\n",
        "버튼 동작",
    )
    html = swap(html, r"</head>", ERR_CSS + "</head>", "머리글 끝")
    html = swap(html, r"<body>", "<body>\n<!--알림-->", "본문 시작")
    if re.search(r"시안|모형", re.sub(r"<!--.*?-->|/\*.*?\*/", "", html, flags=re.S)):
        sys.exit("멈춤: 「시안」이나 「모형」 글자가 화면에 남아 있음")
    buttons = len(re.findall(r"<button[^>]*\bdata-kakao\b", html))
    if not buttons:
        sys.exit("멈춤: 신청 버튼(data-kakao)이 하나도 없음")

    # 쓰인 재료만 복사
    out = ROOT / "public" / "apply-page"
    out.mkdir(parents=True, exist_ok=True)
    refs = sorted(set(re.findall(r"재료/[^\"')\s]+", html)))
    for i, ref in enumerate(refs, 1):
        name = f"{i:02d}{Path(ref).suffix.lower()}"
        shutil.copyfile(src / ref, out / name)
        html = re.sub(re.escape(ref) + r"(?=[\"')\s])", f"/apply-page/{name}", html)

    (ROOT / "src" / "lib" / "apply" / "landing.ts").write_text(
        "// 자동 생성 파일 — 직접 고치지 말 것. scripts/apply_landing.py 로 다시 만듦.\n"
        f"export const LANDING_HTML = {json.dumps(html, ensure_ascii=False)};\n",
        encoding="utf-8", newline="\n",
    )
    blanks = re.findall(r"\[공란[^\]]*\]", html)
    print(f"완료: 신청 버튼 {buttons}개, 재료 {len(refs)}개, 글자 {len(html):,}자, 빈칸 {len(blanks)}곳 {blanks}")


main()
