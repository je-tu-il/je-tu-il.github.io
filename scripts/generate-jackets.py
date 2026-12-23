"""Render the portfolio jackets and their web atlas. Requires Pillow."""
import hashlib
import json
import math
from pathlib import Path
import random

from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "project-jackets"
SIZE = (432, 216)
COLS = 8
ATLAS_SIZE = (288, 144)

# A family shares the tunnel's hue while keeping several paper and ink tones.
CATEGORY_FAMILY = {
    "3d-hardware": "copper", "hardware": "copper",
    "mobile": "fuchsia", "security": "jade", "desktop": "steel",
    "games": "indigo", "web": "indigo", "concepts": "indigo", "docs": "sepia",
    "finit": "copper",
}

# Each family defines paper tones, opaque ink and offset ink.
FAMILIES = {
    "copper": (("#594631", "#69472e", "#784b2e", "#503421"),
               "#ffe0a3", ("#f78a53", "#ffe4a8", "#de9b69", "#ffd16c")),
    "fuchsia": (("#572a55", "#68275c", "#76335e", "#482440"),
                "#ffdaec", ("#ff91c8", "#edacff", "#ffb18e", "#c5a5ff")),
    "jade": (("#254437", "#255642", "#23634f", "#1a3e33"),
             "#d4f7bd", ("#64e5ac", "#c2ee87", "#92f0e2", "#a4db70")),
    "steel": (("#34445d", "#395573", "#355c72", "#2a394f"),
              "#dbeafa", ("#8fc5f8", "#9bdccc", "#aab9ee", "#b8e3ff")),
    "indigo": (("#322c75", "#473782", "#34366f", "#49306d"),
               "#eddbff", ("#68bdff", "#c7a6ff", "#ff9ee0", "#88e0f8")),
    "sepia": (("#674838", "#795645", "#735460", "#54382e"),
              "#ffe8c9", ("#d5a086", "#f7ba92", "#dfa1ad", "#e7c89a")),
}


