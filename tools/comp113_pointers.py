#!/usr/bin/env python3
"""COMP-113 Pointers lab: the Pointer Plate (university repo, comp-113 .../midterm/pointer-plate-b-alt.html) dressed for Stoa.

  python3 tools/comp113_pointers.py SRC     ->  comp-113/labs/pointers-lab.html, then the Stoa shell

The engine, the plates and the Write-it prompts are untouched. This script only
  1. wraps the fragment in a full page (doctype, head, body) so the Stoa bar can sit at the top,
  2. swaps the Caslon "plate" look for the Agora house style (white, ink, cobalt, Inter, glass boxes, light only),
  3. rewords the personal bits ("you missed on 30 Nov", "your mock", "your confusions file") for classmates.
Every replacement must match once or more, or the script stops: a new build that moved a sentence is caught here.
"""
import pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "comp-113" / "labs" / "pointers-lab.html"

AGORA = r"""
/* Stoa · Agora (13 Dec 2026): white, ink #111, cobalt #1F4FE0, crimson for a wrong answer, hairlines, Inter, square corners.
   Memory boxes are glass panes: a white-to-cobalt gradient and a soft cobalt shadow. Light only. */
:root,:root[data-theme="dark"]{color-scheme:light;--bg:#fff;--surface:#F5F7FD;--fg:#111;--muted:#777;--blue:#1F4FE0;--tint:#E3EAFD;--line:#E3E3E3;--bad:#C8102E;
 --font-body:Inter,system-ui,sans-serif;--font-display:Inter,system-ui,sans-serif;--font-mono:ui-monospace,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){color-scheme:light;--bg:#fff;--surface:#F5F7FD;--fg:#111;--muted:#777;--blue:#1F4FE0;--tint:#E3EAFD;--line:#E3E3E3}}
*{border-radius:0}
body{margin:0;padding:0;font-weight:500;overflow-x:clip}
.page{padding:22px max(18px,env(safe-area-inset-right,0px)) 64px max(18px,env(safe-area-inset-left,0px));gap:28px}
h1,h2,h3{font-family:Inter,system-ui,sans-serif;letter-spacing:-.02em}
h1{font-weight:900;font-size:clamp(44px,8vw,72px);line-height:.92;letter-spacing:-.055em}
h1::after{content:".";color:var(--blue)}
h2,h3{font-weight:800}
.eyebrow{font:700 13px Inter,system-ui,sans-serif;letter-spacing:0;text-transform:none;color:var(--muted)}
.lede{color:var(--muted);font-weight:600;font-size:16px}
.key{border-block:0;border-top:1px solid var(--fg);border-bottom:1px solid var(--line)}
.key dt{font-weight:800}
.tab{border:1px solid var(--line);font-family:Inter,system-ui,sans-serif;font-weight:700}
.tab .n{font:900 13px Inter,system-ui,sans-serif;letter-spacing:-.02em;color:var(--muted)}
.tab .flag{font-style:normal;font-weight:700;color:var(--blue)}
.tab[aria-pressed="true"]{background:var(--fg);color:#fff;border-color:var(--fg);box-shadow:none}
.tab[aria-pressed="true"] .n,.tab[aria-pressed="true"] .flag{color:#fff}
.code{border:0;background:#F6F6F6;border-left:3px solid var(--fg)}
.code .ln.on{background:var(--tint);box-shadow:inset 3px 0 0 var(--blue)}
.note{border:0;border-top:1px solid var(--fg);padding:12px 0}
.note .say{font-style:normal}
.opt{border:2px solid var(--fg);font-weight:700}
.opt:hover{background:#F5F5F5}
.link{color:var(--blue);font-weight:700}
.chip{border-width:2px}
.chip.no{border-color:var(--bad);color:var(--bad)}
/* the plate of memory, glass */
.plate{border:0;outline:0;margin:0;border-top:1px solid var(--fg);border-bottom:1px solid var(--line);
 background:radial-gradient(120% 90% at 20% 0%,#F7F9FF 0,#fff 60%)}
.grp{border:1px dashed #B9C6EE}
.grp .gl,.box .nm,.box .tag,.empty{font-style:normal}
.box{border:1.5px solid var(--fg);background:linear-gradient(180deg,#fff 0,#EEF2FD 100%);box-shadow:0 2px 5px rgba(31,79,224,.16),inset 0 1px 0 #fff}
.box .nm{background:rgba(255,255,255,.7);border-bottom:1px solid rgba(31,79,224,.15);font-weight:600}
.cell.ptr .box{border:2px solid var(--blue);background:linear-gradient(180deg,#fff 0,#DCE5FB 100%);box-shadow:0 2px 6px rgba(31,79,224,.28),inset 0 1px 0 #fff}
.bytes{background:rgba(255,255,255,.55);border-top:1px solid rgba(31,79,224,.15)}
.by{border-left:1px solid rgba(31,79,224,.12)}
.by.tgt{background:var(--blue);color:#fff}
.cell.hi .box{box-shadow:0 0 0 3px var(--tint),0 0 0 4.5px var(--blue),0 4px 10px rgba(31,79,224,.25)}
.cell.freed .box,.cell.wrong .box{background:repeating-linear-gradient(135deg,#fff 0 5px,#F2F2F2 5px 6px);box-shadow:none}
.cell.wrong .box{border-color:var(--bad)}
.pflag{font-weight:800}
.arrow text{font-family:Inter,system-ui,sans-serif;font-style:normal;font-weight:700}
.arrow .hd,.arrow .dot{filter:drop-shadow(0 1px 1.5px rgba(31,79,224,.35))}
/* controls */
.btn,.mode,.vbtn{border:2px solid var(--fg);font-family:Inter,system-ui,sans-serif;font-weight:700}
.btn.go{background:var(--blue);border-color:var(--blue);color:#fff;font-weight:800}
.btn[disabled],.mode[disabled]{background:#F6F6F6;border-color:var(--line);color:var(--muted)}
.mode{margin-left:-2px}.vbtn{margin-left:-2px}
.mode[aria-pressed="true"]{background:var(--blue);border-color:var(--blue);color:#fff}
.vbtn[aria-pressed="true"]{background:var(--fg);border-color:var(--fg);color:#fff;box-shadow:none}
.rib{border-top:1px solid var(--fg)}
.rs::before{font-family:Inter,system-ui,sans-serif;font-weight:800;border-width:1.5px}
.rs .r{font-weight:800}
.rs .w{font-style:normal}
.entry input{border:2px solid var(--fg)}
.slip{border:0;border-left:4px solid var(--bad);background:#FFF6F7}
.slip .kicker{color:var(--bad)}
.slip .sn{font-weight:800}
.slip .src{font-style:normal}
.strip{border-block:0;border-top:1px solid var(--fg);border-bottom:1px solid var(--line)}
.strip .nums b{font-weight:900;letter-spacing:-.03em}
.srcline{font-style:normal}
.hint{border:0;border-left:4px solid var(--blue);background:#F5F7FD}
.checks label{border:1px solid var(--line)}
.checks label.on{border-color:var(--blue);background:var(--tint)}
.timer{font-weight:800}
th{font-style:normal;font-weight:800;font-size:12px;color:var(--muted);border-bottom:1px solid var(--fg)}
td:first-child{color:var(--blue)}
footer{font-size:13px}
"""

