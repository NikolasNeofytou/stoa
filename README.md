# Stoa

UNIC study tools in one site: https://nikolasneofytou.github.io/stoa/

- `math-101/`: Discrete maths. Tap-through drills plus Diakrita's step-by-step animations (`diakrita.html` is the build of the private `diakrita` repo).
- `ece-100/hodos/`: Hodos, circuits step by step (the build of the private `hodos` repo).
- `math-195/riemann/`: Calculus I. Riemann sums becoming the integral, played and scrubbed live (the build of the private `kinema` repo, `spike/`, dressed in the plate look by a style block at the end of its head).

Plain static files, no build step. House rules: light theme only, as little text as possible.

## Tools

- `python3 tools/stoa_shell.py`: adds the shared Stoa bar (Stoa › course › page) and head tags to the pages listed in it. Run it after copying in a fresh build of Diakrita, Hodos or a lab. Diakrita comes from its `dist/local.html` (the one with the phone viewport), not `dist/index.html`.
- `node tools/check.mjs`: every page on a phone, no script errors, no sideways scroll, no broken local links. Runs on every push (`.github/workflows/check.yml`).
- `python3 src/labs/build.py`: builds the Sets, Relations and Functions labs from `src/labs/` (one engine, one style, one file of activities per lab) into `math-101/labs/`, then reapplies the shell. `node src/labs/test.cjs` taps through every activity (set `KATEX_DIR` to a local KaTeX `dist/` if cdnjs is blocked).
