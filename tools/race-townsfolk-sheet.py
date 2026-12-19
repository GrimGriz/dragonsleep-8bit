"""DEEP16 pipeline 2 (generated art): the generic townsfolk of the other races, walking -- a man and a woman a race, in all eight facings, standing in the
human folkman_p1's frame (fw 72, fh 64, ax 36, ay 60) so either can be dropped wherever a folkman_p1 walks. One entry a race in RACES.

    python tools/race-townsfolk-sheet.py                  (every race: deep16/art/folk<race>{man,woman}_p1.png/.json)
    python tools/race-townsfolk-sheet.py halforc          (one race)
    python tools/race-townsfolk-sheet.py halforc check    (also the review sheets: every row of every drawn view at 3x on navy, deep16/art-src/<race>-townsfolk/)

The art desk's townsfolk handoffs (art-wanted section 109 paste 2 onward, 12-02), each sorted out of Fresh to deep16/_src/<race>-townsfolk/handoff/: CUTTER-NOTES.md,
FRAME-MAP.csv (target, facing, action, frame, ..., original_source, left, top, right_exclusive, bottom_exclusive -- windows on the untouched pages in ORIGINALS/),
SOURCES/ (labelled), PREVIEWS-1X/ (the desk's diagnostic cuts: a guide, not what ships). Five drawn views S SE E NE N, Idle 4 and Walk 8; the portraits of the same
handoff are tools/portrait-sheet.py's (pt_gen<race>man, pt_gen<race>woman). The other four (elf, gnome, half-elf, halfling) wait in deep16/_src/Fresh/ for a
later cutter: sort one to deep16/_src/<race>-townsfolk/handoff/, read its notes, add its entry here.

The cut is tools/dwarf-costumes-sheet.py's, over tools/folkdwarf-town-sheet.py and tools/vivian-sheet.py: each window grown by PAD and drawn tight round the
figure (FD.tight), a page by its idle's median to the race's `tall`, a page with no idle matched to its view's idle (`match`), SW W NW the mirrors of SE E NE
(RULED 10-14), boxed down, snapped to the 64, outlined; every row in the human's 72-wide cell (`fw`) on its foot line (VS.AY set to the human's 60 here).
An entry's own keys:
  tall      the figure's height in px at the idle (the outline not counted)
  fix       {(target, facing, action): {'top'|'left'|'right'|'bottom': px}} -- a FRAME-MAP window the cutter corrected on the page
  keyed     pages of a colour-keyed study (the desk's lead-leg cuffs, a far leg tinted): the keys put back to plain cloth before the cut
  study     {target: {frame index: (page, window of the study's own drawing of that frame)}} -- a frame redrawn on a page of its own is scaled as the
            study's drawing of the same frame (`pagescale`), the study as its view's own idle page's walk frame 1 (`ownwalk`: that page's walk window)
  skin      ORCISH SKIN (js/sprites.js HALF-ORC SKIN, A RANGE): every orc or half-orc sheet is cut onto the palette's orc ramp and the engine swaps those four
            greens for a half-orc step when it loads the sheet -- so ALL the skin must land on the orc ramp and NOTHING else may. The skin is found by region
            (`core`: hue, saturation and value of the lit skin; `grow`: the shadows near it, `reach` px), turned to hue 78 at saturation 0.36 (the house's reskin,
            tools/portrait-sheet.py), and snapped twice: a 1x pixel whose block is half skin or more takes the orc ramp only, every other pixel the 64 less the
            orc ramp. Left GREEN on disk; the step is the engine's (S.SKIN).
"""
import csv, importlib.util, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_sp = importlib.util.spec_from_file_location('folkdwarf_town_sheet', os.path.join(ROOT, 'tools', 'folkdwarf-town-sheet.py'))
FD = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(FD)
VS = FD.VS
_sp = importlib.util.spec_from_file_location('portrait_sheet', os.path.join(ROOT, 'tools', 'portrait-sheet.py'))
PS = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(PS)

