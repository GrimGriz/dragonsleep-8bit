"""dev/: his play records read for a desk -- the fights new since a stamp, once each, as text a reader can take a slice of.

The play records lane 5 (11-03 night): the 11-03 records desk's scratch parse made a repo tool, so any seat runs it. His files land in
play-records/ (gitignored, his; names carry his LOCAL clock, the JSON's `saved`/`at` is UTC). Every save re-writes what the browser kept,
so one fight is in several files: a fight is its `started` stamp, and the fuller copy wins (merge-play-records.py's rule: the one with its
full log, then the later `ended`, then the more steps).

    python dev/records.py list
        every file by kind: its saved stamp (UTC), its fights, the newest fight's start -- to pick SINCE
    python dev/records.py selftest
        a made-up folder read: each fight's FROM line as WHERE A FIGHT CAME FROM below says (the full gate runs it: dev/check.py ALL_SCRIPTS)
    python dev/records.py new SINCE [--slices N] [--out DIR]
        SINCE: a UTC stamp (2026-11-03, 2026-11-03T13:12Z, 2026-11-03T13:12:46.123Z) -- every fight started at or after it; or a file in
        play-records/ -- every fight in no file saved up to that one's `saved` (the desk's "dedupe against every older record").
        Writes to DIR (default: the system temp's records-<since>/): slice-<i>-of-<N>.txt, N slices balanced by size in time order (a
        reader a slice), each fight with its head (door, name, level, result, rounds, ended, its steps by kind, the files it is in), its
        Pocket DM card matched by `started` (q, foes, CR, difficulty, rung, his NOTES on it), his second-game NOTES written during it (a
        NOTES stamp names the fight in front by its `started`, since 11-03 night), PARTY / PARTY END / OPENING and the
        transcript (the log when there is none); and notes.txt -- his NOTES (hero_situations_feedback-*) saved since, the new lines of
        each save only (every save re-sends the whole box; one that shares no start with the last is his own clear, written whole).
        Since 12-03 a NOTES save carries the fights since the last NOTES save (`fightRecords`): they are read as a play record's are, and
        a fight's head counts the tools put away with no answer, SQUARES gives each one's facing, and AFTER the floor's lines once it closed.

Since 12-11 a desk tidies the folder after its parse (dev/records-tidy.py): what it has read moves under play-records/processed/, a redundant
copy under processed/redundant/, the Pocket DM's saves stay. This reads processed/ as it reads the rest, finds a SINCE file by its name
wherever it lies, and names each file in a fight's head as it stood before the tidy (processed/MANIFEST.tsv says where it went).

WHERE A FIGHT CAME FROM -- the FROM line under its head (12-11, Griz: "make sure the fights coming in as fight records from cards are labeled as
such, a lot of cards are showing me specific animations and have pinned dice and such"; a desk's readers had taken staged and pinned scenes for his
play). Since 12-11 every record carries `from` (deep16/js/record.js REC.origin): CARD <row id> -- a card of Sylvia's was over the page (an eyes
row: he was asked to look at something, not playing his game); STAGED <door keys> -- a show or a beat (?innshow&beat=sacnone, ?show=<creature>,
?skyshow, a gallery): the engine set the scene and plays it; watched -- the AI played ours; dice pinned seed=<n> -- the door fixed the dice. On a
watched or pinned card the AI's choices are still the engine's own and worth reading as such, but the dice and the staging are not his play: read
his choices only where it says neither (a card on a plain door, the story under her bar, is still his hands). A record before 12-11 has no `from`:
"CARD <id> (his NOTES stamp ...)" when a NOTES stamp of a card names the fight (house.js H.cardStamp, since 11-19), else "likely a card (paired by
time ...)" when an ear file has a card answered between the fight's start and ten minutes after its end -- PAIRED, never known; nothing when neither.

HOW HIGH (12-11, Griz: "'SQUARES and the move lines should print a flier's height. It isn't built.' - definitely, creatures are on a 3D grid
really"): the grid is 3D -- a flier aloft, a climber clinging to a face, one on a rope, attached, perched, carried -- and two can hold one square at
different heights (deep16/js/grid.js G.occupant, G.sharesZ). Since 12-11 the record says it wherever one is off its ground: SQUARES ("Stirge 9,9
aloft 10 ft, 15 ft off" -- the last the distance), the turn's == header ("at 9,9 aloft 10 ft"), a foe's walk ("6,7 to 9,9 aloft 10 ft (30 ft)",
the height where it changes, "on the ground" where it lands) and a blow's squares ("(Stirge at 9,9, aloft 10 ft; ...)", a blow of ours too when
either is off its ground). A record before 12-11 does not: two on one square there may be a flier over a walker, not a bug.

Reading the transcripts (the memory feedback-read-his-play-record): lines printed ABOVE a turn's `== R<n> <who>` header belong to that
turn; a step `REFUSED: ...` is a click the game turned away, `(the AI's turn)` a watched fight's turn of ours (js/record.js, 11-03 night).
"""
import datetime, glob, json, os, re, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)


