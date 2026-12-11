"""dev/: his play-records/ tidied after a desk's parse -- the Pocket DM's saves left where he loads them from, what a desk has read or folded
moved under processed/, and a copy whose every item sits unchanged in a later or fuller file of its kind collapsed into processed/redundant/.
NOTHING IS DELETED, and a file this cannot place is listed and left.

2026-12-11, Griz to the lanes desk: "Please Orient - you're a special session lanes desk to parse the latest from play-records and manage a
seat that collapses redundant saves i play records afterward. Separate from pocket-DM player saves in a 'processed' folder (leave the saves,
folder the processed)"; asked whether the redundant copies are moved or deleted, "1 - moving is fine"; asked whether his hex map EXPORTs and
the browser-storage backups stay, "2 - keep, just moving the ones we process" (the records-tidy seat tidy-1211).

    python dev/records-tidy.py plan [--stamp STAMP] [--files] [--tsv FILE]
        the dry run: what would move where and why, counts by group and kind, and every file it cannot place. STAMP (UTC, as records.py
        takes one): every record saved at or before it counts as read -- the desk gives the newest save its parse took in.
    python dev/records-tidy.py move --stamp STAMP
        the same, done: each file moved (never over another), and a line for it in processed/MANIFEST.tsv. Run it again later and only
        what is new moves; a processed copy that a newer save has made redundant moves on into redundant/.
    python dev/records-tidy.py where NAME
        a name a lane or PATCHLOG points at (play-records/<NAME>) -> where it lies now
    python dev/records-tidy.py selftest
        a made-up folder in the temp dir, tidied: records.py's fights and a SINCE by file name the same after, nothing lost, the clears and
        a changed verdict kept out of redundant/, a second run moves nothing (the full gate runs it: dev/check.py ALL_SCRIPTS)

THE GROUPS (a file's kind is its name's head, as records.py's kind() reads it):
  SAVES, stay -- what he loads back into the game: pocket-party-*, pocket-partyx-*, pocket-dm-campaign-*, pocket-dm-table-*, pocket-dm-ladder-*,
      pocket-dm-roster-*, pocket-module-* (deep16/js/pocket.js takeParty, takeFile, takeRoster, moduleOf). A pocket-dm-<date> file is ONE fight's
      SAVE A FILE (Pocket.prototype.saveFile: what, summary, fight, record) and no loader takes it (each wants game: 'DRAGONSLEEP' and its kind):
      a record, not a save.
  KEPT, stay -- his other files: the hex map's EXPORTs (realm-hexmap-*, review-/recent-realm-hexmap-*: tools/world-build.py reads the newest
      here), the browser-storage-live-* and pane-storage-* backups of his saves, slashshield-poses.json, a PDF, desk-shots/.
  RECORDS -> processed/<kind>/ once read: situations-ear-file-*, hero_situations_feedback-*, deep16-play-record-* and the combined file,
      pocket-dm-fights-*, pocket-dm-<date>, GAMESHOW*, keeper-seed*.txt, scene-notes-*, plot-ear-file-*, snoot-notes-*; merged/ whole to
      processed/merged/. READ means one of: a copy of it in receipts/ (an ear file's fold), its name in a lane (..\\handoff-*.md,
      ..\\handoffs-spent\\) or the todo or PATCHLOG, or saved at or before STAMP. A record none of these covers stays where it is.
  REDUNDANT -> processed/redundant/<kind>/: a read record whose every item sits unchanged in a later file of its kind, or a fuller one --
      a fight (by `started`): a copy identical in a later file, or a fuller one (records.py's rule: its full log, the later `ended`, more
          steps); a Pocket DM fight's card (his notes) identical as well
      an ear file's row: its id, verdict, note and `at` the same in a later ear file (one verdict changed and it stays); its notes draft
          the head of a later one's
      a NOTES save: its box (`from`; the Pocket DM's SITUATIONS before `from` by its `edition`) whole at the head of a later save of the same
          box; its trail's lines, its card, the Pocket DM's fight lines and its fight records in later ones too. A save that is his own
          clear (the box no longer starts with the save before it, records.py's test) is never redundant.
      What is not an item: the game as it stood at the save (an ear file's `game.sylvia`, a NOTES save's `save`/`game2`/`campaign`) -- a
      later save carries the later state; a field this does not know must be identical in a later file. A file it cannot read is never
      redundant.
Every reader keeps working: records.py reads processed/ and finds a SINCE file by its name wherever it lies (and names each file as it stood
before the tidy, so its slices read the same); merge-play-records.py folds the play records under processed/ too.
"""
import datetime, glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)

