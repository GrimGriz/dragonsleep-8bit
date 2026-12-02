"""The pages' own text, before any browser: a merge's leftovers and a script loaded twice (10-08).

898b215 left a lone '=======' line in deep16/index.html and js/ui.js listed twice; the page drew the marker as text and ran ui.js twice,
and every gate stayed GREEN through eight pushes (found by the GreyFang window, fixed in e223c5b). This reads both pages and every
script they load (js/ and deep16/js/): a conflict marker line (<<<<<<<, =======, >>>>>>>) is a FAIL, and in a page a script named twice
(its ?v= stamp aside) or one that is not on disk. Run alone: python dev/pages-probe.py -- it prints ok or FAIL lines and exits 1 on a FAIL.
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ['index.html', 'deep16/index.html']
MARK = re.compile(r'^(<{7}|={7}|>{7})(\s|$)')


def main():
    bad = []
    for page in PAGES:
        path = os.path.join(ROOT, page)
        text = open(path, encoding='utf-8').read()
        for n, line in enumerate(text.splitlines(), 1):
            if MARK.match(line):
                bad.append('%s:%d a merge marker line: %r' % (page, n, line[:40]))
        srcs = [s.split('?')[0] for s in re.findall(r'<script src="([^"]+)"', text)]
        seen = set()
        for s in srcs:
            if s in seen:
                bad.append('%s: %s loaded twice' % (page, s))
            seen.add(s)
            if not re.match(r'^(https?:)?//', s) and not os.path.exists(os.path.normpath(os.path.join(os.path.dirname(path), s))):
                bad.append('%s: %s is not on disk' % (page, s))
        print('ok   %s: %d scripts, no marker line, none twice' % (page, len(srcs)) if not any(b.startswith(page) for b in bad) else 'FAIL %s' % page)
    # a script on disk the page never loads (10-08: a rebase that took the upstream page dropped js/flight-ai.js's tag, and the room ran without it -- the bench
    # caught it RED, this catches it first). js/eyes.js is situations.html's (and the one gallery's, from deep16/index.html), not the 8-bit page's
    # (since the freeze, 10-31: the root page is the first game's and loads first/js; js/ is the shared five and the eyes, every one deep16/index.html's)
    NOT_LOADED_OK = {}
    for page, d in [('index.html', 'first/js'), ('deep16/index.html', 'deep16/js'), ('deep16/index.html', 'js')]:
        text = open(os.path.join(ROOT, page), encoding='utf-8').read()
        srcs = set(s.split('?')[0] for s in re.findall(r'<script src="([^"]+)"', text))
        rel = os.path.relpath(os.path.join(ROOT, d), os.path.dirname(os.path.join(ROOT, page))).replace('\\', '/')
        for fn in sorted(os.listdir(os.path.join(ROOT, d))):
            if fn.endswith('.js') and rel + '/' + fn not in srcs and rel + '/' + fn not in NOT_LOADED_OK.get(page, []):
                bad.append('%s never loads %s/%s' % (page, rel, fn))
    for d in ['first/js', 'js', 'deep16/js']:
        for fn in sorted(os.listdir(os.path.join(ROOT, d))):
            if not fn.endswith('.js'):
                continue
            for n, line in enumerate(open(os.path.join(ROOT, d, fn), encoding='utf-8', errors='replace').read().splitlines(), 1):
                if MARK.match(line):
                    bad.append('%s/%s:%d a merge marker line' % (d, fn, n))
    # each ?v= stamp is its file's own hash (12-02, the gate-health seat): 7316122 left the 8-bit's js/world.js stamp stale (10-14) and
    # 7dbec58 deep16's js/eyes.js (10-15), both behind a GREEN gate, and a player's browser kept the old script. The hash is the build's
    # own (tools/deep16-build.py stamp_hash; tools/compile.py --first stamps the first game's page by the same sum).
    import importlib.util
    spec = importlib.util.spec_from_file_location('deep16_build', os.path.join(ROOT, 'tools', 'deep16-build.py'))
    build = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(build)
    for page in PAGES:
        path = os.path.join(ROOT, page)
        stamps = re.findall(r'<script src="([^"?]+)\?v=([0-9a-f]+)"', open(path, encoding='utf-8').read())
        stale = 0
        for src, v in stamps:
            p = os.path.normpath(os.path.join(os.path.dirname(path), src))
            if re.match(r'^(https?:)?//', src) or not os.path.exists(p):
                continue
            h = build.stamp_hash(p)
            if h != v:
                stale += 1
                bad.append('%s: %s stamped ?v=%s, its bytes are %s -- run %s' % (page, src, v, h, 'python tools/compile.py --first' if page == 'index.html' else 'python tools/deep16-build.py'))
        if not stale:
            print('ok   %s: %d stamps, each its file\'s own hash' % (page, len(stamps)))
    for b in bad:
        print('FAIL ' + b)
    if not bad:
        print('ok   no merge marker in first/js/, js/ or deep16/js/')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
