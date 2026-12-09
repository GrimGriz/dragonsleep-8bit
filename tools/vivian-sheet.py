"""DEEP16 pipeline 2 (generated art): Vivian Venn's fight figures as the art desk draws them, beside the LPC composite she walks as (vivian_p0).

    python tools/vivian-sheet.py [vivian_p2|vivian_p3]          (writes deep16/art/<name>.png/.json; both with no name)
    python tools/vivian-sheet.py [name] check                   (also deep16/art-src/vivian/<name>-review.png: every row of every drawn view at 3x)

Each look is the art desk's ART-MC-VIVIAN-COMBAT redrawing vivian_p0 row for row (its notes: "Retain runtime key vivian_p0 and its existing row
semantics"), two batches a look, sorted to deep16/_src/vivian/ by _src/art-desk/heroes-1105-sort.py and heroes-1105b-sort.py:
  vivian_p2  look 1, the leather: her art-wanted section 37 identity (HEAD 1: the teal jacket open over the leather, the candle-knife):
             ORIGINAL-COMBAT-A-1105 (11-05) -- Idle 2, Walk 9 and Attack 6 in all five views, consolidating the 11-04 SE checkpoint (COMBAT-A-1104,
             kept as the reference, its SE-CONTACT-SOURCE re-roll no longer needed); COMBAT-B-1104 (11-04) -- Hurt 6 and Sit 3 in all five views.
  vivian_p3  "3B": the hood up, a slate-teal cloak over dark studded leather (the loose page "Vivian Venn -- Studded Leather: Open and Hooded", 3B), 11-05:
             3B-COMBAT-A-1105 -- Idle 2, Walk 9 and Attack 6 in all five views (its notes: the walk's contacts still candidates, the lead boot repeating
             in SE and S); 3B-COMBAT-B-1105 -- Hurt 6 and Sit 3 in all five.
Each drawing is read from its FRAME-MAP.csv window (the windows hold matte and no labels; both column spellings read): the navy by the window's edges,
the figure what is not navy or a navy hole bigger than HOLE.

Rows (vivian_p0's names): idle, walk, attack, hurt, sit; a row drawn in SE only carries `drawn` [SE, SW] and js/sprites.js shows the nearest. Facings
(RULED 10-14): S SE E NE N as drawn, SW W NW their mirrors. Scale, one a page: a page with an idle by its idle's median height to TALL (vivian_p0's top,
49 -- the notes' "top metadata 49"); a page of hurt and sit (drawn bigger: the head 1.16 x on vivian_p2's SE) by its Stagger to STAG, a stagger as tall
as her idle. A frame stands on its lowest row (AY, vivian_p0's 61); upright, by its torso's middle (the top 55%); down (hurt 5 and 6, the notes'
"register their pelvis to the same world position"), by its whole body's middle. Boxed down, snapped to the 64, outlined -- her auburn hair on the reds.
WORN BY HER ARMOUR (11-05, Griz: "They're meant to be alternate armor options (leather and studded)"): js/save.js SV.LOOK.vivian.armor -- Studded Leather
wears vivian_p3; anything else, the leather she starts in or none, vivian_p2 -- her own sheet, the LPC
vivian_p0 retired (11-05, Griz: "go ahead with look1 default retire LPC"). Attack's `release` 3: the blow on frame 4.
"""
import csv, importlib.util, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('pixelate', os.path.join(ROOT, 'tools', 'pixelate.py'))
pix = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(pix)
SRC = os.path.join(pix.SRC, 'vivian')
P = json.load(open(os.path.join(ROOT, 'deep16', 'palette.json'), encoding='utf-8'))['ramps']
OUTL = np.array([int(P['outline'][0][i:i + 2], 16) for i in (1, 3, 5)], np.uint8)