def records_dir():
    """play-records/ beside this checkout -- or, run from a worktree (which has none: it is gitignored), the main checkout's"""
    if os.environ.get('RECORDS_DIR'): return os.environ['RECORDS_DIR']  # (another folder: a test's, or a copy)
    d = os.path.join(ROOT, 'play-records')
    if os.path.isdir(d): return d
    try:
        import subprocess
        common = subprocess.run(['git', '-C', ROOT, 'rev-parse', '--git-common-dir'], capture_output=True, text=True).stdout.strip()
        if common:
            m = os.path.join(os.path.dirname(os.path.abspath(os.path.join(ROOT, common))), 'play-records')
            if os.path.isdir(m): return m
    except Exception:
        pass
    return d


DIR = records_dir()


def load(p):
    try:
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        print('  (unreadable: %s -- %s)' % (os.path.basename(p), e)); return None


def kind(name):
    for k in ('deep16-play-record', 'pocket-dm-fights', 'pocket-dm-campaign', 'pocket-dm-table', 'pocket-party', 'pocket-module',
              'hero_situations_feedback', 'situations-ear-file', 'realm-hexmap', 'review-realm-hexmap'):
        if name.startswith(k): return k
    if name.startswith('pocket-dm-'): return 'pocket-dm'
    return 'other'


def logical(p):
    """a file's name as it stood in play-records/ before a tidy moved it under processed/ (dev/records-tidy.py, 12-11): merged/<name> for the
    merge tool's folded files, <name> for the rest -- so the order a tie between two copies is settled in, and the files a fight's head names,
    are the same wherever the file lies now"""
    rel = os.path.relpath(p, DIR); parts = rel.replace('\\', '/').split('/')
    if parts[0] != 'processed': return rel
    return os.path.join('merged', parts[-1]) if 'merged' in parts[1:-1] else parts[-1]


def files(pattern='*.json'):
    """his files that match: play-records/ itself, merged/, and everything under processed/ (since 12-11 a desk's tidy moves what it has read
    there, and the redundant copies under processed/redundant/ -- the dedupe "against every older record" reads them all, as before)"""
    out = set(glob.glob(os.path.join(DIR, pattern)) + glob.glob(os.path.join(DIR, 'merged', pattern)) + glob.glob(os.path.join(DIR, 'processed', '**', pattern), recursive=True))
    return sorted(out, key=lambda p: (logical(p), p))


def find(name):
    """a file of his by its name, wherever a tidy put it (None if there is none)"""
    hit = files(glob.escape(os.path.basename(name)))
    return hit[0] if hit else None


def fights_of(p, d):
    """(record, card) pairs a file carries: a play record's fights, the Pocket DM's kept fights with their cards, one Pocket DM fight"""
    k = kind(os.path.basename(p))
    if not isinstance(d, dict): return []
    if isinstance(d.get('fightRecords'), list):  # (a NOTES save carries the fights since the last NOTES save, 12-03 -- deep16/js/record.js REC.notesFights; a NOTES save before it has none)
        return [(x, None) for x in d['fightRecords'] if isinstance(x, dict) and x.get('started')]
    if k == 'deep16-play-record':
        return [(x, None) for x in d.get('fights') or [] if isinstance(x, dict) and x.get('started')]
    if k == 'pocket-dm-fights':
        return [(x.get('record'), x.get('fight')) for x in d.get('fights') or [] if isinstance(x, dict)]
    if k == 'pocket-dm' and ('record' in d or 'fight' in d):
        return [(d.get('record'), d.get('fight'))]
    return []


