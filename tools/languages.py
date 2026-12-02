"""THE LANGUAGES ON THE BLOCKS (12-02, the fixes seat; the grid's rules lane, his 11-26 "should a shambling mound count as a person (re command, et al)"):
every SRD 5.1 stat block's **Languages** line, by the block's name, written to deep16/data/languages.js as D16.LANGS { 'shambling mound': '—', ... }.
The game reads it through a creature's block name (deep16/js/grimoire.js M.speaksNone): Command -- "The spell has no effect if the target is undead, if it
doesn't understand your language" -- passes over a creature whose line is a bare dash. Sources: srd/monsters/*.md, srd/19-misc-creatures.md, srd/20-npcs.md.
Run: python tools/languages.py   (then python tools/deep16-build.py for the stamp)"""
import glob, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sorted(glob.glob(os.path.join(ROOT, 'srd', 'monsters', '*.md'))) + [os.path.join(ROOT, 'srd', '19-misc-creatures.md'), os.path.join(ROOT, 'srd', '20-npcs.md')]
OUT = os.path.join(ROOT, 'deep16', 'data', 'languages.js')


def main():
    langs = {}
    for f in SRC:
        name = None
        for ln in open(f, encoding='utf-8'):
            m = re.match(r'^#{2,3} (.+?)\s*$', ln)
            if m:
                name = m.group(1).strip().lower()
                continue
            m = re.match(r'^\*\*Languages\*\*\s*(.*?)\s*$', ln)
            if m and name:
                langs.setdefault(name, m.group(1))
                name = None
    body = ',\n'.join('  %s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in sorted(langs.items()))
    js = ("/* DEEP16 -- every SRD 5.1 stat block's Languages line by the block's name (lower case), WRITTEN BY tools/languages.py from srd/ -- do not edit by hand.\n"
          "   12-02, the fixes seat: Command and its kin read it (deep16/js/grimoire.js M.speaksNone); a bare dash is a creature with no language. */\n"
          "'use strict';\n(window.D16 = window.D16 || {}).LANGS = {\n" + body + "\n};\n")
    open(OUT, 'w', encoding='utf-8', newline='\n').write(js)
    none = sorted(k for k, v in langs.items() if re.match(r'^[—–-]\s*$', v))
    print('languages: %d blocks, %d with none' % (len(langs), len(none)))


if __name__ == '__main__':
    main()
