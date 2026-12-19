"""DEEP16 pipeline 2 (generated art): the art desk's basilisk pages -> basilisk_p1, a creature new to the grid (10-22, the monster cutter seat's
third run, on Griz's "close the desk but have the cutter run us out of usage for the week. See y'all tueday").

    python tools/basilisk-sheet.py            # deep16/art/basilisk_p1.png + .json

Sources (the art desk's, in the main checkout's deep16/_src/basilisk/ART-17/ -- a worktree reads them there): ART-17 (10-21), all five views
in one delivery, one action a page on two printed bands (Flinch and Prone on one): HEAD 1 SE (its page 1 an identity sheet, not cut), HEAD 2
NE, HEAD 3 S, HEAD 4 E, HEAD 5 N; Idle 6, Walk 8, Gaze 6, Bite 6, Flinch 4, Fall 6, Prone 2. The pages' names carry their view and action
(ART-17_HEAD-1_PAGE-2_SE_Idle.png): _src/art-desk/sort-delivery.py did not take them for pages, so the seat copied them out of the received
folder, each sha256 checked against the zip's manifest.
What each became: idle, walk, gaze (js/traits.js M.gazeSave plays it as the gaze falls), attack <- Bite, flinch, hurt <- Fall (played once),
prone <- Prone played backwards. Facings: the five views as drawn, SW, W and NW the mirrors of SE, E and NE.
The boxes by the seat's draft (each page's bodies clustered into the manifest's printed bands; each frame's x its body's middle -- the
numbers sit beside the long tails and claws, too faint for the reader; each strip from 30 px over the highest foot to the next band, so the
digits and labels beside the feet blank whole; the white letters and soft digits boxed besides).
Cut, scaled and placed by tools/artdesk.py. Its size (the seat's call): 32 px side-on (a long, low eight-legged lizard, its head up), 40 from
the front and from behind -- the identity page's stills disagree with themselves (front 341, side 235, back 446 px; the art desk calls them
inadequate), so not by them. A later page by its first frame against its view's Idle 1, a Fall page by its Fall 1, a Prone page by its
Prone 2 if it stands (else its Prone 1 -- see STAND_OF). Two passes: the second tones every page per channel to its own view's first-pass
idle, the SE and NE to the E's.
"""
import os, sys, json
import importlib.util
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, 'tools', name + '.py'))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod
pix, AD = _load('pixelate'), _load('artdesk')

NAME = 'basilisk_p1'
FW, FH, AX, AY = 112, 57, 56, 50            # (E's bite and tail 54 px each side, S's crest 48 up; 57 tall since 12-19 for SINK_FAR's 3 px)
STAND = {'side': 32, 'S': 40, 'N': 40}

def R(*rows):
    """a page's rows: (row, band, label strip, n, xs) -> artdesk's rows and the numbers by hand"""
    return [(r, b, s, n) for r, b, s, n, _ in rows], {r: xs for r, _, _, _, xs in rows}