TALL, STAG = 49, 50
FH, AY = 64, 61
FACE = {'S': 0, 'SE': 7, 'E': 6, 'NE': 5, 'N': 4}
MIRROR = {1: 7, 2: 6, 3: 5}
ROWS = [('idle', 6, 2), ('walk', 10, 9), ('attack', 12, 6), ('hurt', 10, 6), ('sit', 2, 3)]   # (name, fps, frames: vivian_p0's)
GROUND = {('hurt', 4), ('hurt', 5)}
RELEASE = {'attack': 3}                    # (the blow lands on frame 4, zero-based 3: the house's standard, 117 attack rows -- Griz 11-05, "i think contact on frame 4 is standard?"; js/battle.js reads it)
BG_TOL, HOLE = 30, 400
AVOID = None
LOOKS = {
    'vivian_p2': dict(batches=('ORIGINAL-COMBAT-A-1105', 'COMBAT-B-1104', 'SHORTBOW-1126'), name='Vivian',
                      rows=ROWS + [('shortbow', 12, 6)], release={'attack': 3, 'shortbow': 3},
                      # shortbow (11-26): pages with no idle; each view's page scaled so its drawing 1 (bow low, arms down: nothing above the crown, nothing below the soles --
                      # measured; the bow tips and the arrow rise over the head in 2-4) stands as tall as the view's idle 0 -- (row, frame, own frame)
                      match={'shortbow': ('idle', 0, 0)},
                      bootpivot=('shortbow',),
                      thin={'shortbow': (0.12, 0.55)},   # (the bowstring and the arrow's shaft are 2-4 source px: kept as pale pixels, see to1x)
                      hold=['walk: the contacts still alike in some views, the lead boot repeating in S (the art desk\'s own notes; the fix asked, attempt 1 of 2)',
                            'S and N attack: check the blade reads toward the target at game size (the art desk\'s own note)'],
                      source='drawn by the art desk (VIVIAN-ORIGINAL-OUTFIT-COMBAT-BATCH-A, 11-05, all five views -- it consolidates the 11-04 SE checkpoint, kept in '
                             '_src/vivian/COMBAT-A-1104 -- and ART-MC-VIVIAN-COMBAT batch B, 11-04: her art-wanted section 37 identity), cut by tools/vivian-sheet.py; '
                             'SW W NW mirrored; worn in leather (js/save.js SV.LOOK.vivian.armor)'),
    'vivian_p3': dict(batches=('3B-COMBAT-A-1105', '3B-COMBAT-B-1105', 'SHORTBOW-1126'), name='Vivian',
                      rows=ROWS + [('shortbow', 12, 6)], release={'attack': 3, 'shortbow': 3}, match={'shortbow': ('idle', 0, 0)}, thin={'shortbow': (0.12, 0.55)}, bootpivot=('shortbow',),   # (as vivian_p2's)
                      hold=['walk: the contacts are the art desk\'s candidates, the lead boot repeating in SE and S (its own note)',
                            'S and N attack: the blade sweeps across the screen at the contact; check it reads toward the target (its own note)',
                            'N and the back views: a studded panel at the lower back the outfit page does not show (its own note)'],
                      source='drawn by the art desk (VIVIAN-3B-COMBAT batches A and B, 11-05: the hood up, the slate-teal cloak over dark studded leather), '
                             'cut by tools/vivian-sheet.py; SW W NW mirrored; worn in Studded Leather (js/save.js SV.LOOK.vivian.armor)'),
    # her town figure as the candle girl, the tray of candles on its strap (11-05, Griz: "world poses are in Fresh", for her recruitment on Vice row): the art desk's
    # VIVIAN-CANDLE-GIRL-TOWN-RECRUITMENT, sorted to CANDLE-TOWN-1105 -- Idle 4 in all five views (the rear loops barely move, its own note), and an SE candle sale 6
    # drawn bigger, matched to SE Idle 1 (its note: "Match the sale to SE Idle 1"); she stands on Vice row in it till she joins (js/company.js CO.TOWNSHEET)
    'viviancandle_p1': dict(batches=('CANDLE-TOWN-1105',), name='Vivian', rows=[('idle', 4, 4), ('sale', 4, 6)], match={'sale': ('idle', 0)}, perview=True,
                            hold=['the sale, frame 3: the lifted candle is thicker than the taper of frame 4, and one candle on the tray drops out (the art desk\'s own note)'],
                            source='drawn by the art desk (VIVIAN-CANDLE-GIRL-TOWN-RECRUITMENT, 11-05: her town figure as the candle girl), cut by tools/vivian-sheet.py; SW W NW mirrored; '
                                   'worn by the vivian npc on Vice row till she joins (js/company.js CO.TOWNSHEET)'),
}