PROCESSED, REDUNDANT, MANIFEST = 'processed', 'redundant', 'MANIFEST.tsv'
SAVES = ('pocket-party-', 'pocket-partyx-', 'pocket-dm-campaign-', 'pocket-dm-table-', 'pocket-dm-ladder-', 'pocket-dm-roster-', 'pocket-module-')
KEPT = ('realm-hexmap', 'review-realm-hexmap', 'recent-realm-hexmap', 'browser-storage-live-', 'pane-storage-', 'slashshield-poses')
KEPT_DIRS = ('desk-shots',)
# (a record's kind: its folder under processed/, and how its items are read)
RECORDS = [  # (name's head, kind, items)
    ('situations-ear-file-', 'situations-ear-file', 'ear'),
    ('hero_situations_feedback-', 'hero_situations_feedback', 'notes'),
    ('deep16-play-records-combined', 'deep16-play-record', 'fights'),
    ('deep16-play-record-', 'deep16-play-record', 'fights'),
    ('pocket-dm-fights-', 'pocket-dm-fights', 'pocket'),
    ('GAMESHOW', 'GAMESHOW', 'fights'),
    ('keeper-seed', 'keeper-seed', None),
    ('scene-notes-', 'scene-notes', None),
    ('plot-ear-file-', 'plot-ear-file', None),
    ('snoot-notes-', 'snoot-notes', None),
]
POCKET_ONE = re.compile(r'^pocket-dm-\d{4}-\d\d-\d\d-\d{4}\.json$')  # (one Pocket DM fight's SAVE A FILE)
# (the fields of a file that are not its items: the file's own head and the game's state as it stood)
NOT_ITEMS = {
    'ear': {'_readme', 'saved_at', 'previous_save', 'items', 'game'},
    'notes': {'game', 'kind', 'v', 'from', 'at', 'page', 'edition', 'campaign', 'game2', 'save', 'notes', 'trail', 'card', 'fights', 'scenes',
              'fightRecords', 'fightRecordsSince'},
    'fights': {'what', 'saved', 'since', 'fresh', 'snoot', 'merged', 'fights'},
    'pocket': {'what', 'saved', 'since', 'fresh', 'n', 'noted', 'fights', 'summary', 'fight', 'record'},
}
NAMED = re.compile(r'(?:situations-ear-file|hero_situations_feedback|deep16-play-record|pocket-dm|GAMESHOW|keeper-seed|scene-notes|plot-ear-file|snoot-notes)[A-Za-z0-9_\-]*')


def main_checkout():
    """the shared checkout (this one, or the one a worktree hangs off): its PATCHLOG, and its folder's lanes beside it"""
    try:
        common = subprocess.run(['git', '-C', ROOT, 'rev-parse', '--git-common-dir'], capture_output=True, text=True).stdout.strip()
        if common: return os.path.dirname(os.path.abspath(os.path.join(ROOT, common)))
    except Exception:
        pass
    return ROOT


def record_kind(name):
    if POCKET_ONE.match(name): return 'pocket-dm', 'pocket'
    for head, k, how in RECORDS:
        if name.startswith(head): return k, how
    return None, None


def group_of(name, is_dir):
    """('save' | 'kept' | 'record' | 'merged' | 'unplaced', kind, how) for a file or folder at play-records/'s top"""
    if is_dir:
        if name == 'merged': return 'merged', 'merged', None
        if name in KEPT_DIRS: return 'kept', name, None
        return 'unplaced', 'a folder', None
    for h in SAVES:
        if name.startswith(h): return 'save', h.rstrip('-'), None
    for h in KEPT:
        if name.startswith(h): return 'kept', h.rstrip('-'), None
    if name.lower().endswith('.pdf'): return 'kept', 'a PDF', None
    k, how = record_kind(name)
    if k: return 'record', k, how
    return 'unplaced', os.path.splitext(name)[0], None


def canon(x):
    return hashlib.sha1(json.dumps(x, sort_keys=True, ensure_ascii=False, separators=(',', ':')).encode('utf-8')).hexdigest()


