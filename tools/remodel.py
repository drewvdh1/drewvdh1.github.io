# Rebuild Drew's reactor vessel and steam generator STLs so they match the plant's piping.
# Keeps the original geometry, rotates it into the plant frame, and adds nozzles / a second
# pump nozzle. Writes new STLs and prints the connection points the 3D scene uses.
import json, struct, sys
import numpy as np

SRC = sys.argv[1]   # models/original
OUT = sys.argv[2]   # models


def load(path):
    d = open(path, "rb").read()
    n = struct.unpack("<I", d[80:84])[0]
    a = np.frombuffer(d[84:84 + 50 * n], dtype=np.dtype([("n", "<3f4"), ("v", "<9f4"), ("a", "<u2")]))
    return a["v"].reshape(-1, 3, 3).astype(np.float64)


def save(path, tris, header=b"Nuclear Plant Explorer remodel"):
    tris = np.asarray(tris, dtype=np.float32)
    n = np.cross(tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0])
    ln = np.linalg.norm(n, axis=1, keepdims=True)
    n = np.where(ln > 0, n / np.maximum(ln, 1e-12), 0).astype(np.float32)
    rec = np.zeros(len(tris), dtype=np.dtype([("n", "<3f4"), ("v", "<9f4"), ("a", "<u2")]))
    rec["n"] = n
    rec["v"] = tris.reshape(-1, 9)
    with open(path, "wb") as f:
        f.write(header.ljust(80, b" ")[:80])
        f.write(struct.pack("<I", len(tris)))
        f.write(rec.tobytes())


def rotz(t, deg):
    c, s = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    R = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
    return t @ R.T


def cylinder(p0, p1, r, n=40, caps=True):
    p0, p1 = np.array(p0, float), np.array(p1, float)
    ax = p1 - p0
    ax /= np.linalg.norm(ax)
    a = np.array([1, 0, 0]) if abs(ax[0]) < 0.9 else np.array([0, 1, 0])
    u = np.cross(ax, a); u /= np.linalg.norm(u)
    v = np.cross(ax, u)
    ang = np.linspace(0, 2 * np.pi, n, endpoint=False)
    ring = [u * np.cos(t) * r + v * np.sin(t) * r for t in ang]
    tris = []
    for i in range(n):
        a0, a1 = ring[i], ring[(i + 1) % n]
        tris += [[p0 + a0, p1 + a0, p1 + a1], [p0 + a0, p1 + a1, p0 + a1]]
        if caps:
            tris += [[p0, p0 + a1, p0 + a0], [p1, p1 + a0, p1 + a1]]
    return np.array(tris)


pts = {}

# ---------------- Reactor vessel ----------------
V = load(f"{SRC}/reactor_vessel.stl")
V = rotz(V, 90)               # turn Drew's side nozzles/lugs to face +-world z, out of the piping's way
NZ = 60.0                     # nozzle belt elevation (file z)
add = []
for sx in (1, -1):            # hot leg nozzles toward the steam generators (file +-x == world +-x)
    add.append(cylinder([sx * 15, 0, NZ], [sx * 25, 0, NZ], 8.6))
    add.append(cylinder([sx * 15, 0, NZ], [sx * 31, 0, NZ], 6.6))
for sx in (1, -1):            # four cold leg nozzles at +-45 degrees
    for sy in (1, -1):
        d = np.array([sx, sy, 0]) / np.sqrt(2)
        add.append(cylinder(d * 15 + [0, 0, NZ], d * 24 + [0, 0, NZ], 7.0))
        add.append(cylinder(d * 15 + [0, 0, NZ], d * 30.5 + [0, 0, NZ], 4.9))
V2 = np.concatenate([V] + add)
save(f"{OUT}/reactor_vessel.stl", V2)
zmin = V2[:, :, 2].min()
# CRDM positions after the rotation (file x,y) -> three.js world (x, -y)
crdm_file = [(15.9, -0.1), (-16.1, -0.1), (-11.4, -11.4), (11.2, -11.4), (-11.5, 11.2), (11.3, 11.2),
             (-0.1, 15.9), (-0.1, -16.1), (0, 0), (6.8, -4.2), (-0.2, -8.0), (-7.0, -3.8), (-6.8, 4.2), (0.2, 8.0), (7.0, 3.8)]
crdm = []
for x, y in crdm_file:
    rx, ry = -y, x                       # rotz 90
    crdm.append([round(rx, 2), round(-ry, 2)])
pts["vessel"] = {"zmin": float(zmin), "nozzleZ": NZ, "hotR": 31, "coldR": 30.5, "crdm": crdm}

# ---------------- Steam generator ----------------
S = load(f"{SRC}/Steam_Generator.stl")
S = S - np.array([12.0, -15.0, 0.0])     # body axis to origin
cen = S.mean(axis=1)
# Drew's second bottom nozzle (outlet, +y side): copy it 90 degrees around for the second pump
sel = (cen[:, 1] > 13.5) & (cen[:, 2] < 6) & (np.abs(cen[:, 0]) < 6.5)
outlet = S[sel]
S = np.concatenate([S, rotz(outlet, 90)])
S = rotz(S, -90)                          # hot inlet (-y) now faces -x == toward the vessel for the right SG
zmin_sg = S[:, :, 2].min()
save(f"{OUT}/Steam_Generator.stl", S)


def nozzle_end(tris, direction):
    v = tris.reshape(-1, 3)
    d = np.array(direction, float); d /= np.linalg.norm(d)
    proj = v @ d
    far = v[proj > proj.max() - 0.6]
    return far.mean(axis=0)


Sv = S.reshape(-1, 3)
inlet = nozzle_end(S[(S.mean(axis=1)[:, 0] < -14) & (S.mean(axis=1)[:, 2] < 6)], [-1, 0, -1])
out1 = nozzle_end(S[(S.mean(axis=1)[:, 0] > 14) & (S.mean(axis=1)[:, 2] < 6)], [1, 0, -1])
out2 = nozzle_end(S[(S.mean(axis=1)[:, 1] > 14) & (S.mean(axis=1)[:, 2] < 6)], [0, 1, -1])
feed = nozzle_end(S[(S.mean(axis=1)[:, 0] > 30) & (S.mean(axis=1)[:, 2] > 75) & (S.mean(axis=1)[:, 2] < 95)], [1, 0, 0])
steam = nozzle_end(S[S.mean(axis=1)[:, 2] > 119], [0, 0, 1])


def world(p):  # file (x,y,z) -> three.js local (x, z - zmin, -y), before the plant offset
    return [round(float(p[0]), 2), round(float(p[2] - zmin_sg), 2), round(float(-p[1]), 2)]


pts["sg"] = {"zmin": float(zmin_sg), "inlet": world(inlet), "out1": world(out1), "out2": world(out2),
             "feed": world(feed), "steam": world(steam)}
print(json.dumps(pts, indent=1))