SPEC = {
  'H1P2': (dict(file='ART-17_HEAD-1_PAGE-2_SE_Idle.png', W=1536, text=[(34, 409, 53, 437), (34, 875, 53, 904), (51, 409, 75, 437), (51, 875, 75, 904), (73, 409, 91, 437), (73, 875, 91, 903), (89, 416, 113, 437), (89, 882, 113, 903), (265, 894, 290, 922), (268, 428, 287, 456), (751, 428, 774, 456), (751, 894, 774, 922), (1245, 428, 1268, 455), (1245, 894, 1268, 922)]),
           R(('idle', (0, 0, 1536, 554), (390, 554), 3, [282, 774, 1263]), ('idle_b', (0, 555, 1536, 1021), (851, 1021), 3, [285, 773, 1265]))),
  'H1P3': (dict(file='ART-17_HEAD-1_PAGE-3_SE_Walk.png', W=1536, text=[(23, 410, 48, 438), (23, 860, 48, 888), (46, 417, 71, 438), (46, 866, 71, 888), (69, 410, 85, 438), (69, 860, 86, 888), (86, 410, 109, 438), (86, 860, 109, 888), (228, 888, 251, 916), (230, 432, 248, 460), (594, 432, 617, 460), (594, 888, 616, 916), (958, 432, 981, 460), (958, 888, 981, 916), (1328, 432, 1352, 460), (1328, 888, 1351, 916)]),
           R(('walk', (0, 0, 1536, 539), (373, 539), 4, [232, 595, 964, 1329]), ('walk_b', (0, 540, 1536, 1021), (827, 1021), 4, [227, 588, 957, 1322]))),
  'H1P4': (dict(file='ART-17_HEAD-1_PAGE-4_SE_Gaze.png', W=1536, text=[(20, 416, 41, 442), (20, 861, 61, 887), (39, 421, 79, 442), (57, 866, 79, 887), (76, 421, 98, 442), (76, 866, 98, 887), (255, 878, 277, 905), (265, 429, 280, 456), (747, 883, 768, 909), (748, 434, 769, 460), (1249, 431, 1271, 457), (1249, 885, 1271, 911)]),
           R(('gaze', (0, 0, 1536, 558), (387, 558), 3, [279, 771, 1265]), ('gaze_b', (0, 559, 1536, 1021), (830, 1021), 3, [274, 766, 1256]))),
  'H1P5': (dict(file='ART-17_HEAD-1_PAGE-5_SE_Bite.png', W=1536, text=[(29, 369, 52, 399), (29, 797, 52, 828), (51, 375, 70, 399), (51, 803, 70, 828), (55, 369, 67, 379), (55, 797, 67, 807), (68, 369, 90, 399), (68, 797, 90, 828), (88, 375, 111, 399), (88, 803, 111, 828), (301, 855, 323, 883), (302, 422, 320, 450), (783, 422, 804, 450), (788, 855, 809, 883), (1247, 422, 1269, 450), (1248, 855, 1269, 883)]),
           R(('attack', (0, 0, 1536, 542), (365, 542), 3, [299, 775, 1259]), ('attack_b', (0, 543, 1536, 1021), (799, 1021), 3, [306, 790, 1251]))),
  'H1P6': (dict(file='ART-17_HEAD-1_PAGE-6_SE_Flinch.png', W=2172, text=[(39, 592, 179, 622), (327, 551, 347, 581), (840, 551, 865, 581), (1357, 551, 1383, 581), (1900, 551, 1926, 581)]),
           R(('flinch', (0, 0, 2172, 721), (488, 721), 4, [296, 834, 1348, 1877]))),
  'H1P7': (dict(file='ART-17_HEAD-1_PAGE-7_SE_Fall.png', W=1536, text=[(25, 426, 47, 453), (25, 874, 47, 901), (44, 432, 67, 453), (44, 880, 67, 901), (64, 425, 81, 453), (65, 874, 81, 901), (81, 426, 98, 453), (81, 874, 98, 901), (263, 880, 287, 907), (267, 435, 284, 462), (756, 435, 779, 462), (756, 880, 779, 907), (1254, 435, 1277, 462), (1254, 880, 1277, 907)]),
           R(('hurt', (0, 0, 1536, 551), (389, 551), 3, [267, 757, 1255]), ('hurt_b', (0, 552, 1536, 1021), (825, 1021), 3, [281, 771, 1258]))),
  'H1P8': (dict(file='ART-17_HEAD-1_PAGE-8_SE_Prone.png', W=1774, text=[(51, 743, 183, 777), (481, 743, 504, 777), (1311, 743, 1339, 777)]),
           R(('prone', (0, 0, 1774, 884), (669, 884), 2, [485, 1328]))),
  'H2P1': (dict(file='ART-17_HEAD-2_PAGE-1_NE_Idle.png', W=1536, text=[(33, 433, 50, 461), (33, 899, 50, 926), (49, 433, 71, 461), (49, 899, 71, 926), (71, 433, 87, 461), (71, 899, 87, 927), (86, 440, 108, 461), (86, 905, 108, 926), (270, 874, 294, 902), (272, 409, 293, 437), (756, 874, 779, 902), (757, 409, 779, 437), (1238, 409, 1261, 437), (1238, 874, 1261, 902)]),
           R(('idle', (0, 0, 1536, 521), (383, 521), 3, [324, 796, 1280]), ('idle_b', (0, 522, 1536, 1021), (847, 1021), 3, [324, 797, 1282]))),
  'H2P2': (dict(file='ART-17_HEAD-2_PAGE-2_NE_Walk.png', W=1536, text=[(29, 435, 52, 462), (29, 898, 51, 926), (49, 441, 71, 462), (49, 905, 71, 926), (69, 435, 88, 462), (69, 898, 88, 926), (87, 435, 108, 462), (87, 898, 108, 926), (238, 883, 260, 910), (240, 414, 260, 442), (608, 414, 630, 442), (618, 883, 640, 910), (970, 414, 992, 442), (970, 883, 993, 910), (1325, 414, 1348, 442), (1325, 883, 1347, 910)]),
           R(('walk', (0, 0, 1536, 531), (389, 531), 4, [283, 653, 1011, 1358]), ('walk_b', (0, 532, 1536, 1021), (853, 1021), 4, [279, 649, 1011, 1361]))),
  'H2P3': (dict(file='ART-17_HEAD-2_PAGE-3_NE_Gaze.png', W=1536, text=[(30, 432, 52, 459), (30, 908, 52, 936), (49, 438, 72, 459), (49, 914, 72, 936), (68, 438, 90, 459), (68, 914, 109, 936), (88, 438, 109, 459), (270, 885, 294, 913), (273, 410, 294, 438), (758, 410, 780, 438), (758, 885, 781, 913), (1239, 410, 1261, 438), (1239, 885, 1261, 913)]),
           R(('gaze', (0, 0, 1536, 532), (388, 532), 3, [326, 800, 1282]), ('gaze_b', (0, 533, 1536, 1021), (859, 1021), 3, [327, 803, 1286]))),
  'H2P4': (dict(file='ART-17_HEAD-2_PAGE-4_NE_Bite.png', W=1536, text=[(34, 436, 108, 463), (269, 898, 294, 926), (272, 409, 293, 438), (756, 409, 779, 438), (756, 898, 779, 926), (1269, 409, 1293, 438), (1271, 898, 1293, 926)]),
           R(('attack', (0, 0, 1536, 531), (379, 531), 3, [324, 809, 1300]), ('attack_b', (0, 532, 1536, 1021), (860, 1021), 3, [313, 807, 1290]))),
  'H2P5': (dict(file='ART-17_HEAD-2_PAGE-5_NE_Flinch.png', W=2172, text=[(37, 578, 166, 609), (292, 577, 315, 609), (814, 577, 839, 609), (1326, 577, 1352, 609), (1867, 578, 1895, 610)]),
           R(('flinch', (0, 0, 2172, 721), (523, 721), 4, [316, 844, 1345, 1894]))),
  'H2P6': (dict(file='ART-17_HEAD-2_PAGE-6_NE_Fall.png', W=1536, text=[(33, 436, 55, 463), (33, 887, 55, 915), (51, 442, 75, 463), (52, 893, 75, 915), (72, 436, 91, 463), (72, 887, 90, 915), (90, 436, 108, 463), (90, 887, 108, 915), (272, 414, 293, 443), (272, 870, 296, 898), (755, 415, 779, 443), (760, 870, 783, 899), (1240, 415, 1263, 443), (1240, 870, 1263, 899)]),
           R(('hurt', (0, 0, 1536, 517), (385, 517), 3, [312, 796, 1288]), ('hurt_b', (0, 518, 1536, 1021), (837, 1021), 3, [328, 806, 1283]))),
  'H2P7': (dict(file='ART-17_HEAD-2_PAGE-7_NE_Prone.png', W=1774, text=[(70, 727, 196, 759), (517, 701, 543, 737), (1329, 701, 1357, 737)]),
           R(('prone', (0, 0, 1774, 884), (650, 884), 2, [597, 1384]))),
  'H3P1': (dict(file='ART-17_HEAD-3_PAGE-1_S_Idle.png', W=1536, text=[(26, 253, 41, 277), (26, 737, 41, 762), (39, 253, 59, 277), (39, 737, 59, 762), (58, 253, 74, 277), (58, 737, 74, 762), (72, 259, 92, 277), (72, 743, 92, 762), (103, 253, 124, 277), (103, 737, 124, 762), (324, 969, 346, 994), (327, 464, 344, 489), (778, 464, 799, 489), (778, 969, 799, 993), (1247, 464, 1268, 489), (1247, 969, 1268, 994)]),
           R(('idle', (0, 0, 1536, 499), (421, 499), 3, [335, 788, 1258]), ('idle_b', (0, 500, 1536, 1021), (907, 1021), 3, [335, 792, 1259]))),
  'H3P2': (dict(file='ART-17_HEAD-3_PAGE-2_S_Walk.png', W=1536, text=[(25, 258, 48, 283), (25, 740, 48, 766), (46, 264, 68, 283), (46, 746, 67, 766), (65, 258, 81, 283), (65, 740, 81, 766), (79, 258, 100, 283), (79, 740, 100, 766), (280, 948, 301, 973), (287, 448, 305, 472), (633, 448, 655, 472), (635, 948, 656, 973), (973, 448, 994, 472), (983, 948, 1005, 973), (1332, 448, 1355, 472), (1333, 948, 1354, 973)]),
           R(('walk', (0, 0, 1536, 510), (408, 510), 4, [302, 640, 988, 1344]), ('walk_b', (0, 511, 1536, 1021), (901, 1021), 4, [287, 639, 989, 1344]))),
  'H3P3': (dict(file='ART-17_HEAD-3_PAGE-3_S_Gaze.png', W=1536, text=[(36, 251, 60, 279), (36, 739, 60, 766), (58, 256, 83, 279), (58, 744, 83, 766), (79, 256, 102, 279), (79, 744, 102, 766), (99, 257, 122, 279), (99, 744, 122, 766), (323, 948, 346, 974), (327, 462, 343, 487), (776, 462, 797, 487), (776, 948, 798, 974), (1246, 462, 1267, 487), (1246, 949, 1267, 974)]),
           R(('gaze', (0, 0, 1536, 496), (406, 496), 3, [337, 786, 1256]), ('gaze_b', (0, 497, 1536, 1021), (888, 1021), 3, [337, 786, 1258]))),
  'H3P4': (dict(file='ART-17_HEAD-3_PAGE-4_S_Bite.png', W=1536, text=[(25, 248, 46, 273), (25, 719, 46, 745), (43, 253, 58, 273), (43, 725, 58, 745), (45, 248, 56, 257), (45, 719, 56, 729), (54, 248, 72, 273), (54, 720, 72, 745), (69, 253, 90, 273), (69, 725, 90, 745), (324, 463, 341, 488), (330, 937, 353, 963), (760, 463, 782, 488), (776, 937, 798, 963), (1258, 937, 1279, 963), (1267, 463, 1289, 488)]),
           R(('attack', (0, 0, 1536, 500), (410, 500), 3, [332, 784, 1274]), ('attack_b', (0, 501, 1536, 1021), (874, 1021), 3, [336, 793, 1266]))),
  'H3P5': (dict(file='ART-17_HEAD-3_PAGE-5_S_Flinch.png', W=2172, text=[(30, 386, 162, 418), (410, 643, 430, 675), (900, 643, 927, 675), (1402, 643, 1429, 675), (1908, 643, 1935, 675)]),
           R(('flinch', (0, 0, 2172, 721), (578, 721), 4, [424, 917, 1426, 1925]))),
  'H3P6': (dict(file='ART-17_HEAD-3_PAGE-6_S_Fall.png', W=1536, text=[(23, 248, 43, 273), (23, 724, 43, 749), (40, 254, 62, 273), (40, 729, 62, 749), (58, 248, 76, 273), (58, 724, 76, 749), (75, 248, 92, 273), (75, 724, 92, 749), (292, 937, 315, 963), (300, 463, 317, 488), (746, 464, 768, 488), (752, 937, 773, 962), (1236, 464, 1258, 488), (1246, 937, 1268, 962)]),
           R(('hurt', (0, 0, 1536, 527), (407, 527), 3, [310, 782, 1303]), ('hurt_b', (0, 528, 1536, 1021), (885, 1021), 3, [295, 780, 1287]))),
  'H3P7': (dict(file='ART-17_HEAD-3_PAGE-7_S_Prone.png', W=2172, text=[(52, 358, 207, 395), (712, 631, 735, 666), (1500, 643, 1528, 677)]),
           R(('prone', (0, 0, 2172, 721), (598, 721), 2, [676, 1487]))),
  'H4P1': (dict(file='ART-17_HEAD-4_PAGE-1_E_Idle.png', W=1536, text=[(25, 387, 41, 414), (25, 804, 41, 831), (39, 387, 60, 414), (39, 804, 60, 831), (58, 387, 74, 414), (58, 804, 74, 831), (72, 394, 94, 414), (72, 810, 93, 831), (270, 816, 293, 842), (272, 401, 288, 427), (769, 401, 791, 427), (769, 816, 791, 842), (1262, 401, 1284, 427), (1262, 816, 1284, 842)]),
           R(('idle', (0, 0, 1536, 614), (353, 614), 3, [294, 795, 1287]), ('idle_b', (0, 615, 1536, 1021), (769, 1021), 3, [288, 795, 1286]))),
  'H4P2': (dict(file='ART-17_HEAD-4_PAGE-2_E_Walk.png', W=1536, text=[(25, 391, 49, 417), (25, 797, 49, 823), (46, 397, 67, 417), (46, 803, 67, 823), (64, 391, 79, 417), (64, 797, 79, 823), (76, 391, 98, 417), (76, 797, 98, 823), (228, 801, 251, 828), (231, 400, 249, 427), (607, 401, 630, 428), (607, 801, 630, 828), (967, 401, 990, 428), (967, 801, 990, 828), (1317, 401, 1341, 428), (1317, 801, 1340, 828)]),
           R(('walk', (0, 0, 1536, 612), (353, 612), 4, [243, 625, 983, 1345]), ('walk_b', (0, 613, 1536, 1021), (752, 1021), 4, [240, 624, 983, 1348]))),
  'H4P3': (dict(file='ART-17_HEAD-4_PAGE-3_E_Gaze.png', W=1536, text=[(24, 387, 45, 414), (24, 802, 45, 829), (43, 393, 66, 414), (43, 808, 67, 829), (62, 393, 84, 414), (62, 808, 84, 829), (82, 393, 104, 414), (82, 808, 104, 829), (270, 817, 294, 844), (272, 401, 290, 429), (767, 402, 790, 429), (767, 817, 790, 844), (1261, 402, 1284, 430), (1261, 817, 1284, 845)]),
           R(('gaze', (0, 0, 1536, 613), (353, 613), 3, [293, 789, 1287]), ('gaze_b', (0, 614, 1536, 1021), (769, 1021), 3, [287, 791, 1289]))),
  'H4P4': (dict(file='ART-17_HEAD-4_PAGE-4_E_Bite.png', W=1536, text=[(25, 387, 47, 413), (25, 805, 47, 832), (44, 392, 62, 413), (44, 805, 62, 832), (48, 387, 76, 413), (59, 805, 96, 832), (75, 392, 96, 413), (268, 817, 293, 843), (272, 402, 290, 429), (769, 402, 791, 429), (769, 817, 791, 843), (1262, 402, 1284, 429), (1262, 817, 1284, 844)]),
           R(('attack', (0, 0, 1536, 621), (356, 621), 3, [296, 797, 1282]), ('attack_b', (0, 622, 1536, 1021), (773, 1021), 3, [295, 803, 1290]))),
  'H4P5': (dict(file='ART-17_HEAD-4_PAGE-5_E_Flinch.png', W=1536, text=[(18, 558, 111, 583), (211, 566, 228, 593), (582, 566, 605, 593), (961, 566, 983, 593), (1333, 566, 1357, 593)]),
           R(('flinch', (0, 0, 1536, 1021), (518, 1021), 4, [227, 603, 973, 1348]))),
  'H4P6': (dict(file='ART-17_HEAD-4_PAGE-6_E_Fall.png', W=1536, text=[(26, 390, 47, 416), (26, 808, 47, 834), (44, 395, 65, 416), (44, 814, 65, 834), (62, 390, 77, 416), (62, 808, 77, 834), (73, 390, 89, 416), (73, 808, 89, 834), (269, 400, 288, 427), (269, 816, 293, 842), (768, 400, 791, 427), (768, 815, 791, 842), (1262, 400, 1285, 427), (1262, 815, 1285, 842)]),
           R(('hurt', (0, 0, 1536, 637), (355, 637), 3, [287, 784, 1282]), ('hurt_b', (0, 638, 1536, 1021), (776, 1021), 3, [287, 781, 1280]))),
  'H4P7': (dict(file='ART-17_HEAD-4_PAGE-7_E_Prone.png', W=1774, text=[(53, 585, 189, 621), (481, 602, 503, 638), (1316, 602, 1345, 638)]),
           R(('prone', (0, 0, 1774, 884), (546, 884), 2, [494, 1343]))),
  'H5P1': (dict(file='ART-17_HEAD-5_PAGE-1_N_Idle.png', W=1536, text=[(26, 254, 41, 278), (26, 738, 42, 762), (39, 254, 59, 278), (39, 738, 59, 762), (58, 254, 74, 278), (58, 738, 74, 762), (72, 260, 92, 278), (72, 744, 92, 762), (103, 254, 124, 278), (103, 738, 124, 762), (324, 965, 346, 990), (327, 469, 345, 493), (758, 469, 780, 494), (759, 965, 780, 989), (1192, 469, 1213, 493), (1192, 965, 1213, 989)]),
           R(('idle', (0, 0, 1536, 507), (447, 507), 3, [337, 768, 1201]), ('idle_b', (0, 508, 1536, 1021), (932, 1021), 3, [335, 769, 1201]))),
  'H5P2': (dict(file='ART-17_HEAD-5_PAGE-2_N_Walk.png', W=1536, text=[(24, 231, 47, 258), (24, 719, 47, 746), (44, 237, 65, 258), (44, 726, 65, 746), (64, 231, 80, 258), (64, 719, 80, 746), (78, 231, 99, 258), (78, 719, 99, 746), (297, 934, 319, 961), (300, 438, 316, 464), (636, 438, 659, 464), (636, 934, 658, 961), (960, 438, 982, 464), (960, 935, 983, 961), (1291, 440, 1314, 464), (1291, 934, 1313, 961)]),
           R(('walk', (0, 0, 1536, 508), (408, 508), 4, [312, 644, 979, 1307]), ('walk_b', (0, 509, 1536, 1021), (907, 1021), 4, [307, 641, 966, 1298]))),
  'H5P3': (dict(file='ART-17_HEAD-5_PAGE-3_N_Gaze.png', W=1536, text=[(33, 252, 57, 279), (33, 735, 78, 763), (57, 258, 97, 279), (76, 742, 97, 763), (96, 258, 116, 279), (96, 742, 116, 763), (315, 944, 337, 969), (316, 466, 336, 491), (757, 466, 778, 491), (758, 944, 779, 969), (1197, 466, 1218, 491), (1197, 944, 1218, 969)]),
           R(('gaze', (0, 0, 1536, 532), (438, 532), 3, [327, 767, 1202]), ('gaze_b', (0, 533, 1536, 1021), (912, 1021), 3, [328, 767, 1202]))),
  'H5P4': (dict(file='ART-17_HEAD-5_PAGE-4_N_Bite.png', W=2172, text=[(23, 335, 110, 365), (125, 335, 151, 365), (317, 640, 338, 671), (642, 640, 669, 671), (976, 640, 1002, 671), (1288, 92, 1305, 111), (1312, 640, 1340, 671), (1649, 640, 1675, 671), (1977, 641, 2003, 671)]),
           R(('attack', (0, 0, 2172, 721), (604, 721), 6, [335, 659, 990, 1321, 1661, 1992]))),
  'H5P5': (dict(file='ART-17_HEAD-5_PAGE-5_N_Flinch.png', W=1983, text=[(36, 354, 181, 389), (424, 668, 444, 699), (838, 668, 865, 699), (1262, 668, 1289, 699), (1705, 668, 1734, 699)]),
           R(('flinch', (0, 0, 1983, 790), (630, 790), 4, [433, 863, 1275, 1719]))),
  'H5P6': (dict(file='ART-17_HEAD-5_PAGE-6_N_Fall.png', W=1536, text=[(30, 725, 52, 751), (31, 254, 52, 280), (48, 731, 69, 751), (49, 260, 69, 280), (66, 725, 82, 751), (67, 254, 83, 280), (80, 725, 96, 751), (81, 254, 97, 280), (324, 944, 347, 970), (326, 467, 343, 493), (756, 467, 778, 493), (759, 944, 781, 970), (1220, 467, 1242, 493), (1221, 944, 1243, 970)]),
           R(('hurt', (0, 0, 1536, 529), (429, 529), 3, [335, 764, 1264]), ('hurt_b', (0, 530, 1536, 1021), (899, 1021), 3, [327, 788, 1252]))),
  'H5P7': (dict(file='ART-17_HEAD-5_PAGE-7_N_Prone.png', W=1774, text=[(50, 418, 188, 453), (606, 787, 629, 821), (1288, 787, 1319, 821)]),
           R(('prone', (0, 0, 1774, 884), (715, 884), 2, [639, 1302]))),
}
PAGES = {L: dict(p, rows=rows, xs=xs) for L, (p, (rows, xs)) in SPEC.items()}
FIX, CUTS = {}, {}
STAND_OF = {}
VIEWS = {v: tuple('H%dP%d' % (h, p) for p in range(p0, p0 + 7)) for v, h, p0 in (('SE', 1, 2), ('NE', 2, 1), ('S', 3, 1), ('E', 4, 1), ('N', 5, 1))}
JOINS = {r + '_b': r for r in ('idle', 'walk', 'gaze', 'attack', 'flinch', 'hurt', 'prone')}
ROWS = ['idle', 'walk', 'attack', 'hurt', 'flinch', 'gaze', 'prone']
FPS = {'idle': 6, 'walk': 10, 'attack': 10, 'hurt': 8, 'flinch': 10, 'gaze': 8, 'prone': 6}
# E and W smaller (10-28, Griz, his ear file: "basilisks east and west made him look way larger than all the other facings"): side-on the long
# lizard stood as tall as from every other side (37 px against 37 to 41) but ran 98 px nose to tail, its idle 2.2 times the SE's area (2223 px
# against 1023). Every E page together by sqrt(1023 / 2223): the side view covers what the diagonal it turns into covers; the other facings
# byte for byte as they were
E_SCALE = 0.68
SINK = 2       # (12-08, Griz on the E and W views at that size: "yeah, looks like he's hovering inches above the floor though". Side-on all four feet stand on one row,
               # the anchor's, where every other view spreads them near and far down the screen, so from the camera's height he reads as on a ledge over his square;
               # E and W stand SINK px lower, into the floor, their feet at AY + SINK -- the cell has 3 px under AY. The cutter seat recut-1208's reasonable try)