TEXT = [
    # header and footer
    ('<p class="eyebrow">COMP-113 · Midterm, Wednesday 2 December, 18:00, B113</p>', '<p class="eyebrow">COMP-113 · Lectures 5–7</p>'),
    ('<h1>The Pointer Plate</h1>', '<h1>Pointers</h1>'),
    (re.compile(r'<p class="lede">Nine short programs from your midterm list.*?</p>', re.S),
     '<p class="lede">Nine short programs drawn as boxes and arrows. Watch a line run, predict it, or take your turn: tap the box each arrow points at and type what changes.</p>'),
    (re.compile(r'<footer class="narrow">.*?</footer>', re.S),
     '<footer class="narrow">Student-made, from the COMP-113 slides and labs (Lectures 5–7) and the class mock paper. Check against the lecture notes.</footer>'),
    ('<title>The Pointer Plate</title>', '<title>Pointers · COMP-113 · Varro</title>'),
    ('Eleven functions from your own sheet and mock:', 'Eleven functions from the exercise sheet and the mock paper:'),
    # the plates
    ("flag: 'missed 30 Nov'", "flag: 'often missed'"),
    ("flag: 'from your paper'", "flag: 'mock paper'"),
    ("title: 'Your mock, Q7(a)'", "title: 'Q7(a): two arrows in an array'"),
    ("title: 'Your mock, Q6(c): reverseCopy'", "title: 'Q6(c): reverseCopy'"),
    ('<dt>The italic name at the top</dt>', '<dt>The name at the top</dt>'),
    ('A blue double-edged box is a pointer', 'A cobalt box is a pointer'),
    ("This is Q5 from your diagnostic. ", ""),
    ("Q4 from your diagnostic. ", ""),
    ("The fragment from question 7(a) of your mock, line for line. Your key says it prints", "The fragment from question 7(a) of the mock paper, line for line. The key says it prints"),
    ("The function you were asked to write in question 6(c), run on", "The function question 6(c) of the mock paper asks for, run on"),
    ("This is question 6(a)i of your mock.", "This is question 6(a)i of the mock paper."),
    (re.compile(r"src: 'Your confusions file[^']*'"), "src: 'A common slip'"),
    # Write it
    ("'Your diagnostic, Q6 ·", "'Diagnostic Q6 ·"),
    ("'Your diagnostic drill ·", "'Drill ·"),
    (" · your slip of 4 Nov'", "'"),
    ('"Written for this page in your style. Your key has no code for it: the diagnostic question was asked in chat."', '"Written for this page."'),
    ('"Written for this page in the shape of your slide-40 swap (your session 4 notes, `sort2`). Your key has no code for it."', '"Written for this page in the shape of the swap on Lecture 6, slide 40."'),
    ('"The function printed in your mock, with the one line your key adds:', '"The function printed in the mock paper, with the one line the key adds:'),
    ('"Your key, word for word.', '"The answer key, word for word.'),
    ("'The task · from your notes, not on the sheet' : 'The task · your paper, word for word'", "'The task · from the notes' : 'The task · word for word from the sheet'"),
    ("'Copy this into your confusions file yourself. The page never writes to it. It names the box'", "'Copy it into your own notes. The page never sends it anywhere. It names the box'"),
    ("'Slip text in the format of the confusions file'", "'Slip text for your notes'"),
    # fonts: Inter comes with the Stoa shell; code uses the system monospace
    (re.compile(r"fl\.href = 'https://fonts\.googleapis\.com/css2\?family=Courier\+Prime[^']*'"),
     "fl.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800;900&display=swap'"),
]

