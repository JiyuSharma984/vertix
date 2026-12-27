#!/usr/bin/env python3
"""
VERTIX WB-01 — N20 HOLDER M3  v2.1  SPLIT-CLAMP  (parametric CadQuery)

Rebuilt from wallbot_cad.py constants (not from tessellated STL):
  tunnel 12.3 (y) x 10.3 (z), axis along x, block top 23.6, base 0..3,
  base holes O3.3 at x=center, y +/-12.7   -> bit-compatible with chassis.
  v1's vertical glue/set-screw hole (over the motor) is REMOVED.

Clamp (v2.1): raised boss over gearbox zone, 1.2 slit exiting the gearbox
face, M3 bolt through both ears, counterbore for socket head, hex nyloc
pocket. Bolt stops in the nut — motor is only squeezed, never pierced.

Outputs: STEP (editable) + STL (print) for right & left, per side.
"""
import cadquery as cq
import math
from pathlib import Path

OUT = Path("/home/user/wallbot_cad/n20_holder_m3_v2")
OUT.mkdir(parents=True, exist_ok=True)

# ---- frame (matches shipped v1 STL: 21 x 32 x 23.6, z 0-based) ----
L        = 21.0     # x length
W        = 32.0     # y width
H        = 23.6     # block height
BASE_T   = 3.0      # base plate thickness
HALF_W   = 16.0     # base half width
BLK_HW   = 9.15     # block half width (y)
TUN_HW   = 6.15     # tunnel half width (y)  -> 12.3
TUN_H    = 10.3     # tunnel height (z)
ROOF     = 2.0      # plastic over tunnel
TUN_Z1   = H - ROOF          # 21.6
TUN_Z0   = TUN_Z1 - TUN_H    # 11.3
CX       = L / 2    # 10.5
# chassis-compatible base holes
BH_D     = 3.3
BH_DY    = 12.7
# clamp boss
BOSS_LEN = 10.2
BOSS_HW  = 9.0
FACE_M   = 0.3      # boss setback from gearbox face
BOSS_Z0  = H + 0.05 # 23.65
BOSS_Z1  = 26.4
BOLT_Z   = 25.0
SLIT_W   = 1.2
BOLT_D   = 3.2
CB_D, CB_T = 6.0, 1.8
NUT_AF, NUT_T = 5.5, 2.5
NUT_DIA  = NUT_AF / math.cos(math.pi / 6) * 1.02   # circumscribed, print margin

def box(x0, x1, y0, y1, z0, z1):
    return (cq.Workplane("XY")
            .box(x1 - x0, y1 - y0, z1 - z0, centered=False)
            .translate((x0, y0, z0)))

def ycyl(r, y0, y1, cx, cz):
    return cq.Workplane(obj=cq.Solid.makeCylinder(
        r, y1 - y0, cq.Vector(cx, y0, cz), cq.Vector(0, 1, 0)))

def hexprism(y0, y1, cx, cz):
    wp = (cq.Workplane("ZX", origin=(cx, y0, cz))
          .polygon(6, NUT_DIA)
          .extrude(y1 - y0))
    return wp

def build_right():
    gearbox_at_x1 = True
    # base + block
    h = box(0, L, -HALF_W, HALF_W, 0, BASE_T)
    h = h.union(box(0, L, -BLK_HW, BLK_HW, 0, H))
    # motor tunnel (through along x)
    h = h.cut(box(-1, L + 1, -TUN_HW, TUN_HW, TUN_Z0, TUN_Z1))
    # chassis base holes are cut vertically in fix_base_holes()
    # v2.2: FULL-LENGTH clamp boss — slit runs the entire top, exits BOTH faces
    h = h.union(box(0, L, -BOSS_HW, BOSS_HW, BOSS_Z0, BOSS_Z1))
    h = h.cut(box(-0.1, L + 0.4, -SLIT_W / 2, SLIT_W / 2, TUN_Z1 - ROOF - 0.1, BOSS_Z1 + 0.3))  # full length, floor untouched
    # TWO bolts: one over the gearbox housing (x=16), one over the motor can (x=5.5)
    # v2.3 SHORT-BOLT pockets: recesses 5.5 deep on both side faces at the bolt
    # stations -> bolt crosses only ~2.9 mm of plastic per side.
    # Fits M3x10 (min), M3x12 (ideal), M3x14 (works, tip protrudes).
    POCKET_R = 3.3   # z span 21.7..28.3 — never intrudes into the tunnel (21.6)
    for bxm in (16.0, 5.5):
        h = h.cut(ycyl(BOLT_D / 2, -BOSS_HW - 1, BOSS_HW + 1, bxm, BOLT_Z))          # through hole
        h = h.cut(ycyl(POCKET_R, BOSS_HW - 5.5, BOSS_HW + 1, bxm, BOLT_Z))           # head pocket +y, 5.5 deep
        h = h.cut(ycyl(POCKET_R, -BOSS_HW - 1, -BOSS_HW + 5.5, bxm, BOLT_Z))         # nut recess -y, 5.5 deep
        h = h.cut(hexprism(-BOSS_HW + 5.5, -BOSS_HW + 7.0, bxm, BOLT_Z))             # hex anti-spin seat 1.5 in recess floor
    return h, (0.0, L)

def fix_base_holes(part):
    """base holes are vertical (along z): cut cylinders at (CX, +/-12.7)."""
    for dy in (-BH_DY, BH_DY):
        c = cq.Solid.makeCylinder(BH_D / 2, BASE_T + 2,
                                  cq.Vector(CX, dy, -1), cq.Vector(0, 0, 1))
        part = part.cut(cq.Workplane(obj=c))
    return part

right, (bx0, bx1) = build_right()
right = fix_base_holes(right)
left = right.val().mirror("YZ", basePointVector=(CX, 0, 0))
left = cq.Workplane(obj=left)

for name, wp in [("n20_holder_m3_v2_right", right), ("n20_holder_m3_v2_left", left)]:
    s = wp.val()
    bb = s.BoundingBox()
    vol = s.Volume() / 1000
    print(f"{name}: bbox {bb.xlen:.1f} x {bb.ylen:.1f} x {bb.zlen:.1f}  "
          f"z {bb.zmin:.2f}..{bb.zmax:.2f}  vol {vol:.2f} cm3  valid {s.isValid()}")
    assert s.isValid()
    cq.exporters.export(wp, str(OUT / f"{name}.step"))
    cq.exporters.export(wp, str(OUT / f"{name}.stl"), tolerance=0.03, angularTolerance=0.2)

# ---- sanity: reimport STEP, compare volume ----
import cadquery.importers as imp
for name in ["n20_holder_m3_v2_right", "n20_holder_m3_v2_left"]:
    s = imp.importStep(str(OUT / f"{name}.step")).val()
    print(f"STEP reimport {name}: vol {s.Volume()/1000:.2f} cm3  valid {s.isValid()}")

print("boss x:", round(bx0, 2), "->", round(bx1, 2), "| bolt x:", round((bx0+bx1)/2, 2))
print("DONE — STEP + STL written to", OUT)
