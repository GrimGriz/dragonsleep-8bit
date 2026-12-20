"""DEEP16 pipeline 2 (generated art): the Line Guard at rest with his shield -- guard_p2's `idle` and `walk` rows replaced in place.

    python tools/guard-shield-sheet.py          (replaces the two rows in deep16/art/guard_p2.png and notes it in its .json)
    python tools/guard-shield-sheet.py check    (also dev/visions/guard/idle-shield.png and walk-shield.png, every facing at 2x on the navy)

(2026-12-19, the cutter seat cut2-1219, started by the lanes desk of 12-19; art-wanted 140.) His NOTES of 12-11: "Spear shield guys in last one need shield
idle, push looks like they pulled the shield out of their bum". The art desk's GUARD-P2-140-CUTTER-HANDOFF, extracted from Fresh to
deep16/_src/guard/2026-12-19-ART-WANTED-140-SHIELD/ (the zip stays in Fresh for the desk): five drawn views (HEAD 1 SE, 2 NE, 3 S, 4 E, 5 N), Idle 4 and Walk 8 each,
the round shield on the left forearm and the spear upright in the right hand. The desk cut its own cells: cuts/HEAD-<n>-<view>-<IDLE|WALK>-<frame>.png, 96 x 96
transparent, the boots on y 76 -- guard_p2's own cell and anchor (48, 76), so each cell goes in as the desk placed it (read 12-19: every view's box and centre
within a pixel of the old rows'), only snapped to the house's 64 with hard alpha. SW W NW mirrored from SE E NE about the anchor (RULED 10-14): the mirrored
views carry the shield on the right arm, as every mirrored sheet of the house does.

The rows are replaced where they stand (idle y 0, walk y 768) and their fps kept (4, 9), so every later row of the sheet is untouched. THE ORDER, if guard_p2 is
ever rebuilt whole: tools/folk-costume-sheet.py, tools/guard-spear-sheet.py, tools/guard-soldiering-sheet.py, then this.
"""
import os, sys, json, importlib.util
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('spidersheet', os.path.join(ROOT, 'tools', 'spider-sheet.py'))
sp = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(sp)
ART = os.path.join(ROOT, 'deep16', 'art')
NAME = 'guard_p2'
BATCH = os.path.join('guard', '2026-12-19-ART-WANTED-140-SHIELD')
HEAD = {'SE': 1, 'NE': 2, 'S': 3, 'E': 4, 'N': 5}
FACE = {'S': 0, 'SE': 7, 'E': 6, 'NE': 5, 'N': 4}   # (the sheet's facings: S SW W NW N NE E SE)
MIRROR = {1: 7, 2: 6, 3: 5}
ROWS = [('idle', 'IDLE', 4), ('walk', 'WALK', 8)]
NOTE = (' -- idle and walk with the shield at rest drawn by the art desk (GUARD-P2-140, 12-19: art-wanted 140, the round shield on the left forearm, five views), '
        'put in place of the 77 rows by tools/guard-shield-sheet.py')


def cells(row, n):
    F = sp.src_folder(BATCH); out = {}
    for fc, f in FACE.items():
        out[f] = []
        for i in range(n):
            a = np.asarray(Image.open(os.path.join(F, 'cuts', 'HEAD-%d-%s-%s-%02d.png' % (HEAD[fc], fc, row, i + 1))).convert('RGBA'))
            assert a.shape == (96, 96, 4), (fc, row, i, a.shape)
            out[f].append(sp.snap(a))
    for mf, src in MIRROR.items():                     # (the cell's centre is x 48, the anchor: a flip about the cell's middle column pair, as the sheet's other mirrors)
        out[mf] = [np.ascontiguousarray(c[:, ::-1]) for c in out[src]]
    return out


def add(check=False):
    sheet = np.asarray(Image.open(os.path.join(ART, NAME + '.png')).convert('RGBA')).copy()
    meta = json.load(open(os.path.join(ART, NAME + '.json')))
    FW, FH = meta['fw'], meta['fh']
    shown = {}
    for row, label, n in ROWS:
        a = meta['anims'][row]
        assert a['frames'] == n and a.get('fw', FW) == FW and a.get('fh', FH) == FH, (row, a)
        y0, fr = a['y'], cells(label, n)
        blk = np.zeros((8 * FH, sheet.shape[1], 4), np.uint8)
        for f in range(8):
            for i, c in enumerate(fr[f]):
                blk[f * FH:(f + 1) * FH, i * FW:(i + 1) * FW] = c
        sheet[y0:y0 + 8 * FH] = blk
        shown[row] = blk[:, :n * FW]
    if NOTE not in meta.get('source', ''):
        meta['source'] = meta.get('source', '') + NOTE
    Image.fromarray(sheet, 'RGBA').save(os.path.join(ART, NAME + '.png'), optimize=True)
    json.dump(meta, open(os.path.join(ART, NAME + '.json'), 'w'), indent=1)
    print('  %s: idle 4 and walk 8 replaced in all eight facings (the shield at rest, art-wanted 140)' % NAME)
    if check:
        d = os.path.join(ROOT, 'dev', 'visions', 'guard'); os.makedirs(d, exist_ok=True)
        for row, blk in shown.items():
            cv = np.zeros(blk.shape[:2] + (3,), np.uint8); cv[...] = (14, 22, 52)
            for f in range(8):
                cv[f * FH + meta['ay'], :] = (90, 70, 50)
            al = blk[..., 3:4] / 255.0; cv = (blk[..., :3] * al + cv * (1 - al)).astype(np.uint8)
            Image.fromarray(cv).resize((cv.shape[1] * 2, cv.shape[0] * 2), Image.NEAREST).save(os.path.join(d, '%s-shield.png' % row))
        print('  dev/visions/guard/idle-shield.png, walk-shield.png')


if __name__ == '__main__':
    add('check' in sys.argv[1:])
