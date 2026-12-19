"""One bench mode (or several) by name, its checks printed a line each: python dev/mode.py <mode> [<mode> ...]  -- exits 1 on a FAIL, an error or no checks.
(the road seat road-1219, 12-19: `python dev/check.py <mode>` runs the quick gate, not the mode named)"""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bench16
bad = 0
for mode in sys.argv[1:]:
    r = bench16.run({'mode': mode})
    try: d = json.loads(r) if isinstance(r, str) else r
    except Exception: d = None
    if not isinstance(d, dict): print(mode, 'NO RESULT', str(r)[:400]); bad += 1; continue
    cs = d.get('checks') or []; er = d.get('errors') or []
    fails = [c for c in cs if not str(c).startswith('ok')]
    print('%s: %d checks, %d FAIL, %d errors' % (mode, len(cs), len(fails), len(er)))
    for c in fails: print('  ', str(c)[:900])
    for e in er: print('   ERROR', str(e)[:600])
    if '-v' in os.environ.get('MODE_V', ''):
        for c in cs: print('  ', str(c)[:400])
    if fails or er or not cs: bad += 1
sys.exit(1 if bad else 0)
