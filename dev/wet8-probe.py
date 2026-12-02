"""THE SETTLING, the 8-bit half (09-30b): dev/bench8.py's page with dev/wet8-probe.js in place of bench8.js.
  python dev/wet8-probe.py"""
import os, re, sys, json, subprocess, tempfile, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bench8


def main():
    built = bench8.build_page() # (a page of its own each run, and this probe's own too: two gates at once collided on fixed names -- 10-06)
    page = open(built, encoding='utf-8').read().replace('<script src="bench8.js"></script>', '<script src="wet8-probe.js"></script>')
    os.remove(built)
    out = os.path.join(HERE, 'wet8-probe-%d.html' % os.getpid())
    open(out, 'w', encoding='utf-8').write(page)
    prof = os.path.join(tempfile.gettempdir(), 'wet8-probe-edge-%d' % os.getpid())
    url = 'file:///' + out.replace('\\', '/') # (the 8-bit's own Wet: the only Wet in the first game since 10-20 -- the roam and its ?noroam are gone, the first game lane)
    try:
        p = subprocess.run([bench8.EDGE, '--headless=new', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files'] + bench8.EXTRA + ['--user-data-dir=' + prof, '--dump-dom', url], capture_output=True, timeout=300)
        shutil.rmtree(prof, ignore_errors=True)  # (its headless profile, once read: these left one a run in temp, ~4,000 folders and 510 MB by 12-02 -- the todo 6's lead of 10-08)
    finally:
        os.remove(out)
    dom = p.stdout.decode('utf-8', 'replace')
    import html as H
    m = re.search(r'WET8 (\{.*?\})\s*</pre>', dom, re.S)
    if not m:
        print('no result', re.findall(r'LOADERR ([^<]*)', dom)[:5] or dom[-600:])
        return
    r = json.loads(H.unescape(m.group(1)))
    for c in r['checks']:
        print(('ok   ' if c[1] else 'FAIL ') + c[0])
    print('errors:', r['errors'])
    print('%d/%d' % (sum(1 for c in r['checks'] if c[1]), len(r['checks'])))


if __name__ == '__main__':
    main()
