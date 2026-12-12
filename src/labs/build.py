#!/usr/bin/env python3
"""Build the generated labs: src/labs/<name>.js + common.js + engine.js + style.css -> math-101/labs/<name>-lab.html.
Then run tools/stoa_shell.py so they get the Stoa bar."""
import pathlib, subprocess, sys
here = pathlib.Path(__file__).resolve().parent
root = here.parent.parent
LABS = {  # source -> (output, title, search text)
    'sets.js': ('sets-lab.html', 'Sets lab', 'A tap-through sets lab: set expressions read off a Venn diagram, three-set inclusion-exclusion filled region by region, expressing sets with operations, and set identities proved law by law.'),
    'relations.js': ('relations-lab.html', 'Relations lab', 'A tap-through relations lab: a relation as pairs, matrix and digraph; classifying reflexive, symmetric, antisymmetric, transitive; closures in passes; predecessor tables and Hasse diagrams.'),
    'functions.js': ('functions-lab.html', 'Functions lab', 'A tap-through functions lab: arrow diagrams, injective and surjective with proofs and counterexamples, a rational bijection and its inverse, composition, and the pigeonhole principle.'),
}
CHAP = {'sets.js': '--chap:#FFB4A2;--acc:#F0654A', 'relations.js': '--chap:#9EE6CF;--acc:#1FA67F', 'functions.js': '--chap:#FFE08A;--acc:#C98A00'}  # chapter colours, same as the hub
shell = (here / 'shell.html').read_text()
common, engine, style = (here / 'common.js').read_text(), (here / 'engine.js').read_text(), (here / 'style.css').read_text()
for src, (out, title, search) in LABS.items():
    if not (here / src).exists():
        continue
    page = (shell.replace('{{TITLE}}', title).replace('{{SEARCH}}', search).replace('{{STYLE}}', style).replace('{{CHAP}}', CHAP.get(src, ''))
            .replace('{{SRC}}', src).replace('{{COMMON}}', common).replace('{{LAB}}', (here / src).read_text())
            .replace('{{ENGINE}}', engine))
    (root / 'math-101' / 'labs' / out).write_text(page)
    print('built', out)
subprocess.run([sys.executable, str(root / 'tools' / 'stoa_shell.py')], check=True, stdout=subprocess.DEVNULL)