VS.AY = 60                      # (the human folkman_p1's foot line: this module's own copy of vivian-sheet.py, the other tools' untouched)
FW = 72                         # (folkman_p1's cell)
PAD = 14
BATCH = 'handoff/ORIGINALS'
VIEW = {'S': 'S', 'SE': 'SE', 'E': 'E', 'NE': 'NE', 'N': 'N'}
ROW = {'Idle': 'idle', 'Walk': 'walk'}
RAMPS = list(VS.P)              # (the palette's ramps by name)

RACES = {
    # THE HALF-ORC (12-02, the half-orc townsfolk cutter, on the lanes desk's brief; art-wanted section 109 paste 2): the art desk's half-orc townsfolk handoff.
    # The man rows 1-3 and the woman 4-6 of each view's page (Idle 1-4, Walk 1-4, Walk 5-8); the rear NE walk from its colour-keyed leg study (the man the top two
    # rows, the woman the bottom two; green and purple cuffs mark the lead legs, the man's far trouser leg tinted green), its frame 6 a separately drawn
    # replacement page ("keeps the purple-keyed foot planted and lifts the green-keyed foot behind"); the NE Idle from the original 24-pose NE page. Both adults
    # 54 px standing against the human's 50 (the notes). Its FRAME-MAP windows sit on the page's 256 px grid: the woman's NE Idle starts at y 768, her waist (the
    # drawings start at 690 -- the desk's own PREVIEWS-1X show her headless), her N and S walks lose 15 to 29 rows of hair: `grown` takes each window to its drawing.
    'halforc': dict(
        src='halforc-townsfolk', tall=54, avoid=['moss'],   # (no moss green on a half-orc: a skin edge that missed the orc snap would stay green at every step)
        looks=[('folkhalforcman_p1', 'Half-orc man', 'the generic half-orc man, his own clothes (the brown laced shirt, the trousers and boots)'),
               ('folkhalforcwoman_p1', 'Half-orc woman', 'the generic half-orc woman, her own clothes (the rust blouse, the cream rolled sleeves, the ponytail)')],
        keyed=('HALF-ORC-NE-WALK-LEG-STUDY.png', 'HALF-ORC-NE-WALK-FRAME-6.png'),
        # (the study's own frame 6 for each, the frame the replacement page redraws; and the NE page's own walk 1 the study is scaled to)
        # (windows grown to their drawings as the frame map's)
        study={'folkhalforcman_p1': {5: ('HALF-ORC-NE-WALK-LEG-STUDY.png', (520, 256, 660, 503))},
               'folkhalforcwoman_p1': {5: ('HALF-ORC-NE-WALK-LEG-STUDY.png', (520, 769, 660, 1014))}},
        ownwalk={'folkhalforcman_p1': ('HALF-ORC-NE.png', (65, 227, 210, 450)), 'folkhalforcwoman_p1': ('HALF-ORC-NE.png', (65, 912, 210, 1155))},
        skin=dict(core=((36, 90), 0.22, (0.25, 0.8)), grow=((26, 90), 0.18, (0.12, 0.72)), reach=3),
        hold=['walk: the rear NE lead change is carried by the cuffs the cut takes away -- check it reads at 1x (NW the same); the NE walk is the colour-keyed study\'s, '
              'its frame 6 the redrawn replacement scaled as the study\'s own frame 6',
              'the E view is slightly forward of full profile through the upper body (the art desk\'s own note)'],
        source='drawn by the art desk (the half-orc townsfolk handoff, 12-02: art-wanted section 109 paste 2, %s), cut by tools/race-townsfolk-sheet.py over '
               'tools/folkdwarf-town-sheet.py and tools/vivian-sheet.py; SW W NW mirrored; on the orc ramp, worn at a half-orc step (js/sprites.js S.SKIN); stock, laid on no map'),
}

