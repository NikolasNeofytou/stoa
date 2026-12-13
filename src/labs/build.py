#!/usr/bin/env python3
"""Build the generated labs: src/labs/<name>.js + common.js + engine.js + style.css -> <course>/labs/<name>-lab.html.
COMP-113 labs also get cs.js (code, stack, struct, grid helpers) and cs.css.
Then run tools/stoa_shell.py so they get the Stoa bar."""
import pathlib, subprocess, sys
here = pathlib.Path(__file__).resolve().parent
root = here.parent.parent
LABS = {  # source -> (course folder, output, title, search text)
    'sets.js': ('math-101', 'sets-lab.html', 'Sets lab', 'A tap-through sets lab: set expressions read off a Venn diagram, three-set inclusion-exclusion filled region by region, expressing sets with operations, and set identities proved law by law.'),
    'relations.js': ('math-101', 'relations-lab.html', 'Relations lab', 'A tap-through relations lab: a relation as pairs, matrix and digraph; classifying reflexive, symmetric, antisymmetric, transitive; closures in passes; predecessor tables and Hasse diagrams.'),
    'functions.js': ('math-101', 'functions-lab.html', 'Functions lab', 'A tap-through functions lab: arrow diagrams, injective and surjective with proofs and counterexamples, a rational bijection and its inverse, composition, and the pigeonhole principle.'),
    'recursion.js': ('comp-113', 'recursion-lab.html', 'Recursion · COMP-113', 'A tap-through recursion lab for C++: the call stack as glass frames going down and values coming back up, output before and after the call, Rev, the Fibonacci tree, recursion on a C-string, and spotting errors.'),
    'structs.js': ('comp-113', 'structs-lab.html', 'Structures · COMP-113', 'A tap-through C++ structures lab: copy on =, by value against by reference, dot or arrow, pointers to structs, searching an array of structs.'),
    'arrays2d.js': ('comp-113', 'arrays2d-lab.html', '2D arrays · COMP-113', 'A tap-through C++ two-dimensional arrays lab: initialising, where total = 0 sits, rows, columns and diagonals, passing to a function, a char grid up to a star.'),
}
CHAP = {}  # per-lab colour overrides (none: Agora uses one cobalt everywhere)
shell = (here / 'shell.html').read_text()
common, engine, style = (here / 'common.js').read_text(), (here / 'engine.js').read_text(), (here / 'style.css').read_text()
cs_js, cs_css = (here / 'cs.js').read_text(), (here / 'cs.css').read_text()
for src, (course, out, title, search) in LABS.items():
    if not (here / src).exists():
        continue
    cs = course == 'comp-113'
    page = (shell.replace('{{TITLE}}', title).replace('{{SEARCH}}', search).replace('{{STYLE}}', style + ('\n' + cs_css if cs else '')).replace('{{CHAP}}', CHAP.get(src, ''))
            .replace('{{SRC}}', src).replace('{{COMMON}}', common + ('\n' + cs_js if cs else '')).replace('{{LAB}}', (here / src).read_text())
            .replace('{{ENGINE}}', engine))
    dest = root / course / 'labs'
    dest.mkdir(parents=True, exist_ok=True)
    (dest / out).write_text(page)
    print('built', course + '/labs/' + out)
subprocess.run([sys.executable, str(root / 'tools' / 'stoa_shell.py')], check=True, stdout=subprocess.DEVNULL)
