"""LONE KING, the card game by itself, checked (2026-12-24; deep16/cards.html, its rules deep16/cards-rules.js): each rule on a made table and sixty whole
games at each of the four (dev/cards-rules-checks.js), then the page plays the first table and the last to an end through its own cards and buttons
(cards.html?probe=<table>). Run alone: python dev/cards-probe.py -- ok or FAIL lines, exit 1 on a FAIL. It reads and writes no save."""
import html as H, json, os, re, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import bench16

bad = 0


def ok(b, t):
    global bad
    bad += 0 if b else 1
    print(('ok    ' if b else 'FAIL  ') + t)


def dom(path, query=''):
    prof = tempfile.mkdtemp(prefix='cards-probe-')
    try:
        p = subprocess.run([bench16.EDGE, '--headless=new', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files'] + bench16.EXTRA +
                           ['--user-data-dir=' + prof, '--virtual-time-budget=300000', '--dump-dom', 'file:///' + path.replace('\\', '/').lstrip('/') + query], capture_output=True, timeout=180)
        return p.stdout.decode('utf-8', 'replace')
    finally:
        shutil.rmtree(prof, ignore_errors=True)


def found(text):
    m = re.search(r'<pre id="probe">(.*?)</pre>', text, re.S)
    return json.loads(H.unescape(m.group(1))) if m else None


def main():
    d = tempfile.mkdtemp(prefix='cards-page-')
    try:
        src = [open(os.path.join(ROOT, *p), encoding='utf-8').read() for p in (('deep16', 'cards-rules.js'), ('dev', 'cards-rules-checks.js'))]
        page = os.path.join(d, 'c.html')
        with open(page, 'w', encoding='utf-8') as f:
            f.write('<!DOCTYPE html><meta charset="utf-8"><body><script>' + src[0] + '</script><script>' + src[1] + '</script><script>cardChecks(LoneKing).catch(function (e) { return ["FAIL  " + e.stack]; })'
                    '.then(function (r) { var p = document.createElement("pre"); p.id = "probe"; p.textContent = JSON.stringify(r); document.body.appendChild(p); });</script>')
        r = found(dom(page))
    finally:
        shutil.rmtree(d, ignore_errors=True)
    if r is None: ok(False, 'no result from the rules\' checks')
    for line in r or []: ok(line.startswith('ok'), line[6:])
    sys.path.insert(0, os.path.join(ROOT, 'tools')); stamp = __import__('importlib').import_module('deep16-build').stamp_hash
    tags = re.findall(r'<script src="([^"?]+)\?v=([0-9a-f]+)"', open(os.path.join(ROOT, 'deep16', 'cards.html'), encoding='utf-8').read())
    ok(len(tags) == 2 and all(stamp(os.path.join(ROOT, 'deep16', s)) == v for s, v in tags), 'the page\'s two scripts stamped with their own bytes (else run tools/deep16-build.py): %s' % tags)
    for t in (0, 3):
        r = found(dom(os.path.join(ROOT, 'deep16', 'cards.html'), '?probe=%d' % t))
        ok(bool(r) and not r['errs'], 'the page plays table %d to an end by its own buttons: %s' % (t + 1, r if r else 'no result'))
        if r: ok(r['open'] == (2 if t == 0 and r['won'] else 1), 'a table opens only when the one before it is won')
    print('cards-probe: ' + ('RED, %d' % bad if bad else 'GREEN'))
    sys.exit(1 if bad else 0)


if __name__ == '__main__': main()