# THE OTHER FOUR PEOPLES (12-02 evening, the Fresh cutter cutter-1202b, on the lanes desk's brief and Griz's "start a cutter for the other things in fresh"; art-wanted
# section 109 paste 2): the art desk's ELF-, GNOME-, HALF-ELF- and HALFLING-TOWNSFOLK handoffs, each in the half-orc's layout (the man rows 1-3 and the woman 4-6 of each
# view's page; the NE walk from the colour-keyed leg study, the man the top two rows and the woman the bottom two; the NE Idle from the original 24-pose NE page).
# The elf's and the half-elf's NE walk frame 6 is a separately drawn replacement page (the half-orc's way: `study`); the gnome's and the halfling's frame 6 is the
# study's own. ORDINARY SKIN: no `skin`, `orc` in `avoid` (nothing on the ramp the engine swaps), no S.SKIN line; the keyed pages still go through `unkey` and the
# cloth match (to1x_skin's first half). THE HEIGHTS ARE THE ART DESK'S (each CUTTER-NOTES.md): elf 46, half-elf 50 (the human's), halfling 24 (barefoot, stockier),
# gnome 22. `ownwalk` (the NE idle page's own walk 1) and `study` (the study's own drawing of frame 6) are read off the FRAME-MAP's own windows -- the NE idle's
# window moved by the S page's idle-to-walk step, the study's frame 6 between its 5 and 7 -- and `grown` takes each to its drawing (checked on the half-orc: the
# same drawings as its hand-set windows).
def _other(race, pfx, tall, avoid, man, woman, f6, notes):
    fm = list(csv.DictReader(open(os.path.join(VS.pix.SRC, race + '-townsfolk', 'handoff', 'FRAME-MAP.csv'), encoding='utf-8-sig'))) \
        if os.path.isfile(os.path.join(VS.pix.SRC, race + '-townsfolk', 'handoff', 'FRAME-MAP.csv')) else []
    def box(look, f, a, n):
        r = [r for r in fm if r['target'] == look and r['facing'] == f and r['action'] == a and r['frame'] == str(n)][0]
        return r['original_source'], tuple(int(r[k]) for k in ('left', 'top', 'right_exclusive', 'bottom_exclusive'))
    looks = [('folk%sman_p1' % race, '%s man' % notes[0], man), ('folk%swoman_p1' % race, '%s woman' % notes[0], woman)]
    own, study = {}, {}
    for look, _, _ in looks if fm else []:
        (_, si), (_, sw) = box(look, 'S', 'Idle', 1), box(look, 'S', 'Walk', 1)
        nfn, ni = box(look, 'NE', 'Idle', 1)
        dx, dy = sw[0] - si[0], sw[1] - si[1]
        q = (ni[3] - ni[1]) // 4         # (its middle half only: a whole moved window can reach the next row's drawing, and `grown` would join the two)
        own[look] = (nfn, (ni[0] + dx, ni[1] + dy + q, ni[2] + dx, ni[3] + dy - q))
        if f6:
            sfn, a = box(look, 'NE', 'Walk', 5)
            _, b = box(look, 'NE', 'Walk', 7)
            study[look] = {5: (sfn, ((a[0] + b[0]) // 2, a[1], (a[2] + b[2]) // 2, a[3]))}
    keyed = ('%s-NE-WALK-LEG-STUDY.png' % pfx,) + (('%s-NE-WALK-FRAME-6.png' % pfx,) if f6 else ())
    return dict(src=race + '-townsfolk', tall=tall, avoid=avoid, looks=looks, keyed=keyed, study=study, ownwalk=own,
                hold=['walk: the rear NE lead change is carried by the cuffs the cut takes away -- check it reads at 1x (NW the same); the NE walk is the colour-keyed '
                      'study\'s' + (', its frame 6 the redrawn replacement scaled as the study\'s own frame 6' if f6 else '')] + notes[1:],
                source='drawn by the art desk (the %s townsfolk handoff, 12-02: art-wanted section 109 paste 2, %%s), cut by tools/race-townsfolk-sheet.py over '
                       'tools/folkdwarf-town-sheet.py and tools/vivian-sheet.py; SW W NW mirrored; ordinary skin, off the orc ramp; stock, laid on no map' % notes[0].lower())


RACES['elf'] = _other('elf', 'ELF', 46, ['orc', 'fire'],
                      'the generic elf man, his own clothes (the olive sleeveless tunic over cream sleeves, the long brown hair)',
                      'the generic elf woman, her own clothes (the navy laced bodice, the cream blouse, the long dark hair)', True,
                      ['Elf', 'both 46 px against the human\'s 50 (the art desk\'s notes)'])
RACES['gnome'] = _other('gnome', 'GNOME', 22, ['orc', 'fire', 'red'],
                        'the generic gnome man, his own clothes (the ochre jacket, the white beard)',
                        'the generic gnome woman, her own clothes (the silver bun, the navy waistcoat, the plum skirt)', False,
                        ['Gnome', 'both 22 px (the art desk\'s notes): fine features are the portraits\'; the red ramp left out, as in their portraits (the tan skin snapped red)'])
RACES['halfelf'] = _other('halfelf', 'HALF-ELF', 50, ['orc', 'fire'],
                          'the generic half-elf man, his own clothes (the navy shirt, the brown hair and beard)',
                          'the generic half-elf woman, her own clothes (the brown waistcoat, the cream blouse, the hair up)', True,
                          ['Half-elf', 'both 50 px, the human\'s scale (the art desk\'s notes); the ear tips are clearest in the portraits'])
RACES['halfling'] = _other('halfling', 'HALFLING', 24, ['orc', 'fire', '#e8624a'],
                           'the generic halfling man, his own clothes (the red waistcoat, barefoot)',
                           'the generic halfling woman, her own clothes (the cream blouse, the olive sash, barefoot)', False,
                           ['Halfling', 'both 24 px, stockier than the 22 px gnomes, barefoot (the art desk\'s notes)'])
# THE NAVY KEY FOR THE FOUR PEOPLES (12-19, the re-cutter recut-1219): Griz on the half-elf man's N view, 12-11, "'north' facing half-elf man 'loses his head' due to
# inappropriate transparency", and at the card's door 12-19, "a giant slash in his neck under his ear where you see floor as if that part of his head/neck has been
# slashsed away" -- the back of his neck is drawn in a near-black shadow within 30 of the page's navy, and the house's flood from the window's edges took it with the
# ground. The 12-08 navy key (tools/vivian-sheet.py NAVY_1208: a tolerance of 10, the drawn ground shadow flooded away) was never laid on these eight looks
for _rc in ('elf', 'gnome', 'halfelf', 'halfling'):
    for _w in ('man', 'woman'):
        VS.NAVY_1208.setdefault('folk%s%s_p1' % (_rc, _w), 10)
# (and the three more dev/navy-key-1208-check.py found RED once it could read this tool: the half-orc man and woman and Rue Urtusk; and Hal, whom it names NOT
# JUDGED (his pages' navy spread 6.7, over its 6) with 47 frames it would flag: at 10 he was seen whole, holes in his dark coat and legs gone and no grain at
# his edges, before and after rendered at 4x -- Ingrith's way, 12-08)
for _lk in ('folkhalforcman_p1', 'folkhalforcwoman_p1', 'rue_p1', 'hal_p1'):
    VS.NAVY_1208.setdefault(_lk, 10)

# TWO NAMED PEOPLE, THE ARENA FAMILY'S HALF-ORC MEN (12-02 night, the Fresh cutter cutter-1202b; art-wanted 111 pastes 2 and 4): the art desk's RUE- and
# HAL-URTUSK-CUTTER-HANDOFFs, one sheet a facing (S SE E NE N, the man alone, Idle 4 above Walk 8), their FRAME-MAP read as the townsfolk's (windows(): `source_path`,
# `crop_*`) from the entry's own `batch`. Rue's South walk is printed in the order 4 1 6 7 5 3 2 8: the map's frame numbers are the playback order already. Both
# 50 px, a grown man's height (the notes). THE SKIN as the half-orc's: the town pages draw it a khaki olive (Hal's face hue ~46, saturation <= ~0.5) below their
# portraits' (Rue ~73, Hal ~62), down among the browns -- so hue 38 up (32 up beside it), and `smax` 0.56: Hal's brass badge sits at the same hue but saturated
# ~0.64, the gilt hilt and the belt below hue 30. Rue at step 1 in S.SKIN as his portrait; Hal at step 2, drawn yellower. `nogrow`: these maps' windows hold each
# whole drawing and the printed frame numbers lie just outside them.
for _key, _name, _who, _core, _grow, _hold in (
        ('rue', 'Rue Urtusk', 'Rue Urtusk, the arena family\'s scribe, his own clothes (the brown vest, the navy coat, the lute on his back, the writing case, the rapier)',
         ((38, 95), 0.22, (0.20, 0.80)), ((32, 95), 0.16, (0.10, 0.75)),
         ['walk: the South walk printed 4 1 6 7 5 3 2 8, cut in playback order; its 8 to 1 weight change is abrupt (the art desk\'s note)',
          'walk: the near and far boots are close in tone in the turning views, most in E (the art desk\'s note)']),
        ('hal', 'Hal Urtusk', 'Hal Urtusk, the arena family\'s shieldman, his own kit (the mail, the shield on his left arm, the sheathed longsword, the two handaxes behind)',
         ((38, 95), 0.22, (0.20, 0.80)), ((32, 95), 0.16, (0.10, 0.75)),
         ['walk: a knee or boot hides behind the other at contact in the diagonal and profile views, most in E (the art desk\'s note)'])):
    RACES[_key] = dict(src='%s/handoff-1202d' % _key, batch='handoff/source/%s_p1' % _key, tall=50, avoid=['moss', 'fire'],
                       looks=[('%s_p1' % _key, _name, _who)], skin=dict(core=_core, grow=_grow, reach=3, smax=0.56), nogrow=True, hold=_hold,
                       source='drawn by the art desk (the %s handoff, 12-02 night: art-wanted section 111, %%s), cut by tools/race-townsfolk-sheet.py over '
                              'tools/folkdwarf-town-sheet.py and tools/vivian-sheet.py; SW W NW mirrored; on the orc ramp, worn at a half-orc step (js/sprites.js S.SKIN); stock' % _name)

_pages = {}


def page(R, fn):
    k = (R['src'], fn)
    if k not in _pages:
        _pages[k] = np.asarray(Image.open(os.path.join(VS.pix.SRC, R['src'], R.get('batch', BATCH), fn)).convert('RGB')).astype(np.float32)
    return _pages[k]


def spans(on, lo, hi, join=3):
    """the runs of True in `on` that meet [lo, hi), merged across gaps of `join` -- (first, last + 1)"""
    idx = np.where(on)[0]; runs = []
    for i in idx:
        if runs and i - runs[-1][1] <= join:
            runs[-1][1] = i
        else:
            runs.append([i, i])
    mine = [r for r in runs if r[1] >= lo and r[0] < hi]
    return (min(r[0] for r in mine), max(r[1] for r in mine) + 1) if mine else (lo, hi)


def grown(R, fn, box, pad=PAD):
    """the window grown to its whole drawing, then drawn tight (FD.tight): the half-orc's FRAME-MAP windows sit on the page's 256 px grid and cut 30 rows of the
    woman's head off in N (the NE Idle from her waist) -- each window's rows grown to the runs of drawn rows (any channel 40 off the page's navy) that meet it in
    its own columns, its columns likewise in its rows; the rows of the frames above and below stand 15 px or more clear"""
    a = page(R, fn); H, W = a.shape[:2]
    x0, y0, x1, y1 = box
    navy = np.median(a[:, :6].reshape(-1, 3), 0)
    d = np.abs(a - navy).max(-1) > 40
    if R.get('nogrow'):   # (the Urtusks' maps: windows measured from each drawing with padding, the printed numbers outside -- grown, they took the numbers in)
        t = FD.tight(a, (x0, y0, x1, y1)); m = VS.figure(a[t[1]:t[3], t[0]:t[2]]); ys = np.where(m.any(1))[0]
        return t, int(ys[-1] - ys[0] + 1)
    y0, y1 = spans(d[:, x0:x1].sum(1) > 2, y0, y1)
    x0, x1 = spans(d[y0:y1].sum(0) > 2, x0, x1)
    y0, y1 = spans(d[:, x0:x1].sum(1) > 2, y0, y1)
    # (the foot of the cell 2 px under the drawn rows: the desk paints a faint ground shadow under the boots, 20 to 31 off the navy for 20 rows -- left
    # in, its darkest pixels join the boots and the foot line drops)
    cell = (max(0, x0 - pad), max(0, y0 - min(pad, 10)), min(W, x1 + pad), min(H, y1 + 2))
    t = FD.tight(a, cell)
    m = VS.figure(a[t[1]:t[3], t[0]:t[2]])
    ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]
    if ys[0] <= 1 or xs[0] <= 1 or xs[-1] >= m.shape[1] - 2:
        print('  WARNING: %s %s -- the figure meets its window\'s edge: clipped?' % (fn, box))
    return t, int(ys[-1] - ys[0] + 1)


def windows(R, look):
    out, H = [], {}
    rows = [r for r in csv.DictReader(open(os.path.join(VS.pix.SRC, R['src'], 'handoff', 'FRAME-MAP.csv'), encoding='utf-8-sig')) if r['target'] == look]
    for r in rows:
        if 'source_path' in r:   # (a named person's map, the Urtusks' 12-02 night: source_path, facing s|se|..., action idle|walk, crop_* -- read as the townsfolk's)
            r = dict(r, facing=r['facing'].upper(), action=r['action'].title(), original_source=os.path.basename(r['source_path']),
                     left=r['crop_left'], top=r['crop_top'], right_exclusive=r['crop_right_exclusive'], bottom_exclusive=r['crop_bottom_exclusive'])
        box = [int(r['left']), int(r['top']), int(r['right_exclusive']), int(r['bottom_exclusive'])]
        for k, v in R.get('fix', {}).get((look, r['facing'], r['action']), {}).items():
            box[['left', 'top', 'right', 'bottom'].index(k)] = v
        t, h = grown(R, r['original_source'], box)
        view, row, i = VIEW[r['facing']], ROW[r['action']], int(r['frame']) - 1
        out.append((R.get('batch', BATCH), view, row, i, r['original_source'], t))
        H[(view, row, i, r['original_source'])] = h
    for view in VIEW:
        for row, n in (('idle', 4), ('walk', 8)):
            got = sorted(w[3] for w in out if w[1] == view and w[2] == row)
            assert got == list(range(n)), (look, view, row, got)
    # pagescale: a page of the view with no idle, against the view's idle page (scale = the idle page's x this ratio): the study as the idle page's own walk 1,
    # a redrawn frame as the study's own drawing of it
    ps = {}
    for look_, (ofn, obox) in R.get('ownwalk', {}).items():
        if look_ != look:
            continue
        idle_fn = [w[4] for w in out if w[1] == 'NE' and w[2] == 'idle'][0]
        st = [w for w in out if w[1] == 'NE' and w[2] == 'walk' and w[3] == 0][0]
        ps[(BATCH, idle_fn)] = 1.0
        ps[(BATCH, st[4])] = grown(R, ofn, obox)[1] / float(H[('NE', 'walk', 0, st[4])])
        for i, (sfn, sbox) in R.get('study', {}).get(look, {}).items():
            rf = [w for w in out if w[1] == 'NE' and w[2] == 'walk' and w[3] == i][0]
            ps[(BATCH, rf[4])] = ps[(BATCH, sfn)] * grown(R, sfn, sbox)[1] / float(H[('NE', 'walk', i, rf[4])])
    return out, ps


# ---- the keys and the skin, done inside the cut's own box-down (VS.to1x) ----
_ctx = {}
ORIG_TO1X = VS.to1x


def unkey(rgb, fig):
    """a colour-keyed study's keys put back to plain cloth: the bright green and purple cuffs take the colour of the nearest unkeyed figure pixel; a far
    trouser leg tinted dark green (low, unlit, under the hands) turned to the trousers' brown, each pixel keeping its value"""
    h, s, v = PS.hsv(rgb)
    key = fig & (((h >= 75) & (h <= 165) & (s > 0.5) & (v > 0.35)) | ((h >= 250) & (h <= 325) & (s > 0.3) & (v > 0.3)))
    key = ndimage.binary_dilation(key, iterations=3) & fig        # (the antialiased fringe, olive where the lime meets the brown: left in, it read as skin)
    if key.any():
        src = fig & ~key
        _, (iy, ix) = ndimage.distance_transform_edt(~src, return_indices=True)
        rgb = rgb.copy(); rgb[key] = rgb[iy[key], ix[key]]
    H = rgb.shape[0]
    low = np.zeros_like(fig); low[int(H * 0.5):] = True
    h, s, v = PS.hsv(rgb)
    leg = fig & low & (h >= 48) & (h <= 150) & (s < 0.42) & (v < 0.42)
    if leg.any():
        rgb = PS.recolour(rgb, leg, 16, 0.38)
    return rgb


def skin_mask(rgb, fig, sk):
    h, s, v = PS.hsv(rgb)
    (c0, c1), cs, (cv0, cv1) = sk['core']
    (g0, g1), gs, (gv0, gv1) = sk['grow']
    core = fig & (h >= c0) & (h <= c1) & (s >= cs) & (v >= cv0) & (v <= cv1) & (s <= sk.get('smax', 1.0))   # (`smax`: a brass badge at the skin's hue is more saturated)
    core = ndimage.binary_opening(core, structure=np.ones((2, 2)))       # (a lone fleck of a boot or a belt is not skin)
    grow = fig & (h >= g0) & (h <= g1) & (s >= gs) & (v >= gv0) & (v <= gv1) & (s <= sk.get('smax', 1.0))
    return core | (ndimage.binary_dilation(core, iterations=sk['reach']) & grow)


def to1x_skin(rgb, mask, k, avoid=None, thin=None):
    R, fn = _ctx['race'], _ctx['fn']
    x = np.clip(rgb, 0, 255).astype(np.uint8)
    if fn in R.get('keyed', ()):
        x = unkey(x, mask)
    # (an ordinary-skinned race -- no `skin` -- passes here only for its keyed pages' unkeying and cloth match: no skin mask, the whole figure matched, and
    # its own `avoid`, which names `orc`, so nothing lands on the ramp the engine swaps)
    sm = skin_mask(x, mask, R['skin']) if R.get('skin') else np.zeros_like(mask)
    if fn in R.get('keyed', ()) and R.get('skin'):
        sm[int(sm.shape[0] * 0.58):] = False    # (no skin below the hands on a keyed page: the lit side of the green-tinted leg read as skin, specks at the knee)
    # the keyed pages' cloth drawn in other colours than the view's own page (the woman's study tunic redder and speckled, her frame 6 browner): their cloth matched,
    # channel by channel (mean and spread), to the view's Idle 1's -- portrait-sheet.py's `match`, Marta's way
    cloth = mask & ~sm
    if _ctx['key'][1:] == ('idle', 0) and _ctx['key'][0] == _ctx.get('refview'):
        _ctx['ref'] = (x[cloth].mean(0), x[cloth].std(0))
    if fn in R.get('keyed', ()) and _ctx.get('ref') is not None:
        mu, sd = x[cloth].astype(float).mean(0), x[cloth].astype(float).std(0)
        x = x.copy(); x[cloth] = np.clip(np.round((x[cloth] - mu) * (_ctx['ref'][1] / np.maximum(sd, 1e-6)) + _ctx['ref'][0]), 0, 255).astype(np.uint8)
    if not R.get('skin'):
        return ORIG_TO1X(x.astype(np.float32), mask, k, avoid)
    x = PS.recolour(x, sm, 78, 0.36).astype(np.float32)
    rest = ORIG_TO1X(x, mask, k, (avoid or []) + ['orc'])
    skin = ORIG_TO1X(x, mask, k, [r for r in RAMPS if r not in ('orc', 'outline')])
    h, w = mask.shape; nw, nh = max(1, round(w * k)), max(1, round(h * k))
    box = lambda m: np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((nw, nh), Image.BOX)).astype(np.float32)
    share = box(sm & mask) / np.maximum(box(mask), 1e-6)
    take = np.zeros(rest.shape[:2], bool); take[1:-1, 1:-1] = share >= 0.5
    take &= rest[..., 3] > 0
    out = rest.copy(); out[take] = skin[take]
    _ctx.setdefault('skinpx', 0); _ctx['skinpx'] += int(take.sum())
    return out


def cut_race(race, only=None):
    R = RACES[race]
    for look, name, who in R['looks']:
        if only and look != only:
            continue
        wins, ps = windows(R, look)
        VS.LOOKS[look] = dict(src=R['src'], windows=wins, tall=R['tall'], fw=FW, name=name, avoid=R.get('avoid'),
                              rows=[('idle', 5, 4), ('walk', 12, 8)], match={'walk': ('idle', 0)}, pagescale=ps,
                              hold=R['hold'], source=R['source'] % who)
        _ctx['race'] = R
        _cut_with_pages(look)
        print('  %s: pagescale %s' % (look, {k[1]: round(v, 4) for k, v in ps.items()}))


def _cut_with_pages(look):
    """VS.cut, its crops' box-down told which page each crop is from (the keyed pages are unkeyed, the rest not): VS.cut boxes its crops down in
    the windows' order (its `crops` dict)"""
    wins = VS.LOOKS[look]['windows']
    of = {(VS.FACE[w[1]], w[2], w[3]): w[4] for w in wins}
    real = VS.to1x
    fn1x = to1x_skin if _ctx['race'].get('skin') or _ctx['race'].get('keyed') else real
    order = [(VS.FACE[w[1]], w[2], w[3]) for w in wins]
    keyed = [c for c in order if of[c] in _ctx['race'].get('keyed', ())]
    _ctx['ref'], _ctx['refview'] = None, keyed[0][0] if keyed else None
    if keyed:   # (the view's Idle 1 boxed down before its keyed frames, so its colours are there to match to)
        assert order.index((keyed[0][0], 'idle', 0)) < min(order.index(c) for c in keyed), look
    it = iter(order)
    def per(rgb, mask, k, avoid=None, *a):
        _ctx['key'] = next(it); _ctx['fn'] = of[_ctx['key']]
        return fn1x(rgb, mask, k, avoid, *a)
    VS.to1x = per
    try:
        VS.cut(look)
    finally:
        VS.to1x = real


if __name__ == '__main__':
    races = [a for a in sys.argv[1:] if a in RACES] or list(RACES)
    for rc in races:
        cut_race(rc)
