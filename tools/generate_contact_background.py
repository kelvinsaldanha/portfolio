"""Gera um plano de fundo vetorial com rotas completas e repetição sem emendas."""

from pathlib import Path

WIDTH, HEIGHT = 1440, 920
parts = [
    f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{HEIGHT}" viewBox="0 0 {WIDTH} {HEIGHT}" fill="none">',
    '<g stroke="#778293" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".55">',
]

# Cada barramento atravessa o bloco inteiro. As faixas adjacentes fazem
# desvios paralelos e retornam à sua altura original antes da outra borda.
routes = [
    (70, (135, 240, 390, 570, 760, 900, 1100, 1290), -25),
    (205, (210, 330, 510, 680, 830, 1010, 1190, 1330), 31),
    (350, (110, 270, 445, 630, 785, 950, 1140, 1300), -33),
    (520, (160, 320, 465, 645, 820, 990, 1170, 1340), 28),
    (680, (190, 345, 515, 690, 860, 1030, 1200, 1360), -27),
    (840, (120, 285, 455, 625, 805, 985, 1165, 1320), 24),
]
for base, xs, step in routes:
    for offset in (0, 8, 16):
        y = base + offset
        a, b, c, d, e, f, g, h = xs
        # Desvios de 45 graus, sem pontas soltas nas bordas do padrão.
        parts.append(
            f'<path d="M0 {y} H{a} l25 {step} H{b} l25 {-step} '
            f'H{c} l25 {-step} H{d} l25 {step} '
            f'H{e} l25 {step} H{f} l25 {-step} '
            f'H{g} l25 {-step} H{h} l25 {step} H{WIDTH}"/>'
        )

# Pequenas conexões terminam em vias, sem colunas de ponta a ponta.
for x, y1, y2, dx in (
    (85, 92, 240, 24), (585, 345, 505, -23),
    (1235, 100, 255, 22), (120, 720, 865, 20),
    (950, 660, 820, -25), (1370, 375, 525, -20),
):
    parts.append(
        f'<path d="M{x} {y1} v38 l{dx} 24 '
        f'V{y2-24} l{-dx} 24"/>'
    )
    parts.append(f'<circle cx="{x}" cy="{y1}" r="3"/>')
    parts.append(f'<circle cx="{x}" cy="{y2}" r="3"/>')
parts.append('</g>')

parts.append('<g stroke="#87909e" stroke-width="1" opacity=".55">')
chips = [(175, 285, 62, 62), (1050, 145, 64, 64), (795, 615, 53, 53),
         (1320, 790, 48, 48), (395, 775, 40, 40), (965, 435, 32, 32)]
for x, y, w, h in chips:
    parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="#0b101d"/>')
    if w > 50:
        parts.append(f'<rect x="{x+9}" y="{y+9}" width="{w-18}" height="{h-18}" rx="2"/>')
    for n in range(4):
        px = x + 10 + n * (w - 20) / 3
        py = y + 10 + n * (h - 20) / 3
        parts.append(f'<path d="M{px:.1f} {y-8}v8 m0 {h}v8 M{x-8} {py:.1f}h8 m{w} 0h8"/>')
parts.append('</g>')

# Terminações locais possuem via visível. Nada começa ou acaba no vazio.
parts.append('<g stroke="#87909e" stroke-width=".9" opacity=".52">')
for x, y, direction in (
    (325, 315, 1), (900, 175, -1), (650, 745, 1),
    (270, 595, 1), (1120, 555, -1), (480, 130, 1),
    (1380, 460, -1), (750, 250, 1), (270, 835, 1),
):
    end = x + direction * 54
    parts.append(f'<path d="M{x} {y} h{direction*22} l{direction*18} -18 h{direction*14}"/>')
    parts.append(f'<circle cx="{end}" cy="{y-18}" r="3"/>')
parts.append('</g>')

parts.append('<g fill="#87909e" opacity=".52">')
for x, y in ((310, 125), (880, 360), (1180, 735), (55, 605), (535, 810), (1370, 290)):
    for i in range(3):
        parts.append(f'<circle cx="{x+i*13}" cy="{y}" r="2"/>')
for x, y in ((435, 205), (715, 70), (1170, 590), (310, 705), (1280, 865)):
    for i in range(2):
        parts.append(f'<rect x="{x+i*17}" y="{y}" width="10" height="4" rx="1"/>')
parts.append('</g></svg>')

output = Path(__file__).resolve().parents[1] / "images/contact/pcb-background.svg"
output.write_text("\n".join(parts) + "\n", encoding="utf-8")
print(f"{output}: {output.stat().st_size} bytes")