# opened on one plate (from the COMP-113 hub): start at the plate, not at the key above it
JUMP = "\n<script>addEventListener('load',function(){if(/^#plate-[2-9]/.test(location.hash)){var t=document.getElementById('tabs');if(t)t.scrollIntoView({block:'start'})}})</script>"

LEFT = re.compile(r"(?i)\byour (mock|key|diagnostic|confusions|session|slide|midterm list|own sheet)\b|missed on 30|30 Nov|from your paper")


def build(src):
    s = pathlib.Path(src).read_text(encoding="utf-8").replace("\r\n", "\n")
    for old, new in TEXT:
        if isinstance(old, re.Pattern):
            s, n = old.subn(new, s)
        else:
            n = s.count(old); s = s.replace(old, new)
        if not n:
            sys.exit(f"comp113_pointers: not found in the source, check the new build: {old if isinstance(old, str) else old.pattern}")
    # the Agora look goes after the plate's own styles
    i = s.index("</style>")
    s = s[:i] + AGORA + s[i:]
    # a full page: head up to the end of the styles, then the body
    j = s.index("</style>") + len("</style>")
    head, body = s[:j], s[j:]
    page = ('<!DOCTYPE html>\n<html lang="en" data-theme="light"><head><meta charset="utf-8">\n'
            '<meta name="description" content="Pointers drawn as boxes and arrows: watch a line run, predict it, then tap the box each arrow points at.">\n'
            + head + "\n</head><body>" + body.rstrip() + JUMP + "\n</body></html>\n")
    # anything personal still showing in the page's own words (the script's comments are not shown)
    shown = re.sub(r"/\*.*?\*/|//[^\n]*", "", page, flags=re.S)
    m = LEFT.search(shown)
    if m:
        sys.exit(f"comp113_pointers: personal wording left: {shown[max(0, m.start() - 60):m.end() + 40]!r}")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(page, encoding="utf-8")
    print("built", OUT.relative_to(ROOT))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    build(sys.argv[1])
    subprocess.run([sys.executable, str(ROOT / "tools" / "stoa_shell.py")], check=True, stdout=subprocess.DEVNULL)