def col(r, *names):
    for n in names:
        if r.get(n) not in (None, ''):
            return r[n]
    raise KeyError(names)


def windows(look):
    """[(batch, view, row, frame index, file, box)] from the look's FRAME-MAP.csv files -- or its own `windows` (tools/katarina-sheet.py: a frame map given as a table)"""
    if LOOKS[look].get('windows'):
        return LOOKS[look]['windows']
    out = []
    for batch in LOOKS[look]['batches']:
        for r in csv.DictReader(open(os.path.join(SRC, batch, 'FRAME-MAP.csv'), encoding='utf-8-sig')):
            if r.get('cutter_target') not in (None, '') and r['cutter_target'] != look:   # (SHORTBOW-1126: one CSV holds both looks, told apart by `cutter_target`)
                continue
            box = tuple(int(col(r, *n)) for n in (('x0', 'left'), ('y0', 'top'), ('x1_exclusive', 'right_exclusive', 'x1'), ('y1_exclusive', 'bottom_exclusive', 'y1')))
            ri = r.get('runtime_index_0_based') or r.get('runtime_index')
            out.append((batch, col(r, 'view', 'facing'), col(r, 'row', 'action'), int(ri) if ri not in (None, '') else int(r['frame_1_based']) - 1,
                        col(r, 'file', 'source'), box))   # (`facing` and `source` -- 'SOURCE/<page>.png' under the batch -- are the 11-26 spellings)   # (no runtime index: the one-based frame less one)
    return out


NAVY_1208 = {   # THE NAVY KEY, 12-08 -- each look here cut at a navy tolerance of 10 and its drawn ground shadow flooded away (`shadow`, tools/doran-sheet.py's rule),
    # over its own `bgtol` and the house's 30. Griz on 12-07: Halldor "transparent pieces, like Pyro's heels", Hedda "missing pieces ala torvald", the sect's blade
    # "sprites lost to transparency, too close to navy?", Ragna "see through pieces": their dark cloth is drawn within 30 of the page's navy, and the flood from the
    # window's edges ate it (the sect's blade lost a quarter of himself at game size). dev/navy-key-1208-check.py found the same, at game size, in every look below;
    # the pages' navy is flat (borders within 5), so 10 keeps no grain. Pyro's greaves, 12-05 (b25c469e), were the first. The cutter seat recut-1208
    l: 10 for l in ('vivian_p2', 'vivian_p3', 'asdis_p1', 'dragger_p2', 'folkdwarf_lampkeeper_p1', 'folkdwarf_cook_p1', 'folkdwarf_survivor_p1', 'gatewatch_p2',
                    'katarina_p1', 'katarina_p2', 'ulf_p1', 'thyra_p1', 'geir_p1', 'dagny_p1', 'ragna_p1', 'ketil_p1', 'halldor_p1', 'hedda_p1', 'torvald_p1',
                    'sectblade_p1', 'brann_p1', 'gudrun_p1', 'nellvey_p2', 'pyro_p1', 'roadpatrol_p2', 'halldor_p2', 'brann_p2', 'hedda_p2', 'sectblade_p2',
                    'trooperpike_p2', 'torvald_p2', 'trooper_p2', 'trooper_p1', 'drillsergeant_p1', 'trooperxbow_p2', 'ingrith_p1')}   # (ingrith_p1: her pages' navy is less flat
    # (borders within 10), so the check names her NOT JUDGED; at 10 she was seen whole with no grain at her edges, before and after rendered, and kept)


def shadowed(a):
    """a drawn ground shadow: the navy darkened -- under 38, blue over red by 6 to 28 (tools/doran-sheet.py figure()'s `shadow`, Gennet's walk); the outline's black has no blue"""
    br = a[..., 2] - a[..., 0]
    return (a.max(-1) < 38) & (br >= 6) & (br <= 28) & (a[..., 1] <= a[..., 2])


