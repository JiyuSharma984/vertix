#!/usr/bin/env python3
"""
N20 Holder v2.1 — gearbox-zone split clamp (nut & bolt tensioner).

Truth from wallbot_cad.py:
  - tunnel 12.3 (y) x 10.3 (z), axis along x, open at both x faces
  - gearbox end: right holder -> +x face; left holder -> -x face (mirrored)
  - base holes O3.3 at (HOLDER_BOLT_X, cy +/- 12.7) - bit-identical, untouched
  - old vertical screw hole over the motor - REPLACED by the clamp slit

v2.1: raised clamp boss (2.75 mm) over the GEARBOX zone, split by a slit;
M3 bolt + nyloc close the boss onto the metal gearbox housing. Grip is
limited by bolt torque, not by plastic flex. Footprint unchanged.
"""
import trimesh
import numpy as np
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
MODELS = SITE.parent / "wallbot_cad" / "stl"
OUT = SITE.parent / "wallbot_cad" / "n20_holder_m3_v2"
OUT.mkdir(parents=True, exist_ok=True)

SLIT_W    = 1.2   # slit width (y)
BOSS_XLEN = 10.2  # boss length along x (over gearbox zone)
BOSS_Y    = 9.0   # boss half-width (block wall is at 9.15)
BOSS_Z0, BOSS_Z1 = 23.65, 26.4   # raised 2.75 above original top
BOLT_Z    = 25.0  # bolt axis height
HOLE_D    = 3.2
CBORE_D, CBORE_DEPTH = 6.0, 1.8
NUT_AF    = 5.5
NUT_R     = NUT_AF / np.sqrt(3) * 1.02
NUT_DEPTH = 2.5

def y_cyl(r, y0, y1, cx, cz, sections=40):
    c = trimesh.creation.cylinder(radius=r, height=abs(y1 - y0), sections=sections)
    c.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, [0, 0, 1]))
    c.apply_transform(trimesh.transformations.translation_matrix([cx, (y0 + y1) / 2, cz]))
    return c

def hexnut_cyl(r, y0, y1, cx, cz):
    h = trimesh.creation.cylinder(radius=r, height=abs(y1 - y0), sections=6)
    h.apply_transform(trimesh.transformations.rotation_matrix(np.pi / 2, [0, 0, 1]))
    h.apply_transform(trimesh.transformations.translation_matrix([cx, (y0 + y1) / 2, cz]))
    return h

def convert(src: Path, dst: Path, gearbox_at_max_x: bool):
    part = trimesh.load(src, force='mesh')
    part.apply_translation([0, 0, -part.bounds[0][2]])   # normalize z frame to 0
    bb = part.bounds
    x0, y0, z0 = bb[0]; x1, y1, z1 = bb[1]
    ymid = (y0 + y1) / 2
    print(f"\n== {src.name}  bbox {x1-x0:.1f} x {y1-y0:.1f} x {z1-z0:.1f}")

    # gearbox zone (local by side)
    if gearbox_at_max_x:
        bx0, bx1 = x1 - BOSS_XLEN - .3, x1 - .3
    else:
        bx0, bx1 = x0 + .3, x0 + BOSS_XLEN + .3

    # 1) raised clamp boss over the gearbox zone
    boss = trimesh.creation.box(bounds=[[bx0, ymid - BOSS_Y, BOSS_Z0], [bx1, ymid + BOSS_Y, BOSS_Z1]])
    part = trimesh.boolean.union([part, boss], engine='manifold')

    # 2) slit through boss + original roof, exiting the gearbox face
    sz1 = BOSS_Z1 + .3
    slit = trimesh.creation.box(bounds=[[bx0 - .01, ymid - SLIT_W/2, 20.9], [bx1 + (0.4 if gearbox_at_max_x else 0), ymid + SLIT_W/2, sz1]])
    if not gearbox_at_max_x:
        slit.apply_translation([-0.4, 0, 0])
    part = trimesh.boolean.difference([part, slit], engine='manifold')

    # 3) bolt features: head counterbore on outboard (+y) face, nyloc pocket on -y face
    bxm = (bx0 + bx1) / 2
    y_out_hi, y_out_lo = ymid + BOSS_Y, ymid - BOSS_Y
    part = trimesh.boolean.difference([
        part,
        y_cyl(HOLE_D / 2, y_out_lo - .5, y_out_hi + .5, bxm, BOLT_Z),
        y_cyl(CBORE_D / 2, y_out_hi - CBORE_DEPTH, y_out_hi + .5, bxm, BOLT_Z),
        hexnut_cyl(NUT_R, y_out_lo - .5, y_out_lo + NUT_DEPTH, bxm, BOLT_Z),
    ], engine='manifold')

    ok = part.is_watertight
    b2 = part.bounds
    print(f"   -> watertight {ok}  vol {part.volume/1000:.2f} cm3  bbox {b2[1][0]-b2[0][0]:.1f} x {b2[1][1]-b2[0][1]:.1f} x {b2[1][2]-b2[0][2]:.1f}")
    assert ok
    part.export(dst)
    print(f"   saved {dst} ({dst.stat().st_size} B)")

convert(MODELS / "n20_holder_right.stl", OUT / "n20_holder_m3_v2_right.stl", True)
convert(MODELS / "n20_holder_left.stl",  OUT / "n20_holder_m3_v2_left.stl",  False)
print("\nDONE v2.1")