# Drawing vocabulary. Coordinates use an imaginary 100 x 100 drafting square.
# Each part goes on either the main or second printing plate.
GLYPHS = {
    "capsule": [("l", 25, 72, 72, 25, 31), ("l", 49, 48, 72, 25, 20, 1)],
    "paper": [("p", [(21,13),(61,13),(79,31),(79,88),(21,88)]), ("l", 33,41,67,41,6,1), ("l", 33,58,66,58,6,1), ("l", 33,74,57,74,6,1)],
    "lock": [("o",25,12,75,63,8), ("r",15,40,85,87), ("e",43,54,57,68,1), ("l",50,62,50,75,6,1)],
    "heart": [("e",12,20,55,61), ("e",45,20,88,61), ("p",[(15,48),(85,48),(50,86)]), ("l",49,38,53,68,5,1)],
    "wave": [("l",14,39,14,61,8), ("l",32,26,32,74,9), ("l",50,13,50,87,10,1), ("l",68,29,68,71,9), ("l",86,42,86,58,8)],
    "shuttle": [("p",[(14,15),(88,24),(62,69),(41,63)]), ("l",44,62,25,82,20,1), ("l",42,51,32,23,4,1), ("l",59,54,70,25,4,1)],
    "lens": [("o",10,10,90,90,10), ("o",27,27,73,73,5,1), ("e",42,42,58,58), ("r",62,17,76,23,1)],
    "redact": [("r",16,17,84,83), ("r",26,28,72,38,1), ("r",17,46,80,55,1), ("r",35,64,70,73,1)],
    "launch": [("p",[(16,81),(39,50),(56,60),(81,16),(70,75),(53,65)]), ("l",17,65,41,34,6,1)],
    "route": [("l",17,75,37,29,8), ("l",37,29,64,67,8), ("l",64,67,84,25,8), ("e",8,66,26,84,1), ("e",75,16,93,34,1)],
    "cycle": [("o",5,45,43,83,7), ("o",57,45,95,83,7), ("l",24,65,47,28,6), ("l",47,28,76,64,6,1), ("l",47,28,71,28,5)],
    "clock": [("o",10,10,90,90,9), ("l",50,26,50,51,7), ("l",50,51,71,64,7,1), ("e",44,44,56,56,1)],
    "mine": [("e",20,20,80,80), ("l",50,7,50,93,7), ("l",8,50,92,50,7), ("l",20,20,80,80,7), ("l",20,80,80,20,7), ("e",30,29,48,47,1)],
    "profile": [("e",32,11,68,48), ("e",15,54,85,94), ("r",16,75,84,86,1)],
    "split": [("o",9,14,64,85,8), ("o",36,14,91,85,8,1), ("r",46,15,54,85)],
    "orbit": [("o",6,22,94,78,6), ("o",27,6,73,94,5,1), ("e",40,40,60,60), ("e",74,23,89,38,1)],
    "shield": [("p",[(11,23),(50,10),(89,23),(81,61),(50,88),(19,61)]), ("l",31,50,44,63,7,1), ("l",44,63,69,34,7,1)],
    "peak": [("p",[(6,82),(40,17),(80,82)]), ("p",[(41,82),(66,40),(94,82)],1), ("p",[(29,40),(40,17),(54,40)],1)],
    "radar": [("o",10,10,90,90,7), ("o",28,28,72,72,4), ("p",[(48,53),(48,10),(83,27)],1), ("e",43,45,56,58)],
    "keys": [("r",9,28,91,72), ("r",18,37,29,47,1), ("r",43,37,54,47,1), ("r",69,37,80,47,1), ("r",22,55,78,62,1)],
    "sync": [("a",12,12,88,88,20,175,9), ("a",12,12,88,88,200,355,9,1), ("p",[(7,47),(27,47),(17,67)]), ("p",[(73,53),(93,53),(83,33)],1)],
    "portal": [("o",19,9,81,91,9), ("o",32,22,68,78,7,1), ("r",45,41,56,59)],
    "ribbon": [("p",[(28,11),(72,11),(72,87),(50,69),(28,87)]), ("l",39,28,61,28,5,1)],
    "check": [("r",16,16,84,84), ("l",26,48,44,66,9,1), ("l",44,66,76,32,9,1)],
    "screen": [("r",9,22,91,71), ("r",19,31,81,62,1), ("l",35,81,65,81,7)],
    "fan": [("o",10,10,90,90,5), ("e",41,19,66,53), ("e",18,45,54,67,1), ("e",49,45,71,81), ("e",43,43,58,58)],
    "chip": [("r",24,24,76,76), ("r",37,37,63,63,1), *(("l", i, 13, i, 87, 5) for i in (30,50,70)), *(("l", 13, i, 87, i, 5) for i in (30,50,70)), ("r",40,40,60,60,1)],
    "play": [("o",10,10,90,90,8), ("p",[(39,29),(73,50),(39,71)],1)],
    "dice": [("r",17,17,83,83), *(("e", x-5,y-5,x+5,y+5,1) for x,y in ((31,31),(69,31),(50,50),(31,69),(69,69)))],
    "blocks": [("r",12,12,47,47), ("r",53,12,88,47,1), ("r",12,53,47,88,1), ("r",53,53,88,88)],
    "rail": [("l",15,69,72,12,8), ("l",29,85,86,28,8), *(("l",i,i+43,i+21,i+62,6,1) for i in (16,29,42,55))],
    "film": [("r",11,22,89,78), ("r",20,37,80,63,1), *(("r",i,26,i+8,33,1) for i in (19,36,53,70)), *(("r",i,67,i+8,74,1) for i in (19,36,53,70))],
    "bell": [("e",25,14,75,68), ("p",[(25,41),(75,41),(86,72),(14,72)]), ("e",42,74,58,90,1)],
    "download": [("l",50,12,50,62,11), ("p",[(29,47),(71,47),(50,70)]), ("l",15,81,85,81,9,1)],
    "lantern": [("p",[(18,34),(50,14),(82,34)]), ("r",25,39,75,77,1), ("l",38,39,38,78,5), ("l",63,39,63,78,5), ("r",18,79,82,85)],
    "scanner": [("l",15,30,15,15,7), ("l",15,15,30,15,7), ("l",70,15,85,15,7), ("l",85,15,85,30,7), ("l",15,70,15,85,7), ("l",15,85,30,85,7), ("l",70,85,85,85,7), ("l",85,85,85,70,7), ("l",15,50,85,50,9,1)],
    "boot": [("r",15,22,85,78), ("l",28,39,42,50,6,1), ("l",42,50,28,61,6,1), ("l",49,62,73,62,6,1)],
    "speech": [("r",12,19,88,70), ("p",[(23,68),(52,68),(24,87)]), ("l",27,39,72,39,6,1), ("l",27,52,61,52,6,1)],
    "pulse": [("l",8,55,27,55,7), ("l",27,55,40,23,7), ("l",40,23,57,76,7,1), ("l",57,76,70,43,7,1), ("l",70,43,92,43,7)],
    "prism": [("p",[(48,13),(83,72),(20,79)]), ("p",[(48,13),(59,64),(83,72)],1), ("l",10,84,90,84,4)],
    "network": [("l",15,28,48,53,6), ("l",84,21,48,53,6), ("l",48,53,72,83,6), ("l",48,53,20,80,6), *(("e",x-8,y-8,x+8,y+8,1) for x,y in ((15,28),(84,21),(48,53),(72,83),(20,80)))],
    "compass": [("o",11,11,89,89,6), ("p",[(72,22),(57,57),(29,77),(43,43)]), ("p",[(72,22),(57,57),(43,43)],1)],
    "chess": [("p",[(29,70),(33,49),(39,41),(32,31),(52,14),(66,18),(73,52),(69,70)]), ("r",22,74,78,85,1), ("e",51,23,57,29,1)],
    "hand": [("r",33,45,70,77), *(("l",x,top,x,59,8) for x,top in ((38,27),(49,13),(60,19),(70,31))), ("l",38,66,19,46,9,1)],
    "qr": [("r",14,14,42,42), ("r",59,14,86,42), ("r",14,58,42,86), ("r",22,22,34,34,1), ("r",67,22,78,34,1), ("r",22,66,34,78,1), ("r",60,58,70,70,1), ("r",75,74,86,86)],
    "catalog": [("r",16,20,84,80), ("l",75,34,28,34,5,1), ("l",65,48,28,48,5,1), ("l",58,62,28,62,5,1)],
    "pixel": [("r",24,24,76,76), ("r",10,39,90,61), ("r",39,10,61,90), ("r",39,39,61,61,1)],
    "cube": [("p",[(50,10),(89,32),(89,69),(50,90),(11,69),(11,32)]), ("p",[(50,54),(89,32),(89,69),(50,90)],1), ("l",50,54,11,32,4,1)],
    "gear": [("o",19,19,81,81,13), *(("l",50+int(29*math.cos(a)),50+int(29*math.sin(a)),50+int(43*math.cos(a)),50+int(43*math.sin(a)),8) for a in [i*math.pi/4 for i in range(8)]), ("e",42,42,58,58,1)],
    "phone": [("r",29,10,71,90), ("r",35,21,65,70,1), ("e",45,75,55,85,1)],
    "sign": [("l",19,74,40,38,6), ("l",40,38,48,70,6), ("l",48,70,65,48,6), ("l",65,48,82,60,6), ("l",15,84,85,84,4,1)],
}