def figure(a, trim=False, box=None, tol=None, shadow=False):
    bg = np.median(np.concatenate([a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3), a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3)]), axis=0)
    near = np.linalg.norm(a - bg, axis=2) < (tol or BG_TOL)   # (`tol`, a look's `bgtol`: Tobin's trousers, 11-21, drawn within 30 of the navy -- at 20 his legs stay)
    if shadow:                                        # (`shadow`: the drawn ground shadow flooded with the navy from the edges, never a hole inside -- NAVY_1208)
        fl0, _ = ndimage.label(near | shadowed(a))
        e0 = set(np.unique(np.concatenate([fl0[0], fl0[-1], fl0[:, 0], fl0[:, -1]]))) - {0}
        near = near | (np.isin(fl0, list(e0)) & shadowed(a))
    lab, n = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = ndimage.sum(near, lab, range(1, n + 1))
    fg = ~(np.isin(lab, list(edge)) | np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > HOLE]))
    fl, fn = ndimage.label(fg)
    sz = ndimage.sum(fg, fl, range(1, fn + 1))
    keep = [i + 1 for i, s in enumerate(sz) if s > 0.005 * sz.max()]     # (specks of the matte's dither out)
    if trim:                                          # (`trim`: windows cut on approximate boundaries -- a neighbour's edge reaching in at the side goes, the frame's own pieces stay)
        big = int(np.argmax(sz)) + 1; objs = ndimage.find_objects(fl)
        keep = [k for k in keep if k == big or (objs[k - 1][1].start > 0 and objs[k - 1][1].stop < a.shape[1])]
    if box is not None:                               # (`box`: the art desk's own box round the drawing, in the window's terms -- a piece that touches it stays, a printed
        bx0, by0, bx1, by1 = box; objs = ndimage.find_objects(fl)   # label or a frame number beside it goes: katarina_p2's FRAME-MAP diagnostic boxes, 11-11)
        keep = [k for k in keep if objs[k - 1][1].start < bx1 and objs[k - 1][1].stop > bx0 and objs[k - 1][0].start < by1 and objs[k - 1][0].stop > by0]
    return np.isin(fl, keep)


def to1x(rgb, mask, k, avoid=None, thin=None):
    """`thin` (amin, cmin): a block the figure covers less than half but at least `amin`, whose figure colour is pale (every channel of 0..1 at least `cmin`), is kept
    as a pixel of that colour, drawn after the outline -- a bowstring two source px wide is a third of a pixel at 1x, and the 0.5 cut loses it (shortbow, 11-26)"""
    h, w = mask.shape; nw, nh = max(1, round(w * k)), max(1, round(h * k))
    al = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).resize((nw, nh), Image.BOX)).astype(np.float32) / 255
    pm = rgb.astype(np.float32) * mask[..., None]
    c = np.stack([np.asarray(Image.fromarray(np.clip(pm[..., i], 0, 255).astype(np.uint8)).resize((nw, nh), Image.BOX)).astype(np.float32) for i in range(3)], -1)
    c = c / np.maximum(al[..., None], 1e-6) / 255
    solid = al >= 0.5
    o = np.zeros((nh + 2, nw + 2, 4), np.uint8)
    s2 = np.zeros((nh + 2, nw + 2), bool); s2[1:-1, 1:-1] = solid
    sn = pix.snap(c, avoid if avoid is not None else AVOID)
    o[1:-1, 1:-1][solid, :3] = sn[solid]; o[s2, 3] = 255
    e = np.zeros_like(s2); e[1:, :] |= s2[:-1, :]; e[:-1, :] |= s2[1:, :]; e[:, 1:] |= s2[:, :-1]; e[:, :-1] |= s2[:, 1:]
    o[e & ~s2, :3] = OUTL; o[e & ~s2, 3] = 255
    if thin:
        th = (al >= thin[0]) & ~solid & (c.min(-1) >= thin[1])
        o[1:-1, 1:-1][th, :3] = sn[th]; o[1:-1, 1:-1][th, 3] = 255
    return o


