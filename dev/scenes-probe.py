"""The scene simulator plays (2026-11-25, scenes-1125; deep16/scenes.html, Griz 11-24: "Can we do an html - scene simulator - that does these dialogs for
rapid review without having to load into the game ..."). Opens deep16/scenes.html?probe in headless Chromium (bench16.browser(), a fresh profile, from file:// as
the other probes do) and reads what it wrote: the game's own scripts loaded with no error; every row of the REVIEW shelf and a scene of each kind staged, its
`picks` clicked, its words said, `expect` in them and `mark` among the marks at their backs (the supper's gossip by thread and depth, the renown greeting by band,
the council's line, Doran's first supper home, Winters keeping his ring); none broke; and the browser's own storage holding nothing of the game's -- the page
saves nothing to a save (only its notes draft, deep16.scenes.*). Since 12-02 (scenes-1202) the PLAY-THROUGH too (deep16/scenes.html#play): three people of three
places clicked from a preset's state, a choice taken, the flag the talk sets seen set in the bar, the second-time talk, a flag turned off by hand, N and a note SAVEd
in its own file's shape -- the save's text captured by the page, never a real download.
  python dev/scenes-probe.py          the REVIEW shelf and the kinds (about 30 s; in the full gate since 11-25, his "15-17, sure")
  python dev/scenes-probe.py all      every scene on the front page staged to its first choice (several minutes)"""
import os, re, sys, json, subprocess, tempfile, shutil, html as H
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import bench16

bad, n = [], [0]
def ok(c, what):
    n[0] += 1; print(('ok   ' if c else 'FAIL ') + what)
    if not c: bad.append(what)

def play_checks(pl):
    # THE PLAY-THROUGH (deep16/scenes.html#play, deep16/scenes-play.js; 2026-12-02, the seat scenes-1202, his "select the flags at the top, then click the NPC to
    # simulate a play-through version of the conversation - with a N, notes that does like the main menu notes but is its own file"): three people of three places,
    # each from a preset's state -- clicked in WHO IS HERE, a choice taken, the flag the talk sets SET in the bar and ringed, clicked again for the second-time talk,
    # then N, a note typed and SAVE in its own file's shape (the save captured by the page, never a real download: the lanes desk, 12-02)
    ok(bool(pl) and bool(pl.get('runs')), 'the play-through ran (the page has deep16/scenes-play.js and clicked it through)')
    if not pl or not pl.get('runs'): return
    ok(len(pl['runs']) >= 3 and len(set(x['place'] for x in pl['runs'])) >= 3, 'three people of three places: ' + ', '.join('%s at %s' % (x['id'], x['place']) for x in pl['runs']))
    ok(pl.get('flagsKnown', 0) >= 150 and pl.get('groups', 0) >= 8 and pl.get('stories', 0) >= 4, 'the flags bar lists what the scene code reads: %s flags, %s places, %s storylines' % (pl.get('flagsKnown'), pl.get('groups'), pl.get('stories')))
    for x in pl['runs']:
        tag = 'the play-through, %s at %s: ' % (x['id'], x['place'])
        if x.get('error'): ok(False, tag + 'it broke: ' + x['error']); continue
        ok(x.get('cast') and x.get('inCast'), tag + 'staged and %s in WHO IS HERE' % x.get('talk') + ('' if x.get('inCast') else ' (the cast: %s)' % ', '.join(x.get('castList') or [])))
        if not x.get('inCast'): continue
        ok(x.get('cast1') and x.get('lines1', 0) > 0, tag + 'clicked, the talk said %d lines and came back to the cast' % x.get('lines1', 0))
        ok(x.get('flagInBar') and x.get('flagRinged'), tag + 'the talk set %s and the bar shows it set (set by the talk: %s)' % (x.get('flagSet', '') or '', ', '.join(x.get('setByTalk') or []) or 'nothing'))
        ok(x.get('cast2') and x.get('differs'), tag + 'clicked again, the second-time talk: ' + ' / '.join(x.get('second') or [])[:140])
        if 'unsetAgain' in x: ok(x.get('unsetOff') and x.get('unsetAgain'), tag + 'the flag turned off in the bar by hand: the place staged again and the first-time talk back')
        f = x.get('file') or {}
        ok(x.get('noteOpen') and f.get('kind') == 'scene-notes' and re.match(r'^scene-notes-\d{4}-\d\d-\d\d-\d{4}Z\.json$', f.get('name') or '') and f.get('stampRead') and f.get('npc') and f.get('hasLine') and f.get('flagInState'),
           tag + 'N, a note, SAVE: %s, the stamp %s' % (f.get('name'), (f.get('stamp') or 'missing')[:120]))
    ok(sum(x.get('picked', 0) for x in pl['runs']) >= 1, 'a choice taken by its button in the play-through (%d)' % sum(x.get('picked', 0) for x in pl['runs']))