def make_plates(motif):
    plates = [Image.new("L", (200, 200)) for _ in range(2)]
    for kind, *args in GLYPHS[motif]:
        default_length = {"l": 5, "o": 5, "a": 7, "r": 4, "e": 4, "p": 1}[kind]
        plate_index = args.pop() if len(args) > default_length else 0
        draw = ImageDraw.Draw(plates[plate_index])
        if kind == "p":
            draw.polygon([(2*x, 2*y) for x, y in args[0]], fill=255)
            continue
        coords = tuple(2 * v for v in args[:4])
        if kind == "l":
            draw.line(coords, fill=255, width=2*args[4])
            radius = args[4]
            for x, y in (coords[:2], coords[2:]):
                draw.ellipse((x-radius, y-radius, x+radius, y+radius), fill=255)
        elif kind == "o":
            draw.ellipse(coords, outline=255, width=2*args[4])
        elif kind == "a":
            draw.arc(coords, args[4], args[5], fill=255, width=2*args[6])
        elif kind == "r":
            draw.rounded_rectangle(coords, 4, fill=255)
        else:
            draw.ellipse(coords, fill=255)
    return plates


def render(project_id, motif, palette):
    rng = random.Random(project_id)
    paper, ink, second = palette
    image = Image.new("RGB", SIZE, paper)
    width, height = image.size
    draw = ImageDraw.Draw(image)
    # Visible coarse printing screen and cut-off registration marks.
    texture = rng.randrange(4)
    for y in range(3, height, 8):
        for x in range(3 + 4*(y//8 % 2), width, 8):
            show = (x+y > width//2, x-y < width//2, abs(x-width//2) > 102, y > height//2)[texture]
            if show:
                draw.ellipse((x,y,x+1,y+1), fill=ink)
    cx = rng.choice((width//2-34, width//2, width//2+34))
    cy = height//2
    for radius in (72, 107, 143):
        draw.arc((cx-radius, cy-radius, cx+radius, cy+radius),
                 20 + texture*25, 208 + texture*25, fill=second, width=2)
    draw.line((15, 20, 53, 20), fill=ink, width=2)
    draw.line((21, 14, 21, 43), fill=ink, width=2)
    draw.line((width-43, height-21, width-14, height-21), fill=second, width=2)
    draw.line((width-20, height-44, width-20, height-15), fill=second, width=2)
    plates = [p.resize((174,174), Image.Resampling.LANCZOS)
              for p in make_plates(motif)]
    angle = rng.choice((-12, -6, 0, 6, 12))
    plates = [p.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True) for p in plates]
    solid = ImageChops.lighter(*plates)
    x, y = cx-solid.width//2, cy-solid.height//2
    image.paste(second, (x+9,y+8), solid)
    image.paste(ink, (x,y), solid)
    image.paste(paper, (x,y), plates[1])
    return image


def main():
    projects = json.loads((ROOT / "data/projects.json").read_text(encoding="utf-8"))
    motifs = json.loads(Path(__file__).with_name("jacket-motifs.json").read_text(encoding="utf-8"))
    projects_by_id = {project["id"]: project for project in projects}
    ids = projects_by_id.keys()
    assert ids == motifs.keys(), "Add a motif for each project in jacket-motifs.json."
    OUT.mkdir(parents=True, exist_ok=True)
    atlas = Image.new("RGB", (COLS*ATLAS_SIZE[0], math.ceil(len(ids)/COLS)*ATLAS_SIZE[1]))
    used = {}
    manifest = {}
    for index, project_id in enumerate(sorted(ids)):
        motif = motifs[project_id]
        family = CATEGORY_FAMILY[projects_by_id[project_id]["category"]]
        papers, ink, accents = FAMILIES[family]
        palettes = [(paper, ink, accent) for paper in papers for accent in accents]
        choices = used.setdefault((family, motif), set())
        seed = int.from_bytes(hashlib.sha256(project_id.encode()).digest()[:4])
        palette = next((seed+step) % len(palettes) for step in range(len(palettes))
                       if (seed+step) % len(palettes) not in choices)
        choices.add(palette)
        image = render(project_id, motif, palettes[palette])
        image.save(OUT / f"{project_id}.webp", quality=86, method=5)
        atlas.paste(image.resize(ATLAS_SIZE, Image.Resampling.LANCZOS),
                    ((index % COLS)*ATLAS_SIZE[0], (index // COLS)*ATLAS_SIZE[1]))
        manifest[project_id] = index

    atlas.save(OUT / "atlas.webp", quality=76, method=5)
    (OUT / "atlas.json").write_text(json.dumps(
        {"columns": COLS, "width": ATLAS_SIZE[0], "height": ATLAS_SIZE[1], "tiles": manifest},
        ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(manifest)} jackets rendered in {OUT}")


if __name__ == "__main__":
    main()