def bare(f):
    """a fight copy without the save's own mark (`fresh`: new or changed since that save's last)"""
    return {k: v for k, v in f.items() if k != 'fresh'} if isinstance(f, dict) else f


def fkey(f):
    """records.py's fuller-copy rule as a key: its full log, then the later `ended`, then the more steps (no copy lowest)"""
    if not isinstance(f, dict): return (False, '', -1)
    return ('log' in f, f.get('ended') or '', len(f.get('steps') or []))


def iso(t):
    return datetime.datetime.fromtimestamp(t, datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.') + '%03dZ' % int((t % 1) * 1000)


def norm_stamp(s):
    import records
    return records.stamp(s)


class F(object):
    def __init__(self, d, rel, loc):
        self.dir, self.rel, self.loc = d, rel, loc  # (loc: root, processed, redundant, merged)
        self.path = os.path.join(d, rel); self.name = os.path.basename(rel)
        self.group, self.kind, self.how = group_of(self.name, False)
        self.data, self.bad = None, None
        if self.how:
            try:
                with open(self.path, encoding='utf-8') as fh: self.data = json.load(fh)
                if not isinstance(self.data, dict): self.bad = 'not a JSON object'
            except Exception as e:
                self.bad = str(e)[:80]
        d0 = self.data if isinstance(self.data, dict) else {}
        s = next((d0[k] for k in ('saved', 'saved_at', 'at') if isinstance(d0.get(k), str)), None)
        self.saved = s or iso(os.path.getmtime(self.path))
        self.order = (self.saved, self.name)
        self.why_read, self.why_red, self.to = [], None, None


def inventory(d):
    """every file under play-records/ as F, and the top-level folders and files that are not records"""
    out, tops = [], []
    for n in sorted(os.listdir(d)):
        p = os.path.join(d, n)
        if os.path.isdir(p):
            if n == PROCESSED: continue
            g, k, _ = group_of(n, True); tops.append((n, g, k, True))
            if g == 'merged':
                for m in sorted(os.listdir(p)):
                    if os.path.isfile(os.path.join(p, m)): out.append(F(d, os.path.join(n, m), 'merged'))
            continue
        f = F(d, n, 'root')
        if f.group == 'record': out.append(f)
        else: tops.append((n, f.group, f.kind, False))
    pr = os.path.join(d, PROCESSED)
    for base, dirs, names in os.walk(pr):
        for n in sorted(names):
            rel = os.path.relpath(os.path.join(base, n), d)
            if rel == os.path.join(PROCESSED, MANIFEST): continue
            parts = rel.replace('\\', '/').split('/')
            loc = 'merged' if 'merged' in parts[1:-1] else 'redundant' if parts[1:2] == [REDUNDANT] else 'processed'
            f = F(d, rel, loc)
            if f.group != 'record': f.group = 'record'; f.kind, f.how = f.kind or 'other', None  # (a file a tidy put there stays there)
            out.append(f)
    return out, tops


def reads_of():
    """the names a desk has read: a receipt copy in receipts/, a name in a lane, the todo or PATCHLOG"""
    rc = set(os.listdir(os.path.join(ROOT, 'receipts'))) if os.path.isdir(os.path.join(ROOT, 'receipts')) else set()
    main = main_checkout(); home = os.path.dirname(main)
    docs = glob.glob(os.path.join(home, 'handoff-*.md')) + glob.glob(os.path.join(home, 'handoffs-spent', '*.md')) + glob.glob(os.path.join(home, 'dragonsleep-todo-*.md'))
    docs += [os.path.join(p, 'PATCHLOG.md') for p in {ROOT, main}]
    named = {}
    for p in docs:
        try:
            with open(p, encoding='utf-8', errors='replace') as fh: txt = fh.read()
        except OSError:
            continue
        where = 'PATCHLOG.md' if p.endswith('PATCHLOG.md') else os.path.basename(p)
        for m in set(NAMED.findall(txt)): named.setdefault(m, where)
    return rc, named


# ---------------------------------------------------------------- the items, and which a later or fuller file holds
def items(f):
    """[(item key, coverage group, value)]: a value is (hash, fuller-key) for a fight, a hash for the rest, ('prefix', text) for a box's text"""
    d, out = f.data, []
    if f.how == 'fights' or (f.how == 'notes' and isinstance(d.get('fightRecords'), list)):
        src = d.get('fights') if f.how == 'fights' else d.get('fightRecords')
        for x in src or []:
            if isinstance(x, dict) and x.get('started'): out.append((('fight', x['started'], ''), 'fight', (canon(bare(x)), fkey(x))))
    if f.how == 'pocket':
        ents = d.get('fights') if f.kind == 'pocket-dm-fights' else [d]
        for e in ents or []:
            if not isinstance(e, dict): continue
            card, rec = e.get('fight'), e.get('record')
            st = (card or {}).get('started') if isinstance(card, dict) else None
            st = st or (rec.get('started') if isinstance(rec, dict) else None)
            if not st: out.append((('odd', canon(bare(e)), ''), 'same', None)); continue
            out.append((('fight', st, canon([bare(card), e.get('summary')])), 'fight', (canon(bare(rec)) if rec else 'none', fkey(rec))))
    if f.how == 'ear':
        for it in d.get('items') or []:
            if isinstance(it, dict) and (it.get('verdict') or it.get('note')):
                out.append((('row', it.get('id'), canon([it.get('verdict'), it.get('note'), it.get('at')])), 'same', None))
        dr = (d.get('game') or {}).get('notes_draft') if isinstance(d.get('game'), dict) else None
        if isinstance(dr, str) and dr.strip(): out.append((('draft', '', ''), 'prefix', dr))
    if f.how == 'notes':
        txt = d.get('notes')
        if isinstance(txt, str) and txt.strip(): out.append((('box', '', ''), 'prefix', txt))
        for key in ('trail', 'fights', 'scenes'):
            for x in d.get(key) if isinstance(d.get(key), list) else []:
                out.append(((key, canon(x), ''), 'same', None))
        if d.get('card') is not None: out.append((('card', canon(d['card']), ''), 'same', None))
    for k in sorted(set(d) - NOT_ITEMS.get(f.how, set())):  # (a field this does not know: the same in a later file, or the file stays)
        if d[k] not in (None, '', [], {}): out.append((('field', k, canon(d[k])), 'same', None))
    return out


def box_of(f):
    d = f.data
    return d.get('from') or ('the Pocket DM' if 'edition' in d else 'the second game')


def clears(fs):
    """the NOTES saves that are his own clear: the box no longer starts with the save before it in the same box (records.py notes_since)"""
    out, last = set(), {}
    for f in sorted((f for f in fs if f.how == 'notes' and not f.bad), key=lambda f: f.order):
        txt = f.data.get('notes') if isinstance(f.data.get('notes'), str) else ''
        pv = last.get(box_of(f), '')
        if pv and not txt.startswith(pv): out.add(f.rel)
        last[box_of(f)] = txt
    return out


def judge(fs, cands):
    """each candidate (a read record) redundant or not: f.why_red set to the files that hold its items, or None"""
    by_space = {}
    for f in fs:
        if f.how and not f.bad: by_space.setdefault((f.kind, box_of(f) if f.how == 'notes' else ''), []).append(f)
    cl = clears(fs)
    for (kind, box), group in by_space.items():
        its = {f.rel: items(f) for f in group}
        best, same, pre = {}, {}, {}
        for f in group:
            for key, how, v in its[f.rel]:
                if how == 'fight':
                    h, fk = v
                    b = best.get(key)
                    if b is None or fk > b[0]: best[key] = (fk, f.name)
                    same.setdefault((key, h), []).append(f)
                elif how == 'same':
                    same.setdefault((key, None), []).append(f)
                else:
                    pre.setdefault(key, []).append((f, v))
        for f in group:
            if f.rel not in cands: continue
            if f.how == 'notes' and f.rel in cl: f.why_red = None; continue
            holders, ok = set(), bool(its[f.rel])
            for key, how, v in its[f.rel]:
                if how == 'fight':
                    h, fk = v
                    if best[key][0] > fk: holders.add(best[key][1]); continue
                    later = [g for g in same[(key, h)] if g.order > f.order]
                elif how == 'same':
                    later = [g for g in same[(key, None)] if g.order > f.order]
                else:
                    later = [g for g, t in pre[key] if g.order > f.order and t.startswith(v)]
                if not later: ok = False; break
                holders.add(max(later, key=lambda g: g.order).name)
            f.why_red = sorted(holders) if ok else None


def plan(d, stamp=None, reads=None):
    fs, tops = inventory(d)
    rc, named = reads if reads is not None else reads_of()
    st = norm_stamp(stamp) if stamp else None
    cands = set()
    for f in fs:
        if f.loc == 'merged': continue
        if f.loc in ('processed', 'redundant'): f.why_read = ['moved by an earlier tidy']; cands.add(f.rel); continue
        stem = os.path.splitext(f.name)[0]
        if f.name in rc: f.why_read.append('its receipt, receipts/' + f.name)
        if stem in named: f.why_read.append('named in ' + named[stem])
        if st and f.saved <= st: f.why_read.append('saved %s, at or before the stamp %s' % (f.saved[:19] + 'Z', st[:16] + 'Z'))
        if f.why_read: cands.add(f.rel)
    judge(fs, cands)
    for f in fs:
        if f.loc == 'merged':
            f.to = os.path.join(PROCESSED, 'merged', f.name) if f.rel != os.path.join(PROCESSED, 'merged', f.name) else None
            f.why = 'the merge tool\'s folded files (dev/merge-play-records.py), whole'
        elif f.rel not in cands:
            f.to, f.why = None, 'not read yet: no receipt, no lane or PATCHLOG names it' + (', saved after the stamp' if st else ', no stamp given')
        elif f.why_red and not f.bad:
            f.to = os.path.join(PROCESSED, REDUNDANT, f.kind, f.name)
            f.why = 'redundant: every item of it unchanged in ' + ', '.join(f.why_red[:3]) + (' and %d more' % (len(f.why_red) - 3) if len(f.why_red) > 3 else '')
        else:
            f.to = os.path.join(PROCESSED, f.kind, f.name) if f.loc == 'root' else None
            f.why = 'read: ' + '; '.join(f.why_read) + ('; unreadable (%s), never redundant' % f.bad if f.bad else '')
        if f.to and os.path.normcase(f.to) == os.path.normcase(f.rel): f.to = None
    return fs, tops


def show(d, fs, tops, every=False, tsv=None):
    from collections import Counter
    c = Counter()
    for n, g, k, isdir in tops:
        if g != 'merged': c[(g, k)] += 1  # (merged/ is counted by its files)
    for f in fs:
        g = ('redundant' if f.to and os.sep + REDUNDANT + os.sep in f.to else 'merged' if f.loc == 'merged' else 'processed') if f.to else \
            ('stays (unread)' if f.loc == 'root' else 'in place (%s)' % f.loc)
        c[(g, f.kind)] += 1
    print('play-records: %s' % d)
    for g in ('save', 'kept', 'unplaced', 'processed', 'redundant', 'merged', 'stays (unread)', 'in place (processed)', 'in place (redundant)', 'in place (merged)'):
        ks = sorted((k, n) for (gg, k), n in c.items() if gg == g)
        if not ks: continue
        label = {'save': 'SAVES, stay', 'kept': 'KEPT, stay', 'unplaced': 'UNPLACED, stay (listed below)', 'processed': 'PROCESSED -> processed/<kind>/',
                 'redundant': 'REDUNDANT -> processed/redundant/<kind>/', 'merged': 'merged/ -> processed/merged/'}.get(g, g)
        print('  %-44s %4d   %s' % (label, sum(n for k, n in ks), ', '.join('%s %d' % kn for kn in ks)))
    un = [n + ('/' if isdir else '') for n, g, k, isdir in tops if g == 'unplaced']
    if un: print('  unplaced: ' + ', '.join(un))
    bad = [f.rel for f in fs if f.bad]
    if bad: print('  unreadable (never redundant): ' + ', '.join(bad))
    rows = [(f.rel.replace('\\', '/'), (f.to or '').replace('\\', '/'), f.why) for f in fs]
    if every:
        for r in rows: print('    %s -> %s  (%s)' % (r[0], r[1] or 'stays', r[2]))
    if tsv:
        with open(tsv, 'w', encoding='utf-8', newline='\n') as fh:
            fh.write('file\tto\twhy\n' + ''.join('%s\t%s\t%s\n' % r for r in rows))
        print('  the plan, a line a file: ' + tsv)
    return c


def manifest_line(fh, old, new, why):
    fh.write('%s\t%s\t%s\t%s\n' % (datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), old.replace('\\', '/'), new.replace('\\', '/'), why))
    fh.flush()