def main():
    every = len(sys.argv) > 1 and sys.argv[1] == 'all'
    prof = os.path.join(tempfile.gettempdir(), 'scenes-probe-%d' % os.getpid())
    url = 'file:///' + os.path.join(ROOT, 'deep16', 'scenes.html').replace('\\', '/') + ('?probe=all' if every else '?probe')
    try:
        p = subprocess.run([bench16.EDGE, '--headless=new', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files'] + bench16.EXTRA +
                           ['--user-data-dir=' + prof, '--virtual-time-budget=%d' % (3600000 if every else 600000), '--dump-dom', url], capture_output=True, timeout=1500 if every else 300)
    finally:
        shutil.rmtree(prof, ignore_errors=True)
    dom = p.stdout.decode('utf-8', 'replace')
    m = re.search(r'SCENES (\{.*?\})</pre>', dom, re.S)
    ok(bool(m), 'the page wrote its probe (scenes.html?probe%s)' % ('=all' if every else '') + ('' if m else ': ' + re.sub(r'\s+', ' ', dom[-300:])))
    if not m: return
    r = json.loads(H.unescape(m.group(1)))
    ok(not r['loadErrors'], 'the game\'s own scripts loaded with no error' + ('' if not r['loadErrors'] else ': ' + '; '.join(r['loadErrors'])))
    ok(r['scenes'] >= 100, 'the front page lists the game\'s scenes (%d)' % r['scenes'])
    ok(r['code'] >= 2000 and r['series'] >= 500, 'the marks have their tables: %d strings of the scene files, %d series lines' % (r['code'], r['series']))
    # the REVIEW shelf (deep16/scenes-review.js, one row a line; RULED 11-25, his "15-17, sure"): its rows well formed, and every one on the page and played below
    import importlib.util
    spec = importlib.util.spec_from_file_location('scenes_review', os.path.join(ROOT, 'tools', 'scenes-review.py')); SR = importlib.util.module_from_spec(spec); spec.loader.exec_module(SR)
    shelf, sbad = [rid for _, rid, _ in SR.rows()], SR.problems()
    ok(not sbad, 'the REVIEW shelf\'s rows are one a line, each an r- id, a title and a stage (%d rows)%s' % (len(shelf), '' if not sbad else ': ' + '; '.join(sbad)))
    ran = [x['id'] for x in r['runs']]
    ok(sorted(r.get('review') or []) == sorted(shelf) and all(i in ran for i in shelf), 'the page holds every row of the shelf and the probe played each' +
       ('' if sorted(r.get('review') or []) == sorted(shelf) else ': the page has %s, the file %s' % (', '.join(r.get('review') or []) or 'none', ', '.join(shelf))))
    for x in r['runs']:
        why = []
        if x.get('broke'): why.append('it broke')
        if not x.get('lines'): why.append('nothing said')
        if x.get('end') == 'timeout': why.append('it never came to a choice')
        if str(x.get('end', '')).startswith('no '): why.append(x['end'])
        if x.get('expect') is False: why.append('the words expected were not said')
        if x.get('mark') is False: why.append('the mark expected was not at any line\'s back')
        ok(not why and x.get('ok'), '%s: %d lines, %s%s' % (x['id'], x.get('lines', 0), x.get('end'), '' if not why else ' -- ' + '; '.join(why)))
    if not every: play_checks(r.get('play'))
    ok(not r['storage']['gameKeysOutside'], 'the browser\'s storage holds nothing of the game\'s (%s)' % (', '.join(r['storage']['browser']) or 'empty'))
    if r.get('unreached'): print('     not reachable here (THE WORLD\'s walk): ' + '; '.join(r['unreached']))

if __name__ == '__main__':
    main()
    print('%s  %d checks, %d failed' % ('GREEN' if not bad else 'RED', n[0], len(bad)))
    sys.exit(1 if bad else 0)
