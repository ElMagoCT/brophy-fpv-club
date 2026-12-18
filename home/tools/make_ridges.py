"""Draws media/sheet-bg.svg: the mountains exactly as home/flight.js shows them in its last frame
(camera at EYE, looking level due west, 58 degree vertical field of view), as three flat layers.
The page shows it with `background-size:auto 100%`, centred, so 1000 units = the window height.
Keep landH / KEEP / the grid in step with flight.js, then run:  python -I home/tools/make_ridges.py"""
import math, random
KEEP = (-140, -162, 275, 145); EYE = (-185.0, 43.0, 16.0); FOV = 58.0; W, H = 3600, 1000
def clamp(x): return min(1.0, max(0.0, x))
def sstep(a, b, x): t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t)
def outD(x, z): return math.hypot(max(KEEP[0] - x, 0, x - KEEP[2]), max(KEEP[1] + z, 0, -z - KEEP[3]))
def landH(x, z):
    d = outD(x, z)
    if not d: return 0.0
    m = 110 + 120 * math.sin(x * 0.004 + 1.3) * math.cos(z * 0.0035) + 80 * math.sin(x * 0.011 + z * 0.007) + 45 * math.sin(z * 0.019 - x * 0.013) + 24 * math.sin(x * 0.04) * math.sin(z * 0.037)
    return sstep(0, 170, d) * (16 + 10 * math.sin(x * 0.021) * math.cos(z * 0.026) + 5 * math.sin(x * 0.05 + z * 0.04)) + sstep(140, 1000, d) * max(0, m) * 1.7
G = 40.0
def mesh(x, z):                      # the scene's terrain is a 40 m grid: sample it the same way
    i = math.floor((x + 2800) / G); j = math.floor((z + 2800) / G); fx = (x + 2800) / G - i; fz = (z + 2800) / G - j
    x0 = -2800 + i * G; z0 = -2800 + j * G
    a, b, c, d = landH(x0, z0), landH(x0 + G, z0), landH(x0, z0 + G), landH(x0 + G, z0 + G)
    return (a * (1 - fx) + b * fx) * (1 - fz) + (c * (1 - fx) + d * fx) * fz
f = 0.5 / math.tan(math.radians(FOV / 2))
def skyline(r0, r1, extra=0.0):
    pts = []
    for k in range(0, 361):
        xs = -1.8 + 3.6 * k / 360; th = math.atan(xs / f)          # screen x in window heights -> azimuth (+ = right = north)
        dx, dz = -math.cos(th), -math.sin(th); best = -9; r = r0
        while r < r1:
            x, z = EYE[0] + dx * r, EYE[2] + dz * r
            if abs(x) < 2790 and abs(z) < 2790: best = max(best, (mesh(x, z) + extra - EYE[1]) / r)
            r += max(6, r * 0.02)
        y = 0.5 - best / math.cos(th) * f
        pts.append((W / 2 + xs * H, min(H + 20, y * H)))
    return pts
def poly(pts, fill, op): return '<path d="M0,%d %s L%d,%d Z" fill="%s" opacity="%s"/>' % (H, ' '.join('L%.0f,%.0f' % p for p in pts), W, H, fill, op)
far, mid, near = skyline(650, 2790), skyline(230, 650, 8), skyline(25, 230, 11)
random.seed(5); pines = []
for i in range(0, len(near) - 1, 1):
    x, y = near[i]
    for _ in range(2):
        px = x + random.random() * 10; h = 16 + random.random() * 30; w = h * 0.3
        pines.append('M%.0f,%.0f l%.0f,%.0f l%.0f,0Z' % (px, y - h * 0.7, w, h, -2 * w))
out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" preserveAspectRatio="xMidYMid slice">' % (W, H),
       poly(far, '#8a8fb8', '.5'), poly(mid, '#5c8a72', '.55'), poly(near, '#3d6e4c', '.62'),
       '<path d="%s" fill="#3d6e4c" opacity=".62"/>' % ' '.join(pines), '</svg>']
open('media/sheet-bg.svg', 'w', newline='\n').write('\n'.join(out))
print('far top y', min(p[1] for p in far), 'mid', min(p[1] for p in mid), 'near', min(p[1] for p in near))