def move(d, fs):
    mp = os.path.join(d, PROCESSED, MANIFEST)
    os.makedirs(os.path.dirname(mp), exist_ok=True)
    fresh = not os.path.exists(mp)
    moved, held = 0, []
    with open(mp, 'a', encoding='utf-8', newline='\n') as fh:
        if fresh:
            fh.write('# play-records/processed/MANIFEST.tsv -- dev/records-tidy.py: a line a file moved, newest last; a lane\'s or PATCHLOG\'s pointer to\n'
                     '# play-records/<old> is now play-records/<new>. Nothing here was deleted. (`python dev/records-tidy.py where <name>` reads it.)\n'
                     'moved\told\tnew\twhy\n')
        for f in fs:
            if not f.to: continue
            dst = os.path.join(d, f.to)
            if os.path.exists(dst): held.append('%s (%s is taken)' % (f.rel, f.to)); continue
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            try:
                os.replace(f.path, dst)
            except OSError as e:  # (a file another program holds open: Windows will not move it -- left, and said; run it again later)
                held.append('%s (%s)' % (f.rel, e.strerror or e)); continue
            manifest_line(fh, f.rel, f.to, f.why); moved += 1
    old = os.path.join(d, 'merged')
    if os.path.isdir(old) and not os.listdir(old): os.rmdir(old)  # (the empty folder only: its files are under processed/merged/ now)
    return moved, held