def fuller(a, b):
    ka = ('log' in a, a.get('ended') or '', len(a.get('steps') or []))
    kb = ('log' in b, b.get('ended') or '', len(b.get('steps') or []))
    return a if ka >= kb else b


def stamp(s):
    """a UTC stamp as js/record.js writes `started` (toISOString), so the strings compare"""
    s = s.strip().rstrip('Z')
    for f in ('%Y-%m-%dT%H:%M:%S.%f', '%Y-%m-%dT%H:%M:%S', '%Y-%m-%dT%H:%M', '%Y-%m-%dT%H%M', '%Y-%m-%d'):
        try:
            t = datetime.datetime.strptime(s, f)
            return t.strftime('%Y-%m-%dT%H:%M:%S.') + '%03dZ' % (t.microsecond // 1000)
        except ValueError:
            pass
    raise SystemExit('SINCE: not a stamp or a file in play-records/: ' + s)


def saved_of(p, d):
    if isinstance(d, dict):
        for k in ('saved', 'at'):
            if isinstance(d.get(k), str): return d[k]
    return datetime.datetime.fromtimestamp(os.path.getmtime(p), datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')


def cmd_list():
    rows = []
    for p in files():
        d = load(p); fs = fights_of(p, d)
        st = [r.get('started') for r, c in fs if r and r.get('started')] + [c.get('started') for r, c in fs if c and c.get('started') and not r]
        mark = ('  %s fresh since %s' % (d.get('fresh'), (d.get('since') or 'none')[:16])) if isinstance(d, dict) and 'fresh' in d else ''  # (a save's own mark, since 11-03 night: REC.marks)
        rows.append((saved_of(p, d), kind(os.path.basename(p)), os.path.relpath(p, DIR), len(fs), max(st) if st else '', mark))
    for r in sorted(rows):
        print('%s  %-26s %-52s %4s fights  newest %s%s' % (r[0][:16] + 'Z', r[1], r[2], r[3] if r[3] else '-', r[4][:19] if r[4] else '-', r[5]))


def level_of(r):
    # (12-19, the grid seat grid-1219, the play records lane's 12-11 item 12: the Wet's record of 12-11 00:23:40Z read "LNone" -- its door gave no level. The party's highest
    # stands in, said so; deep16/js/record.js writes it so since, `levelFrom: 'party'`)
    lv = r.get('level')
    if lv is not None:
        return '%s%s' % (lv, " (the party's; the door gave none)" if r.get('levelFrom') == 'party' else '')
    ls = [p.get('lvl') for p in (r.get('party') or []) if isinstance(p.get('lvl'), (int, float))]
    return ("%d (the party's; the door gave none)" % max(ls)) if ls else '? (the door gave none)'


def head(r, c, where):
    st = r.get('steps') or []
    n_ai = sum(1 for s in st if s.get('ai')); n_rf = sum(1 for s in st if s.get('refused') is not None)
    n_tl = sum(1 for s in st if s.get('tool') and not s.get('cmd'))  # (a tool picked and put away with no answer, 12-03: deep16/js/record.js toolWatch)
    n_ho = sum(1 for s in st if s.get('turnOf') and not s.get('ai'))  # (a familiar's, a summons', a guest's or a lent ally's turn in a played fight: its header, 12-03 -- REC.aiTurn)
    # the way it was fought (11-15, the records seat: deep16/js/record.js REC.start writes `simple` since then; a record before it does not say). A SIMPLE fight's SQUARES are
    # each one's home in the lineup and a blow out of reach is struck from beside its target (deep16/js/simple.js), so a melee blow "at 40 ft" there is no fault
    way = 'way=SIMPLE (SQUARES are the lineup\'s homes; anyone strikes anyone)' if r.get('simple') is True else 'way=grid' if r.get('simple') is False else 'way=unsaid (before 11-15)'
    return ('FIGHT %s  door=%s  name=%s  L%s  %s  result=%s  rounds=%s  ended=%s  steps %d (answers %d, refused %d, AI turns %d%s)  (in %s)'
            % (r.get('started'), r.get('fight'), r.get('name'), level_of(r), way, r.get('result'), r.get('rounds'), r.get('ended'),
               len(st), len(st) - n_ai - n_rf - n_tl - n_ho, n_rf, n_ai, ((', tools put away %d' % n_tl) if n_tl else '') + ((', allies\' turns %d' % n_ho) if n_ho else ''), ', '.join(sorted(where))))


STAMP = re.compile(r"^-- (?:day|Sylvia's card) .* --$")  # (a card's stamp too, as deep16/js/house.js H.CARD_RE reads them: the notes under it were dropped till 12-11)
IN_FIGHT = re.compile(r'\(started (\d{4}-\d\d-\d\dT[\d:.]+Z)\) --$')
CARD_STAMP = re.compile(r"^-- Sylvia's card · ([^ ]+) ·")
CARDS_BY_FIGHT = {}  # (started -> the cards whose NOTES stamp names that fight: notes_by_fight fills it)


def notes_by_fight():
    """his second-game NOTES written during a fight (since 11-03 night a stamp names the fight in front by its `started`, deep16/js/house.js H.stamp; a card's
    stamp since 11-19, H.cardStamp, its row's id first): started -> the notes under it. Fills CARDS_BY_FIGHT"""
    out = {}
    for p in files('hero_situations_feedback-*.json'):
        d = load(p)
        if not isinstance(d, dict) or not isinstance(d.get('notes'), str): continue
        cur, block = None, []
        for ln in d['notes'].replace('\r\n', '\n').split('\n') + ['-- day end --']:
            if STAMP.match(ln):
                if cur and block and '\n'.join(block).strip():
                    t = '\n'.join(block).strip()
                    if t not in out.setdefault(cur[0], []): out[cur[0]].append(t)
                m = IN_FIGHT.search(ln); cur = (m.group(1),) if m else None; block = []
                cm = CARD_STAMP.match(ln)
                if m and cm and cm.group(1) not in CARDS_BY_FIGHT.setdefault(m.group(1), []): CARDS_BY_FIGHT[m.group(1)].append(cm.group(1))
            elif cur:
                block.append(ln)
    return out


ANSWERS = None
PAIR_AFTER = 600  # (seconds after a fight's end that a card answered still pairs with it)


def answers():
    """every card he answered, from his ear files (an item's id, its door, its `at`), once each, by time"""
    global ANSWERS
    if ANSWERS is None:
        seen = {}
        for p in files('situations-ear-file-*.json'):
            d = load(p)
            for x in (d.get('items') or []) if isinstance(d, dict) else []:
                if isinstance(x, dict) and x.get('id') and isinstance(x.get('at'), str) and (x.get('verdict') or x.get('note')): seen[(x['id'], x['at'])] = x
        ANSWERS = sorted(seen.values(), key=lambda x: x['at'])
    return ANSWERS


def secs(a, b):
    try:
        f = lambda s: datetime.datetime.strptime(s[:19], '%Y-%m-%dT%H:%M:%S')
        return (f(b) - f(a)).total_seconds()
    except (TypeError, ValueError):
        return None


def from_line(r):
    """where the fight came from: its own `from` (since 12-11), a card's NOTES stamp that names it, or a card paired by time -- said as paired"""
    f = r.get('from')
    if isinstance(f, dict):
        bits = (['CARD %s' % f['card']] if f.get('card') else []) + (['STAGED %s' % f['staged']] if f.get('staged') else []) + \
               (['watched (the AI played ours)'] if f.get('watched') else []) + (['dice pinned seed=%s' % f['seed']] if f.get('seed') not in (None, '') else [])
        return 'FROM  %s  · door ?%s' % (' · '.join(bits) or 'his own play: no card, nothing staged, the dice his own', f.get('door') or '')
    st = r.get('started') or ''
    if CARDS_BY_FIGHT.get(st):
        return 'FROM  CARD %s (his NOTES stamp in this fight names the card; the record, before 12-11, says nothing of its door, dice or staging)' % ', '.join(CARDS_BY_FIGHT[st])
    end = r.get('ended') or st
    near = [a for a in answers() if a['at'] >= st and (secs(end, a['at']) is not None and secs(end, a['at']) <= PAIR_AFTER)]
    if not near: return None
    fid = str(r.get('fight') or '')
    named = [a for a in near if fid and re.search(r'[?&](?:fight|show|npc)=[^&]*\b%s\b' % re.escape(fid), a.get('url') or '')]
    a = (named or near)[0]
    return 'FROM  likely a card (paired by time: %s, answered %ds after the fight began%s; its door %s) -- PAIRED, not known: the record, before 12-11, does not say' % (
        a['id'], secs(st, a['at']) or 0, ', its door names this fight' if named else '', a.get('url') or '?')


FIGHT_NOTES = None
SIZE_WORD = {2: 'Large', 3: 'Huge', 4: 'Gargantuan'}


def squares_line(ts):
    """a turn's start (deep16/js/record.js turnStart): each foe's and ally's square, size, distance and sight, one line (11-05, Griz: "go on attacker location to record")"""
    def one(w):
        s = '%s %s' % (w.get('name') or w.get('id'), ','.join(str(v) for v in (w.get('at') or [])))
        if (w.get('size') or 1) > 1: s += ' ' + SIZE_WORD.get(min(4, w['size']), 'size %s' % w['size'])
        if w.get('up'): s += ' ' + w['up'] + ','  # (off its ground: "aloft 10 ft", "clinging 15 ft up", "attached to Vivian" -- deep16/js/grid.js G.heightWord, 12-11; before it a flier read on its square's floor)
        if w.get('facing') is not None: s += ' facing %s' % w['facing']  # (which way it looks, 12-03: deep16/js/record.js brief)
        if w.get('dist') is not None: s += ' %s ft off' % w['dist']  # ("off" since 12-11, so the distance is not read as a height)
        if w.get('seen') is False: s += ' unseen'
        return s
    foes, allies = ts.get('foes') or [], ts.get('allies') or []
    folk = ts.get('folk') or []  # (a floor's own people on its fight, nobody's allies: deep16/js/record.js turnStart, 11-21)
    return '      SQUARES  foes: %s   allies: %s' % (' | '.join(one(w) for w in foes) or '-', ' | '.join(one(w) for w in allies) or '-') + ('   folk: %s' % ' | '.join(one(w) for w in folk) if folk else '')


def with_squares(tr, steps):
    """the transcript with a SQUARES line under each turn's == header: the record writes one header for each step with a turnStart, in their order"""
    starts, out, i = [s['turnStart'] for s in steps if isinstance(s, dict) and s.get('turnStart')], [], 0
    for t in tr:
        t = str(t); out.append(t)
        if t.startswith('== R') and i < len(starts):
            out.append(squares_line(starts[i])); i += 1
    return out


def text_of(r, c, where):
    global FIGHT_NOTES
    if FIGHT_NOTES is None: FIGHT_NOTES = notes_by_fight()
    L = ['#' * 100, head(r, c, where)]
    fl = from_line(r)
    if fl: L.append(fl)  # (where it came from: a card, staged, watched, the dice pinned -- 12-11; the docstring's WHERE A FIGHT CAME FROM)
    if c:
        L.append('POCKET CARD: q=%s | foes=%s | CR %s, %s | rung %s | result %s | HIS NOTES: %s'
                 % (c.get('q'), c.get('foes'), c.get('cr'), c.get('diff'), c.get('rung'), c.get('result'), json.dumps(c.get('notes') or '', ensure_ascii=False)))
    for t in FIGHT_NOTES.get(r.get('started'), []):
        L.append('HIS NOTES IN THIS FIGHT (the second game\'s NOTES): ' + json.dumps(t, ensure_ascii=False))
    L.append('PARTY: ' + json.dumps(r.get('party'), ensure_ascii=False))
    L.append('PARTY END: ' + json.dumps(r.get('partyEnd'), ensure_ascii=False))
    if r.get('opening'): L.append('OPENING: ' + json.dumps(r.get('opening'), ensure_ascii=False))
    if r.get('errors'): L.append('RECORD ERRORS: ' + json.dumps(r.get('errors'), ensure_ascii=False))
    tr = r.get('transcript') or []
    if tr:
        L.append("--- TRANSCRIPT (lines above a turn's == header belong to THAT turn; SQUARES under it: everyone's square as that turn began, the distance from the one whose turn it is)")
        L.extend(with_squares(tr, r.get('steps') or []))
    else:
        L.append('--- (no transcript -- the log:)')
        L.extend(str(t) for t in r.get('log') or [])
    if r.get('after'):  # (the floor's cards after the fight closed, till the party walked again, 12-03: deep16/js/record.js tailTick)
        L.append('--- AFTER (the floor\'s lines once the fight had closed, till the party walked again)')
        L.extend('      ' + str(t) for t in r['after'])
    return '\n'.join(L) + '\n'


def notes_since(since):
    """each NOTES file's new lines against the last file of the SAME box (its `from`: the second game's M menu, the Pocket DM's SITUATIONS, the scene simulator
    -- deep16/scenes.html, 11-25): three boxes write the one file name, and a file read against another box's draft reads as his own clear, written whole"""
    fs = []
    for p in files('hero_situations_feedback-*.json'):
        d = load(p)
        if isinstance(d, dict) and isinstance(d.get('notes'), str): fs.append((d.get('at') or saved_of(p, d), os.path.basename(p), d['notes'], d.get('from') or 'the second game', d.get('scenes')))
    fs.sort(key=lambda f: (f[0], f[1]))
    out, prev = [], {}
    for at, name, txt, box, scenes in fs:
        pv = prev.get(box, '')
        new = txt[len(pv):] if pv and txt.startswith(pv) else txt
        cleared = bool(pv) and not txt.startswith(pv)
        if at >= since and new.strip():
            one = '#' * 100 + '\nNOTES %s  (%s, %s)%s\n%s\n' % (at, name, box, '  -- his own clear: the box whole' if cleared else '  -- the new lines', new.strip('\n'))
            fresh = [s for s in (scenes if isinstance(scenes, list) else []) if isinstance(s, dict) and s.get('stamp') and s['stamp'] in new]
            if fresh: # (the scene simulator's: each new note's scene, line and marks, for the desk -- its stamp in the notes says the same in words)
                one += '  THE SCENES NOTED: ' + json.dumps([{k: s.get(k) for k in ('scene', 'line', 'who', 'said', 'marks', 'note')} for s in fresh], ensure_ascii=False) + '\n'
            out.append(one)
        prev[box] = txt
    return out


def cmd_new(args):
    if not args: raise SystemExit(__doc__)
    sv, nsl, out = args[0], 1, None
    if '--slices' in args: nsl = max(1, int(args[args.index('--slices') + 1]))
    if '--out' in args: out = args[args.index('--out') + 1]
    all_f = [(p, load(p)) for p in files() if kind(os.path.basename(p)) in ('deep16-play-record', 'pocket-dm-fights', 'pocket-dm')]
    all_f += [(p, d) for p, d in ((p, load(p)) for p in files() if kind(os.path.basename(p)) == 'hero_situations_feedback') if isinstance(d, dict) and isinstance(d.get('fightRecords'), list)]  # (a NOTES save with its fights, 12-03; one before it is not a fight file)
    best, where, cards = {}, {}, {}
    for p, d in all_f:
        for r, c in fights_of(p, d):
            if c and c.get('started'): cards[c['started']] = c
            if not r or not r.get('started'): continue
            k = r['started']; where.setdefault(k, set()).add(logical(p))
            best[k] = fuller(best[k], r) if k in best else r
    sp = os.path.join(DIR, sv) if not os.path.isabs(sv) else sv
    if not os.path.isfile(sp) and not os.path.isabs(sv): sp = find(sv) or sp  # (a file a tidy has moved under processed/, found by its name: 12-11)
    if os.path.isfile(sp):  # a file: every fight in no file saved up to its own save
        cut = saved_of(sp, load(sp)); since = cut
        old = set()
        for p, d in all_f:
            if saved_of(p, d) <= cut:
                old.update(r['started'] for r, c in fights_of(p, d) if r and r.get('started'))
        new = sorted(k for k in best if k not in old)
        tag = os.path.splitext(os.path.basename(sp))[0]
    else:
        since = stamp(sv); new = sorted(k for k in best if k >= since); tag = since[:16].replace(':', '')
    out = out or os.path.join(tempfile.gettempdir(), 'records-' + tag)
    os.makedirs(out, exist_ok=True)
    texts = [text_of(best[k], cards.get(k), where[k]) for k in new]
    total = sum(len(t) for t in texts); nsl = min(nsl, max(1, len(texts)))
    # (the slices in time order with the largest as small as it can be: the least cap that N slices can hold, found by halving, then filled to it --
    # the running-share cut left 44/36/15/65 KB on his 11-03 night's 18 fights)
    sizes = [len(t) for t in texts]

    def fill(cap):
        out, cur, s = [], [], 0
        for t, n in zip(texts, sizes):
            if cur and s + n > cap: out.append(cur); cur, s = [], 0
            cur.append(t); s += n
        if cur: out.append(cur)
        return out
    lo, hi = max(sizes) if sizes else 0, total
    while lo < hi:
        mid = (lo + hi) // 2
        if len(fill(mid)) <= nsl: hi = mid
        else: lo = mid + 1
    slices = fill(lo) if texts else [[]]
    for i, s in enumerate(slices):
        p = os.path.join(out, 'slice-%d-of-%d.txt' % (i + 1, len(slices)))
        with open(p, 'w', encoding='utf-8') as f: f.write(''.join(s))
        print('%s  %d fights  %d KB' % (p, len(s), sum(len(t) for t in s) // 1000))
    nt = notes_since(since)
    p = os.path.join(out, 'notes.txt')
    with open(p, 'w', encoding='utf-8') as f: f.write('\n'.join(nt))
    print('%s  %d saves with new lines' % (p, len(nt)))
    print('records: %d fights new since %s (of %d across %d files); cards for %d' % (len(new), since, len(best), len(all_f), sum(1 for k in new if k in cards)))
    return 0


def selftest():
    """WHERE A FIGHT CAME FROM, read (12-11, the records-tidy seat; the full gate's ALL_SCRIPTS): a made-up play-records/ -- a fight with its `from`, one whose
    card a NOTES stamp names, one a card answered two minutes after pairs with, one nothing pairs with, his own play -- each fight's FROM line as the docstring says"""
    import shutil, subprocess
    T = tempfile.mkdtemp(prefix='records-from-'); out = T + '-out'; bad, say = [], []
    def check(ok, what): (say if ok else bad).append(('ok    ' if ok else 'FAIL  ') + what)
    try:
        S = lambda h, m=0: '2026-12-01T%02d:%02d:00.000Z' % (h, m)
        def fight(n, h, fid='hwroper', **kw):
            x = {'v': 1, 'fight': fid, 'name': 'fight %d' % n, 'started': S(h), 'ended': S(h, 1), 'steps': [], 'party': [], 'transcript': ['== R1 a'], 'log': ['a']}
            x.update(kw); return x
        ts = {'foes': [{'id': 'stirge', 'name': 'Stirge', 'at': [9, 9], 'up': 'aloft 10 ft', 'dist': 10}, {'id': 'centipede', 'name': 'Giant Centipede', 'at': [9, 9], 'dist': 5}], 'allies': []}
        fs = [fight(1, 1, **{'from': {'door': 'fight=hwroper&watch&seed=1&tourrow=eyes-x-1211', 'card': 'eyes-x-1211', 'seed': '1', 'watched': True},
                             'steps': [{'round': 1, 'who': 'lymen', 'at': [9, 10], 'hp': 10, 'via': 'code', 'turnStart': ts}], 'transcript': ['== R1 lymen  hp 10  at 9,10  AI would: ']}),
              fight(2, 2), fight(3, 3), fight(4, 5, fid='crypt'),
              fight(5, 7, **{'from': {'door': 'innshow&beat=sacnone&tour=2', 'card': 'eyes-y-1211', 'staged': 'innshow beat=sacnone'}}),
              fight(6, 8, **{'from': {'door': 'resume=sylvia'}})]
        with open(os.path.join(T, 'deep16-play-record-2026-12-01-0900.json'), 'w', encoding='utf-8') as f: json.dump({'what': 'w', 'saved': S(9), 'fights': fs}, f)
        row = lambda i, at, url: {'id': i, 'eyes': True, 'title': 't', 'url': url, 'verdict': 'works', 'note': '', 'at': at}
        with open(os.path.join(T, 'situations-ear-file-2026-12-01-0900Z.json'), 'w', encoding='utf-8') as f:
            json.dump({'_readme': {}, 'saved_at': S(9), 'previous_save': None, 'items': [row('eyes-r-1211', S(2, 3), 'deep16/?fight=hwroper&watch&seed=1'), row('eyes-z-1211', S(6), 'deep16/?show=x')], 'game': {}}, f)
        with open(os.path.join(T, 'hero_situations_feedback-2026-12-01-0900Z.json'), 'w', encoding='utf-8') as f:
            json.dump({'game': 'DRAGONSLEEP', 'kind': 'hero-situations-feedback', 'v': 2, 'from': 'the second game', 'at': S(9),
                       'notes': "-- Sylvia's card · eyes-s-1211 · the roper · 2026-12-01 03:01Z · in the fight fight 3 (started %s) --\na note under the card\n" % S(3)}, f)
        p = subprocess.run([sys.executable, os.path.abspath(__file__), 'new', '2000-01-01', '--out', out], env=dict(os.environ, RECORDS_DIR=T, PYTHONIOENCODING='utf-8'), capture_output=True, text=True, encoding='utf-8')
        txt = ''.join(open(os.path.join(out, n), encoding='utf-8').read() for n in sorted(os.listdir(out)) if n.startswith('slice-')) if os.path.isdir(out) else p.stdout + p.stderr
        blocks = {}
        for b in txt.split('#' * 100)[1:]:
            m = re.search(r'name=fight (\d)', b)
            if m: blocks[int(m.group(1))] = b
        fr = lambda n: (re.search(r'^FROM .*$', blocks.get(n, ''), re.M) or [None])[0] if blocks.get(n) else None
        check(fr(1) == 'FROM  CARD eyes-x-1211 · watched (the AI played ours) · dice pinned seed=1  · door ?fight=hwroper&watch&seed=1&tourrow=eyes-x-1211', '1 a card\'s watched fight, pinned: %s' % fr(1))
        check(fr(5) is not None and fr(5).startswith('FROM  CARD eyes-y-1211 · STAGED innshow beat=sacnone  · door ?'), '5 a staged beat under her card: %s' % fr(5))
        check(fr(6) is not None and fr(6).startswith('FROM  his own play'), '6 his own play says so: %s' % fr(6))
        check(fr(3) is not None and fr(3).startswith('FROM  CARD eyes-s-1211 (his NOTES stamp') and 'a note under the card' in blocks.get(3, ''), '3 a card his NOTES stamp names, its note in the fight: %s' % fr(3))
        check(fr(2) is not None and 'likely a card (paired by time: eyes-r-1211, answered 180s after the fight began, its door names this fight' in fr(2) and 'PAIRED, not known' in fr(2), '2 paired by time, said as paired: %s' % fr(2))
        check(fr(4) is None and 4 in blocks, '4 a card answered an hour after the fight does not pair: %s' % fr(4))
        sq = (re.search(r'^ +SQUARES .*$', blocks.get(1, ''), re.M) or [''])[0].strip()
        check('Stirge 9,9 aloft 10 ft, 10 ft off | Giant Centipede 9,9 5 ft off' in sq, 'HOW HIGH: SQUARES says the stirge is aloft over the centipede: %s' % sq)
    finally:
        shutil.rmtree(T, ignore_errors=True); shutil.rmtree(out, ignore_errors=True)
    for s in say + bad: print(s)
    print('%s  records.py selftest (where a fight came from, how high): %d checks' % ('FAIL' if bad else 'ok', len(say) + len(bad)))
    return 1 if bad else 0


def main(argv):
    if argv and argv[0] == 'selftest': return selftest()
    if not argv or argv[0] not in ('list', 'new'): print(__doc__); return 1
    if not os.path.isdir(DIR): print('no play-records/ at', DIR); return 1
    return cmd_list() or 0 if argv[0] == 'list' else cmd_new(argv[1:])


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
