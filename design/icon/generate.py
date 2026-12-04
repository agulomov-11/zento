"""Zento ikonkasi (2D "Qutb shafag'i") uchun SVG manbalarini yaratadi.

python3 design/icon/generate.py  ->  design/icon/*.svg
So'ng PNG'lar: node design/icon/render.js  (Playwright kerak)
"""
import os

OUT = os.path.dirname(os.path.abspath(__file__))
PIN = 'M 0 0 C -40 -50 -90 -90 -90 -130 A 90 90 0 1 1 90 -130 C 90 -90 40 -50 0 0 Z'
Z = 'M288 370 H578 L288 670 H678'

DEFS = '''<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A1A2E"/><stop offset="1" stop-color="#123B55"/></linearGradient>
<filter id="bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="55"/></filter>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#000" flood-opacity="0.35"/></filter>
<mask id="hole"><rect x="-200" y="-400" width="400" height="500" fill="#fff"/><circle cx="0" cy="-130" r="32" fill="#000"/></mask>'''

STARS = [(180, 150, 5, .85), (830, 560, 4, .6), (560, 110, 3.5, .6), (120, 760, 3, .45), (900, 840, 4, .5), (300, 900, 3, .4)]

BG = ('<rect width="1024" height="1024" fill="url(#sky)"/>'
      '<path d="M-100 520 C 180 300, 420 460, 640 260 S 980 120, 1150 200" fill="none" stroke="#3FD1B0" stroke-width="150" opacity="0.55" filter="url(#bl)"/>'
      '<path d="M-50 640 C 260 520, 520 600, 760 420 S 1050 360, 1150 380" fill="none" stroke="#2A8FD6" stroke-width="110" opacity="0.35" filter="url(#bl)"/>'
      '<g fill="#fff">' + ''.join(f'<circle cx="{x}" cy="{y}" r="{r}" opacity="{o}"/>' for x, y, r, o in STARS) + '</g>')


def place(scale, inner, shadow=True):
    f = ' filter="url(#sh)"' if shadow else ''
    return f'<g transform="translate(512 512) scale({scale}) translate(-515 -518)"{f}>{inner}</g>'


MARK = f'''<path d="{Z}" fill="none" stroke="#FFFFFF" stroke-width="80" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{Z}" fill="none" stroke="#14304A" stroke-width="10" stroke-dasharray="26 24" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>
<circle cx="288" cy="370" r="42" fill="#F4A259" stroke="#FFFFFF" stroke-width="18"/>
<g transform="translate(688 682) scale(1.08)"><path d="{PIN}" fill="#F4A259" stroke="#FFFFFF" stroke-width="16"/><circle cx="0" cy="-130" r="32" fill="#FFFFFF"/></g>'''

# Android 13+ "themed icon" uchun bir rangli siluet
MONO = f'''<path d="{Z}" fill="none" stroke="#FFFFFF" stroke-width="80" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="288" cy="370" r="51" fill="#FFFFFF"/>
<g transform="translate(688 682) scale(1.08)"><path d="{PIN}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="16" mask="url(#hole)"/></g>'''


def svg(body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><defs>{DEFS}</defs>{body}</svg>\n'


FILES = {
    'zento-icon.svg': BG + place(1.14, MARK),                   # iPhone / App Store / umumiy
    'zento-icon-android-bg.svg': BG,                            # Android adaptive: fon
    'zento-icon-android-fg.svg': place(0.92, MARK),             # Android adaptive: belgi (xavfsiz zona)
    'zento-icon-android-mono.svg': place(0.92, MONO, False),    # Android themed icon
    'zento-splash.svg': place(1.0, MARK),                       # Splash ekran belgisi
}

for name, body in FILES.items():
    with open(os.path.join(OUT, name), 'w') as f:
        f.write(svg(body))
print('OK:', ', '.join(FILES))