def where(d, name):
    name = os.path.basename(name.replace('\\', '/'))
    mp = os.path.join(d, PROCESSED, MANIFEST); hit = None
    if os.path.exists(mp):
        with open(mp, encoding='utf-8') as fh:
            for ln in fh:
                p = ln.rstrip('\n').split('\t')
                if len(p) >= 4 and os.path.basename(p[1]) == name: hit = p
    if hit and os.path.exists(os.path.join(d, hit[2])): return 'play-records/%s  (moved %s: %s)' % (hit[2], hit[0], hit[3])
    for base, dirs, names in os.walk(d):
        if name in names: return 'play-records/' + os.path.relpath(os.path.join(base, name), d).replace('\\', '/')
    return None


# ---------------------------------------------------------------- the selftest: a made-up folder, tidied
def selftest():
    bad, say = [], []
    def check(ok, what): (say if ok else bad).append(('ok    ' if ok else 'FAIL  ') + what)
    T = tempfile.mkdtemp(prefix='records-tidy-')
    try:
        def put(name, body, mtime=None):
            p = os.path.join(T, name); os.makedirs(os.path.dirname(p), exist_ok=True)
            with open(p, 'w', encoding='utf-8') as fh: fh.write(body if isinstance(body, str) else json.dumps(body))
            if mtime: os.utime(p, (mtime, mtime))
        def fight(st, steps, ended='', log=True, **kw):
            x = {'v': 1, 'fight': 'f', 'name': 'n', 'started': st, 'steps': [{'cmd': 'x'}] * steps, 'ended': ended, 'transcript': ['== R1 a'], 'fresh': 1}
            if log: x['log'] = ['a']
            x.update(kw); return x
        S = lambda m: '2026-12-01T%02d:00:00.000Z' % m
        put('deep16-play-record-2026-12-01-0100.json', {'what': 'w', 'saved': S(1), 'fights': [fight('A1', 3), fight('A2', 2, 'e')]})
        put('deep16-play-record-2026-12-01-0200.json', {'what': 'w', 'saved': S(2), 'fights': [fight('A1', 5, 'e'), fight('A2', 2, 'e', fresh=0), fight('A3', 1)]})
        put('deep16-play-record-2026-12-01-0300.json', {'what': 'w', 'saved': S(3), 'fights': [fight('A3', 1, transcript=['other'])]})  # (A3 changed, same fullness: both stay)
        put('deep16-play-record-2026-12-01-0900.json', {'what': 'w', 'saved': S(9), 'fights': [fight('A4', 1)]})  # (after the stamp: unread)
        put('merged/deep16-play-record-2026-09-28-2211.json', {'what': 'w', 'saved': '2026-09-28T22:11:00.000Z', 'fights': [fight('M1', 2)]})
        put('deep16-play-records-combined.json', {'what': 'w', 'saved': '2026-10-04T00:00:00.000Z', 'merged': {}, 'fights': [fight('M1', 2)]})
        row = lambda i, v, n='': {'id': i, 'eyes': True, 'title': 't', 'verdict': v, 'note': n, 'at': '2026-11-30T00:00:00.000Z', 'new_since_last_save': False}
        ear = lambda m, rows, dr='': {'_readme': {}, 'saved_at': S(m), 'previous_save': None, 'items': rows, 'game': {'sylvia': {'saved': m}, 'notes_draft': dr}}
        put('situations-ear-file-2026-12-01-0100Z.json', ear(1, [row('r1', 'works'), row('r2', 'broken', 'x')], 'draft'))
        put('situations-ear-file-2026-12-01-0200Z.json', ear(2, [row('r1', 'works'), row('r2', 'broken', 'x'), row('r3', 'works')], 'draft and more'))
        put('situations-ear-file-2026-12-01-0300Z.json', ear(3, [row('r1', 'broken'), row('r2', 'broken', 'x'), row('r3', 'works')], 'draft and more'))
        nt = lambda m, txt, **kw: dict({'game': 'DRAGONSLEEP', 'kind': 'hero-situations-feedback', 'v': 2, 'from': 'the second game', 'at': S(m), 'notes': txt, 'trail': [], 'save': {'m': m}}, **kw)
        put('hero_situations_feedback-2026-12-01-0100Z.json', nt(1, 'a\n', trail=[{'k': 'town', 'at': 't1'}]))
        put('hero_situations_feedback-2026-12-01-0200Z.json', nt(2, 'a\nb\n', trail=[{'k': 'town', 'at': 't1'}, {'k': 'rest', 'at': 't2'}]))
        put('hero_situations_feedback-2026-12-01-0300Z.json', nt(3, 'c\n'))  # (his own clear)
        put('hero_situations_feedback-2026-12-01-0400Z.json', nt(4, 'c\nd\n', fightRecords=[fight('N1', 2)], fightRecordsSince=S(3)))
        put('pocket-party-2026-12-01-0100.json', {'game': 'DRAGONSLEEP', 'kind': 'pocket-party'})
        put('realm-hexmap-2026-12-01-0100Z.json', {'v': 2})
        put('keeper-seed123-L3.txt', 'seed', mtime=1764550000)
        put('mystery-thing.json', {'x': 1})
        put('desk-shots/1.png', 'png')
        before = {}
        for base, dirs, names in os.walk(T):
            for n in names: before[n] = os.path.getsize(os.path.join(base, n))
        env = dict(os.environ, RECORDS_DIR=T, PYTHONIOENCODING='utf-8')
        def rec(*a):
            p = subprocess.run([sys.executable, os.path.join(HERE, 'records.py')] + list(a), env=env, capture_output=True, text=True, encoding='utf-8')
            m = re.search(r'records: (\d+) fights new since .* \(of (\d+) across (\d+) files\)', p.stdout)
            return (m.group(1), m.group(2), m.group(3)) if m else ('?', p.stdout[-200:] + p.stderr[-200:], '?')
        out1 = os.path.join(T, '..', os.path.basename(T) + '-out1'); out2 = out1[:-1] + '2'
        a0, s0 = rec('new', '2000-01-01', '--out', out1), rec('new', 'deep16-play-record-2026-12-01-0200.json', '--out', out1 + 's')
        fs, tops = plan(T, '2026-12-01T05:00Z', (set(), {}))  # (no receipts and no lanes: the stamp alone says what was read)
        to = {f.name: (f.to or '').replace('\\', '/') for f in fs}
        check(to['deep16-play-record-2026-12-01-0100.json'] == 'processed/redundant/deep16-play-record/deep16-play-record-2026-12-01-0100.json', 'a play record whose fights are all in a later, fuller one is redundant')
        check(to['deep16-play-record-2026-12-01-0200.json'] == 'processed/deep16-play-record/deep16-play-record-2026-12-01-0200.json', 'one whose fight changed later (same fullness) is processed, not redundant')
        check(to['deep16-play-record-2026-12-01-0900.json'] == '', 'a record saved after the stamp stays at the root')
        check(to['situations-ear-file-2026-12-01-0100Z.json'].startswith('processed/redundant/'), 'an ear file whose rows and draft are all in a later one is redundant')
        check(to['situations-ear-file-2026-12-01-0200Z.json'] == 'processed/situations-ear-file/situations-ear-file-2026-12-01-0200Z.json', 'an ear file with one verdict changed later is not redundant')
        check(to['hero_situations_feedback-2026-12-01-0100Z.json'].startswith('processed/redundant/'), 'a NOTES save whose box and trail are in a later one is redundant')
        check(to['hero_situations_feedback-2026-12-01-0300Z.json'] == 'processed/hero_situations_feedback/hero_situations_feedback-2026-12-01-0300Z.json', 'his own clear is not redundant, though a later save extends it')
        check(to['deep16-play-record-2026-09-28-2211.json'] == 'processed/merged/deep16-play-record-2026-09-28-2211.json', 'merged/ goes whole to processed/merged/')
        check(to['keeper-seed123-L3.txt'] == 'processed/keeper-seed/keeper-seed123-L3.txt', 'a keeper seed is processed')
        check(dict((n, g) for n, g, k, i in tops).get('mystery-thing.json') == 'unplaced' and dict((n, g) for n, g, k, i in tops).get('pocket-party-2026-12-01-0100.json') == 'save'
              and dict((n, g) for n, g, k, i in tops).get('realm-hexmap-2026-12-01-0100Z.json') == 'kept', 'a save, a hex EXPORT and a file it cannot place stay')
        moved, held = move(T, fs)
        after = {}
        for base, dirs, names in os.walk(T):
            for n in names:
                if n != MANIFEST: after[n] = os.path.getsize(os.path.join(base, n))
        check(after == before, 'nothing lost: %d files, the same names and sizes' % len(after))
        check(os.path.exists(os.path.join(T, 'pocket-party-2026-12-01-0100.json')) and os.path.exists(os.path.join(T, 'mystery-thing.json')), 'the save and the unplaced file are where they were')
        a1, s1 = rec('new', '2000-01-01', '--out', out2), rec('new', 'deep16-play-record-2026-12-01-0200.json', '--out', out2 + 's')
        check(a0 == a1 and a0[0] != '?', 'records.py: every fight the same before and after (%s fights, %s across %s files)' % a1)
        check(s0 == s1 and s0[0] != '?', 'records.py: a SINCE by a file a tidy moved finds it (%s fights new)' % s1[0])
        same = all(open(os.path.join(out1, n), encoding='utf-8').read() == open(os.path.join(out2, n), encoding='utf-8').read() for n in os.listdir(out1))
        check(same and sorted(os.listdir(out1)) == sorted(os.listdir(out2)), 'records.py: the slices and notes byte for byte the same')
        check((where(T, 'deep16-play-record-2026-12-01-0100.json') or '').startswith('play-records/processed/redundant/'), 'where: a moved name found by the manifest')
        fs2, _ = plan(T, '2026-12-01T05:00Z', (set(), {}))
        check(not [f for f in fs2 if f.to], 'a second run moves nothing')
        for o in (out1, out1 + 's', out2, out2 + 's'): shutil.rmtree(o, ignore_errors=True)
    finally:
        shutil.rmtree(T, ignore_errors=True)
    for s in say + bad: print(s)
    print('%s  records-tidy selftest: %d checks' % ('FAIL' if bad else 'ok', len(say) + len(bad)))
    return 1 if bad else 0


def main(argv):
    if not argv or argv[0] not in ('plan', 'move', 'where', 'selftest'): print(__doc__); return 1
    if argv[0] == 'selftest': return selftest()
    import records
    d = records.DIR
    if not os.path.isdir(d): print('no play-records/ at', d); return 1
    if argv[0] == 'where':
        if len(argv) < 2: print(__doc__); return 1
        w = where(d, argv[1]); print(w or 'not found: ' + argv[1]); return 0 if w else 1
    stamp = argv[argv.index('--stamp') + 1] if '--stamp' in argv else None
    if argv[0] == 'move' and not stamp: print('move: give --stamp (the newest save the desk\'s parse took in)'); return 1
    fs, tops = plan(d, stamp)
    show(d, fs, tops, '--files' in argv, argv[argv.index('--tsv') + 1] if '--tsv' in argv else None)
    if argv[0] == 'plan': print('(a dry run: nothing moved)'); return 0
    moved, held = move(d, fs)
    print('moved %d; the manifest: %s' % (moved, os.path.join(d, PROCESSED, MANIFEST)))
    for h in held: print('  held: ' + h)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
