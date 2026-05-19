from PIL import Image, ImageDraw, ImageFont
import os

covers = [
    ('minecraft', 'Minecraft', 'Construcción y supervivencia'),
    ('project-zomboid', 'Project Zomboid', 'Supervivencia zombie'),
    ('grand-theft-auto-v', 'Grand Theft Auto V', 'Mundo abierto de acción'),
    ('fortnite', 'Fortnite', 'Battle royale'),
    ('ea-sports-fc-25', 'EA Sports FC 25', 'Fútbol oficial'),
    ('call-of-duty-warzone', 'Call of Duty: Warzone', 'Battle royale moderno'),
    ('zelda-breath-of-the-wild', 'The Legend of Zelda: Breath of the Wild', 'Exploración épica'),
    ('god-of-war-ragnarok', 'God of War Ragnarök', 'Mitología nórdica'),
    ('red-dead-redemption-2', 'Red Dead Redemption 2', 'Viejo oeste'),
    ('valorant', 'Valorant', 'Shooter táctico'),
    ('cyberpunk-2077', 'Cyberpunk 2077', 'Futuro distópico'),
    ('mario-kart-8-deluxe', 'Mario Kart 8 Deluxe', 'Carreras arcade'),
    ('league-of-legends', 'League of Legends', 'MOBA competitivo'),
    ('resident-evil-4', 'Resident Evil 4', 'Survival horror'),
    ('elden-ring', 'Elden Ring', 'Fantasía oscura'),
    ('among-us', 'Among Us', 'Deducción social'),
]

os.makedirs('covers', exist_ok=True)

def load_font(name, size):
    windir = os.environ.get('WINDIR', 'C:\\Windows')
    path = os.path.join(windir, 'Fonts', name)
    if os.path.exists(path):
        return ImageFont.truetype(path, size)
    return ImageFont.load_default()

font_bold = load_font('arialbd.ttf', 28)
font_regular = load_font('arial.ttf', 16)

for name, title, subtitle in covers:
    img = Image.new('RGB', (420, 260), (30, 40, 80))
    draw = ImageDraw.Draw(img)
    for y in range(img.height):
        r = int(30 + y * 35 / img.height)
        g = int(40 + y * 35 / img.height)
        b = int(80 + y * 40 / img.height)
        draw.line([(0, y), (img.width, y)], fill=(r, g, b))

    y = 40
    lines = [title] if len(title) <= 20 else title.split(' ', 2)
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=font_bold)
        w = bbox[2] - bbox[0]
        h = bbox[3] - bbox[1]
        draw.text(((img.width - w) / 2, y), line, font=font_bold, fill='#ffffff')
        y += h + 6

    bbox = draw.textbbox((0, 0), subtitle, font=font_regular)
    w = bbox[2] - bbox[0]
    h = bbox[3] - bbox[1]
    draw.text(((img.width - w) / 2, 220), subtitle, font=font_regular, fill='#dddddd')
    img.save(os.path.join('covers', f'{name}.png'))

print(f'Generated {len(covers)} PNG cover images.')
