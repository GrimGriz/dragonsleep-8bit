"""dev/: fold the tester ladder's saved play records into one file, each fight once.

Every R on the tester ladder writes the whole kept record (js/record.js REC.save), so two saves share their fights. This reads each
deep16-play-record*.json in play-records/ (the combined file too, so a re-run folds new saves into it), keeps one copy of each fight
(a fight is its `fight` id and its `started` stamp, as js/record.js writes them), the fuller copy when two differ (one with its full log,
then the later `ended`, then the more steps), sorts them by `started`, and writes play-records/deep16-play-records-combined.json.
The files it folded move to play-records/merged/ (nothing is deleted); --keep leaves them where they are; --dry-run only counts.
Since 12-11 a desk's tidy (dev/records-tidy.py) moves what it has read under play-records/processed/: the play records there are folded too
(the merged/ folders' are in the combined file already, as ever), the combined file is rewritten where it lies, and only the files at the
folder's top move to merged/ (processed/merged/ once the tidy has put it there); the folder is records.py's (a worktree finds the shared one).

    python dev/merge-play-records.py [--keep] [--dry-run]
"""
import glob, json, os, sys, datetime

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import records
DIR = records.DIR
NAME = 'deep16-play-records-combined.json'
OUT = ([p for p in records.files(NAME) if 'merged' not in records.logical(p)] or [os.path.join(DIR, NAME)])[0]  # (where the combined file lies: the top, or under processed/)
WHAT = 'DEEP16 play record: ?ladder&party=ours, the player running our four (js/record.js)'


def fuller(a, b):
    """the better copy of one fight"""
    ka = ('log' in a, a.get('ended') or '', len(a.get('steps') or []))
    kb = ('log' in b, b.get('ended') or '', len(b.get('steps') or []))
    return a if ka >= kb else b


def main(argv):
    keep, dry = '--keep' in argv, '--dry-run' in argv
    files = sorted(glob.glob(os.path.join(DIR, 'deep16-play-record*.json')))
    files += [p for p in records.files('deep16-play-record*.json') if os.path.dirname(p) != DIR and not records.logical(p).startswith('merged') and p not in files]  # (under processed/, 12-11)
    files.sort(key=lambda p: (records.logical(p), p))  # (the order they had at the top before a tidy: a tie between two copies settles the same)
    if not files:
        print('no play records in', DIR); return 1
    seen, total, sources = {}, 0, []
    for f in files:
        d = json.load(open(f, encoding='utf-8'))
        fights = d.get('fights') or []
        sources.append({'file': os.path.basename(f), 'saved': d.get('saved'), 'fights': len(fights)})
        for x in fights:
            total += 1
            k = (x.get('fight'), x.get('started'))
            seen[k] = fuller(seen[k], x) if k in seen else x
    merged = sorted(seen.values(), key=lambda x: (x.get('started') or '', x.get('fight') or ''))
    print('%d files, %d fights in them, %d once each (%d repeats dropped)' % (len(files), total, len(merged), total - len(merged)))
    if dry: return 0
    # (the new file is written before anything moves)
    body = {'what': WHAT, 'saved': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z'),
            'merged': {'from': sources, 'fights': len(merged), 'repeats dropped': total - len(merged)}, 'fights': merged}
    tmp = OUT + '.tmp'
    json.dump(body, open(tmp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    os.replace(tmp, OUT)
    print('wrote', OUT)
    if not keep:
        dest = os.path.join(DIR, 'processed', 'merged') if os.path.isdir(os.path.join(DIR, 'processed', 'merged')) else os.path.join(DIR, 'merged'); os.makedirs(dest, exist_ok=True)
        for f in files:
            if os.path.abspath(f) == os.path.abspath(OUT) or os.path.dirname(os.path.abspath(f)) != os.path.abspath(DIR): continue  # (only the top's: a tidy's are where it put them)
            to = os.path.join(dest, os.path.basename(f))
            if os.path.exists(to): print('already in merged/, left:', os.path.basename(f)); continue
            os.replace(f, to)
        print('the folded files are in', dest)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