def to1x_mode(rgb, mask, k, avoid=None):
    """to1x with `down` 'mode' (a look's): every source pixel snapped to the 64 first, then each 1x pixel the colour most of its block's figure pixels hold --
    thin light shapes keep their colour where the box's mean mixes them into the dark between them (the skeleton's bones and ribs went brown, 11-26)"""
    h, w = mask.shape; nw, nh = max(1, round(w * k)), max(1, round(h * k))
    al = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).resize((nw, nh), Image.BOX)).astype(np.float32) / 255
    q = np.clip(rgb, 0, 255).astype(np.uint8).reshape(-1, 3)
    pk = (q[:, 0].astype(np.int64) << 16) | (q[:, 1].astype(np.int64) << 8) | q[:, 2]
    uq, inv = np.unique(pk, return_inverse=True)
    sn = pix.snap((np.stack([(uq >> 16) & 255, (uq >> 8) & 255, uq & 255], -1).astype(np.float32) / 255)[None], avoid if avoid is not None else AVOID)[0]
    sk = (sn[:, 0].astype(np.int64) << 16) | (sn[:, 1].astype(np.int64) << 8) | sn[:, 2]
    cu, ci = np.unique(sk, return_inverse=True)
    pal = ci[inv.reshape(-1)].reshape(h, w)                      # (each source pixel's colour of the 64, as an index into cu)
    blk = ((np.arange(h) * nh // h)[:, None] * nw + (np.arange(w) * nw // w)[None, :])
    cnt = np.bincount((blk * len(cu) + pal)[mask], minlength=nh * nw * len(cu)).reshape(nh, nw, len(cu))
    best = cu[cnt.argmax(-1)]
    solid = (al >= 0.5) & (cnt.sum(-1) > 0)
    o = np.zeros((nh + 2, nw + 2, 4), np.uint8)
    s2 = np.zeros((nh + 2, nw + 2), bool); s2[1:-1, 1:-1] = solid
    o[1:-1, 1:-1][solid, :3] = np.stack([(best >> 16) & 255, (best >> 8) & 255, best & 255], -1)[solid].astype(np.uint8); o[s2, 3] = 255
    e = np.zeros_like(s2); e[1:, :] |= s2[:-1, :]; e[:-1, :] |= s2[1:, :]; e[:, 1:] |= s2[:, :-1]; e[:, :-1] |= s2[:, 1:]
    o[e & ~s2, :3] = OUTL; o[e & ~s2, 3] = 255
    return o


def cut(look):
    L = LOOKS[look]
    pages, crops, pageof, gnd, cwin = {}, {}, {}, {}, {}
    src = os.path.join(pix.SRC, L['src']) if L.get('src') else SRC      # (`src`: another figure's folder under _src -- Katarina's)
    for w in windows(look):
        batch, view, row, i, fn, (x0, y0, x1, y1) = w[:6]
        if (batch, fn) not in pages:
            pages[(batch, fn)] = np.asarray(Image.open(os.path.join(src, batch, fn)).convert('RGB')).astype(np.float32)
        a = pages[(batch, fn)][y0:y1, x0:x1]
        nb = (w[6][0] - x0, w[6][1] - y0, w[6][2] - x0, w[6][3] - y0) if len(w) > 6 and w[6] else None   # (a window's 7th: the drawing's own box on the page, katarina_p2)
        m = figure(a, L.get('trim', False), nb, NAVY_1208.get(look, L.get('bgtol')), **({'shadow': True} if look in NAVY_1208 else {})); ys, xs = np.where(m)   # (NAVY_1208, above; `shadow` passed only there -- tools/crewman-sheet.py and fresh1201.py wrap figure() with four arguments)
        sl = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
        if len(w) > 7 and w[7] is not None:   # (a window's 8th: the ground line's y on the page -- brann_p2's jumping chop, 11-20: a frame off the floor stands above it, not on its lowest pixel)
            gnd[(FACE[view], row, i)] = w[7] - y0 - sl[0].start
        if len(w) > 8 and w[8] is not None:   # (a window's 9th: the crown's y on the page, read by its tool -- dmsergeant_p2, 11-25: the greatsword held up before his helmet
            cwin[(FACE[view], row, i)] = w[8] - y0 - sl[0].start   #  fills a row as wide as `crownw` asks; the tool reads the helmet's first run that is not steel)
        crops[(FACE[view], row, i)] = (a[sl], m[sl]); pageof[(FACE[view], row, i)] = (batch, fn, view) if L.get('perview') else (batch, fn)   # (`perview`: a page of several views drawn at several sizes -- one scale a view)
    # one scale a page: by its idle to TALL, else by its stagger to STAG
    scale = {}
    MT, SA = L.get('match') or {}, L.get('scaleas') or {}
    TG = L.get('tallground')   # (`tallground`: a frame's height is its crown to its ground line, not its drawing's -- trooperpike_p2, 11-20: the pike past the boots in S and N)
    CW = L.get('crownw')       # (`crownw`: the crown is the first row at least this many source px wide, not the drawing's top -- dragger_p2, 11-24: the pike's tip over his head in N)
    crown = {c: int(np.where(m.sum(1) >= CW)[0][0]) for c, (_, m) in crops.items()} if CW else {}
    crown.update(cwin)
    HT = lambda c: (gnd[c] if TG and c in gnd else crops[c][1].shape[0]) - crown.get(c, 0)
    for pg in set(pageof.values()):
        mine = [c for c, p in pageof.items() if p == pg]
        idle = [HT(c) for c in mine if c[1] == 'idle']
        stag = [crops[c][1].shape[0] for c in mine if c[1] == 'hurt' and c[2] == 0]
        own = any(c[1] in MT or c[1] in SA for c in mine)   # (a page the look scales itself: no stagger rule -- katarina_p2's fall)
        scale[pg] = L.get('tall', TALL) / float(np.median(idle)) if idle else STAG / float(stag[0]) if stag and not own else None   # (`tall`: a figure's own height -- the inn's women stand 47)
    PS = L.get('pagescale') or {}   # (`pagescale`: the art desk's own scale for each page, {(batch, file): k} -- brann_p2, 11-20: a page takes its view's idle page's scale
    for pg in [p for p in scale if scale[p] is None and p in PS]:   # times the ratio of the two, where "as the Attack" drew his E and N Falls a third too tall)
        v = [c[0] for c, p in pageof.items() if p == pg][0]
        ip = [p for c, p in pageof.items() if c[0] == v and c[1] == 'idle' and scale.get(p) and p in PS]
        if ip:
            scale[pg] = scale[ip[0]] * PS[pg] / PS[ip[0]]
    for _ in range(4):   # (in turn: a page matched to a page matched in its turn -- katarina_p2's prone to the fall, the fall to the attack, the attack to the idle)
        for pg in [p for p in scale if scale[p] is None and (MT or SA)]:
            mine = [c for c, p in pageof.items() if p == pg]
            sa = [c for c in mine if c[1] in SA]   # (`scaleas`: a page drawn at another page's size -- katarina_p2's fall at its attack's, the one-action pages of one call)
            if sa:
                k = [scale[p] for c, p in pageof.items() if c[1] == SA[sa[0][1]] and c[0] == sa[0][0] and scale.get(p)]
                if k:
                    scale[pg] = k[0]; continue
            # `match`: a page of one row drawn bigger -- the candle sale -- scaled so its first frame stands as tall as the view's frame it names; or (11-11, katarina_p2) its own
            # frame of another number, by width ('w') where the figure lies -- (row, frame[, own frame[, 'w']])
            c0 = [c for c in mine if c[1] in MT and c[2] == (MT[c[1]][2] if len(MT[c[1]]) > 2 else 0)]
            if c0:
                v, row = c0[0][0], c0[0][1]; tgt = (v, MT[row][0], MT[row][1]); dim = 1 if len(MT[row]) > 3 and MT[row][3] == 'w' else 0
                if scale.get(pageof.get(tgt)):
                    scale[pg] = (HT(tgt) * scale[pageof[tgt]] / float(HT(c0[0])) if dim == 0 else
                                 crops[tgt][1].shape[dim] * scale[pageof[tgt]] / float(crops[c0[0]][1].shape[dim]))
    for pg in [p for p in scale if scale[p] is None]:   # (a page of one re-drawn frame -- vivian_p2's SE-CONTACT-SOURCE, attack 4: its batch's page of the same view)
        v = [c[0] for c, p in pageof.items() if p == pg][0]
        scale[pg] = [scale[p] for c, p in pageof.items() if p[0] == pg[0] and c[0] == v and scale.get(p)][0]
    for pg, k in (L.get('absscale') or {}).items():   # (`absscale`: the art desk's own scale for each page, {(batch, file): k} -- drider_p1, 12-01: a spider's height is no body height, each page is
        if pg in scale:                               #  drawn at its own size and the desk gave each its preview scale; wins over every rule above)
            scale[pg] = k
    cells = {}
    RS = None
    if L.get('reskin'):   # (`reskin`: an orc's or half-orc's drawn skin turned to the palette's orc ramp before the snap -- tools/portrait-sheet.py reskin(), the
        _rs = importlib.util.spec_from_file_location('portrait_sheet', os.path.join(ROOT, 'tools', 'portrait-sheet.py'))   # Silverton orcs' town figures' way
        RS = importlib.util.module_from_spec(_rs); _rs.loader.exec_module(RS)   # in tools/keeper-town-sheet.py; Hask's, 11-21)
    for c, (rgb, m) in crops.items():
        if RS is not None:
            rgb = RS.reskin(np.clip(rgb, 0, 255).astype(np.uint8), m, **L['reskin']).astype(np.float32)
        o = (to1x_mode if L.get('down') == 'mode' else to1x)(rgb, m, scale[pageof[c]], L.get('avoid'), *([L['thin'][c[1]]] if c[1] in L.get('thin', {}) and L.get('down') != 'mode' else []))
        al = o[..., 3] > 0; ys = np.where(al.any(1))[0]
        if (c[1], c[2]) in L.get('ground', GROUND):   # (`ground`: a look's own lying frames -- katarina_p2's fall and prone)
            cx = ndimage.center_of_mass(al)[1]
        elif c[1] in L.get('bootpivot', ()):   # (`bootpivot`: rows centred by the middle of the boots, the lowest 6 rows' extent, not the torso -- the shortbow's bow held out to
            bx = np.where(al[ys[-1] - 5:ys[-1] + 1].any(0))[0]   #  one side; the offset the view's idle 0 has between its boots' middle and its torso's is kept, below)
            cx = (bx.min() + bx.max()) / 2.0
        else:
            top = al.copy(); top[ys[0] + int((ys[-1] - ys[0]) * 0.55):] = False
            cx = ndimage.center_of_mass(top)[1]
        cells[c] = (o, cx, int(round(gnd[c] * scale[pageof[c]])) + 1 if c in gnd else ys[-1])   # (the ground line in the 1x frame's rows: to1x's one-pixel outline above)
    def bootmid(o):
        a_ = o[..., 3] > 0; r_ = np.where(a_.any(1))[0][-1]; b_ = np.where(a_[r_ - 5:r_ + 1].any(0))[0]
        return (b_.min() + b_.max()) / 2.0
    for c in [c for c in cells if c[1] in L.get('bootpivot', ())]:   # (a `bootpivot` row's cx is its boots' middle less its view's idle 0's boots-to-torso offset: her feet stand
        io, icx, _ = cells[(c[0], 'idle', 0)]                       #  where the idle's do -- planted through the row, no hop at the change of animation)
        o, cx, foot = cells[c]; cells[c] = (o, cx - (bootmid(io) - icx), foot)
    for mf, src in MIRROR.items():
        for (f, row, i) in [c for c in list(cells) if c[0] == src]:
            o, cx, foot = cells[(f, row, i)]
            cells[(mf, row, i)] = (np.ascontiguousarray(o[:, ::-1]), o.shape[1] - 1 - cx, foot)
    anims, blocks, y = {}, [], 0
    for name, fps, n in L.get('rows', ROWS):
        fs = [f for f in range(8) if (f, name, 0) in cells]
        reach = max(max(cx, o.shape[1] - cx) for f in fs for i in range(n) for (o, cx, foot) in [cells[(f, name, i)]])
        fw = int(2 * np.ceil(reach + 2)); ax = fw // 2
        if L.get('fw'):   # (`fw`: a look kept in its old sheet's cell, every row as wide -- the skeleton's two drawn looks in skeleton_p1's 96, 11-26; a frame past it is a fault)
            assert fw <= L['fw'], (look, name, fw, L['fw'])
            fw = L['fw']; ax = fw // 2
        blk = np.zeros((8 * FH, n * fw, 4), np.uint8)
        for f in fs:
            for i in range(n):
                o, cx, foot = cells[(f, name, i)]
                dx, dy = int(round(ax - cx)), AY - foot
                h, w = o.shape[:2]
                cy0, cx0 = f * FH + max(0, dy), i * fw + max(0, dx)
                sy, sx = max(0, -dy), max(0, -dx)
                hh, ww = min(h - sy, FH - max(0, dy)), min(w - sx, fw - max(0, dx))
                sub = o[sy:sy + hh, sx:sx + ww]; dst = blk[cy0:cy0 + hh, cx0:cx0 + ww]
                put = sub[..., 3] > 0; dst[put] = sub[put]
        a = dict(y=y, fw=fw, fh=FH, ax=ax, ay=AY, frames=n, fps=fps)
        if name in L.get('release', RELEASE):   # (`release`: a look's own cue frames -- katarina_p2's blow lands on frame 3, her mirror out on 4)
            a['release'] = L.get('release', RELEASE)[name]
        if len(fs) < 8:
            a['drawn'] = fs                          # (SE and its mirror: js/sprites.js shows the nearest drawn facing)
        anims[name] = a; blocks.append(blk); y += 8 * FH
    W = max(b.shape[1] for b in blocks)
    sheet = np.zeros((y, W, 4), np.uint8); yy = 0
    for b in blocks:
        sheet[yy:yy + b.shape[0], :b.shape[1]] = b; yy += b.shape[0]
    Image.fromarray(sheet, 'RGBA').save(os.path.join(ROOT, 'deep16', 'art', look + '.png'), optimize=True)
    i0 = anims['idle']
    meta = dict(image='art/%s.png' % look, fw=i0['fw'], fh=FH, ax=i0['ax'], ay=AY, top=L.get('tall', TALL), anims=anims, name=L['name'], hold=L['hold'], source=L['source'])
    with open(os.path.join(ROOT, 'deep16', 'art', look + '.json'), 'w', encoding='utf-8', newline='\n') as f_:
        json.dump(meta, f_, indent=1)
    print('%s: %dx%d, rows %s; scale %s' % (look, W, y, ', '.join('%s %d@%dpx%s' % (n_, a_['frames'], a_['fw'], ' drawn ' + str(a_['drawn']) if 'drawn' in a_ else '') for n_, a_ in anims.items()),
                                          ', '.join('%s %.4f' % ('/'.join(pg[1:]), k) for pg, k in sorted(scale.items()))))
    if 'check' in sys.argv:
        Z = 3; out = os.path.join(ROOT, 'deep16', 'art-src', L.get('src', 'vivian')); os.makedirs(out, exist_ok=True)
        tiles = []
        for name, fps, n in L.get('rows', ROWS):
            a = anims[name]
            for f in ([7] if 'drawn' in a else [0, 7, 6, 5, 4]):
                tiles.append(sheet[a['y'] + f * FH:a['y'] + (f + 1) * FH, :a['fw'] * a['frames']])
        rv = Image.new('RGBA', (W * Z, len(tiles) * FH * Z), (12, 20, 40, 255))
        for j, t in enumerate(tiles):
            rv.alpha_composite(Image.fromarray(t, 'RGBA').resize((t.shape[1] * Z, FH * Z), Image.NEAREST), (0, j * FH * Z))
        rv.save(os.path.join(out, look + '-review.png'), optimize=True)
        print('review:', os.path.join(out, look + '-review.png'))


if __name__ == '__main__':                            # (tools/katarina-sheet.py loads this file for its cutter, and runs its own look)
    _sl = importlib.util.spec_from_file_location('sleeprow', os.path.join(ROOT, 'tools', 'sleeprow.py')); SLEEP = importlib.util.module_from_spec(_sl); _sl.loader.exec_module(SLEEP)
    for lk in [a for a in sys.argv[1:] if a in LOOKS] or list(LOOKS):
        if 'sleep' not in sys.argv:   # (`sleep`: the sleep row alone, laid on the sheet as it stands -- tools/sleeprow.py, art-wanted 116, 12-08)
            cut(lk)
        if lk in SLEEP.HERO: SLEEP.add(lk)   # (a sheet cut again gets its sleep row laid again)