SINK_FAR = 3   # (12-11, Griz, his ear file: "Yes, but he's hovering in the other ones..." -- in S, SE, NE and N, and their mirrors, the lowest pixel at AY is
               # the snout's or the tail's tip, the feet 3 to 5 px over it; those six stand 3 px lower, the cell grown 3 px under so no tip is cut. recut-1219)
_scales0, _SHRINK = AD.scales, [False]
def _scales(cuts, views, *a, **k):
    K = _scales0(cuts, views, *a, **k)
    for L in (views.get('E', ()) if _SHRINK[0] else ()):
        K[L] /= E_SCALE
    return K
AD.scales = _scales


def fit(img, k):
    """a page's cut at game size: premultiplied box down, a 1-px margin for the outline, snapped to the palette"""
    w, h = img.size
    img = img.convert('RGBa').resize((max(1, round(w / k)), max(1, round(h / k))), Image.BOX).convert('RGBA')
    pad = Image.new('RGBA', (img.width + 2, img.height + 2), (0, 0, 0, 0))
    pad.paste(img, (1, 1))
    return pix.pixelate(pad, 1, do_lift=False)


def torso_x(a):
    """the middle of the body: the median opaque column over the body's rows (the crest above and the legs below are thin)"""
    rows = np.where(a[..., 3].any(axis=1))[0]
    top, bot = rows[0], rows[-1]
    band = a[top + (bot - top) * 40 // 100: top + (bot - top) * 80 // 100 + 1, :, 3] > 0
    ys, xs = np.where(band)
    return float(np.median(xs)) if len(xs) else a.shape[1] / 2


def mirror(seq):
    """the west of a drawn east: a flip, then a pixel back so the anchor column stays put (the frame is even wide)"""
    return [np.roll(fr[:, ::-1], 1, axis=1).copy() for fr in seq]


def build():
    cell = (FW, FH, AX, AY)
    kw = dict(fix=FIX, cuts=CUTS, stand_of=STAND_OF, joins=JOINS)
    first = AD.views(ROOT, 'basilisk', 'ART-17', PAGES, VIEWS, STAND, fit, torso_x, cell, **kw)
    ref = {'side': first['E']['idle'][0], 'S': first['S']['idle'][0], 'N': first['N']['idle'][0]}
    _SHRINK[0] = True                    # (E smaller in the second pass only: its first-pass idle stays the tone the diagonals were cut to)
    d = AD.views(ROOT, 'basilisk', 'ART-17', PAGES, VIEWS, STAND, fit, torso_x, cell, tone_ref=ref, **kw)
    d = {v: dict(rows, prone=rows['prone'][::-1]) for v, rows in d.items()}
    frames = {}
    for an in ROWS:
        frames[an] = [d['S'][an], mirror(d['SE'][an]), mirror(d['E'][an]), mirror(d['NE'][an]), d['N'][an], d['NE'][an], d['E'][an], d['SE'][an]]
        if len({len(fs) for fs in frames[an]}) > 1:
            raise SystemExit('%s: frame counts differ by facing %s' % (an, [len(fs) for fs in frames[an]]))
        for f in range(8):               # (W and E sunk SINK px, the other six SINK_FAR: see SINK)
            frames[an][f] = [np.roll(fr, SINK if f in (2, 6) else SINK_FAR, axis=0).copy() for fr in frames[an][f]]
    return frames


if __name__ == '__main__':
    frames = build()
    pix.write_sheet(NAME, frames, FW, FH, AX, AY, pix.top_of(frames['idle'][0] + frames['idle'][6], AY))
    mp = os.path.join(ROOT, 'deep16', 'art', NAME + '.json')
    meta = json.load(open(mp))
    for an, fps in FPS.items():
        meta['anims'][an]['fps'] = fps
    meta['source'] = 'drawn by the art desk (ART-17, all five views, 10-21), cut by tools/basilisk-sheet.py through tools/artdesk.py (10-22)'
    json.dump(meta, open(mp, 'w'), indent=1)
    print('  %s: %s' % (NAME, ', '.join('%s %d' % (an, len(frames[an][0])) for an in ROWS)))
