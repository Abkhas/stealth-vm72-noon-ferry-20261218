#!/usr/bin/env python3
"""Render 4 distinct mid-action 1024x640 shots of THE NOON FERRY LEDGER.
Bright noon grammar: one giant rule, one cone, explicit HIDE shade,
<=3 painted verbs per scene, priced footer signs."""
import math, os
from PIL import Image, ImageDraw, ImageFont
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def F(s, b=True): return ImageFont.truetype(B if b else R, s)
INK = (18, 51, 50); TEAL = (13, 110, 105); RED = (178, 44, 36)
CREAM = (253, 243, 216); SAND = (247, 227, 172); PAPER = (255, 250, 238)
PURPLE = (123, 45, 139); GREEN = (13, 138, 95); ORANGE = (245, 120, 30)
OUT = os.path.join(os.path.dirname(__file__), "..", "screenshots")

def pill(d, cx, cy, text, size=23, fill=PAPER, fg=INK):
    f = F(size); w = d.textlength(text, font=f)
    d.rounded_rectangle([cx - w/2 - 12, cy - size/2 - 7, cx + w/2 + 12, cy + size/2 + 9],
                        14, fill=fill, outline=INK, width=3)
    d.text((cx, cy), text, font=f, fill=fg, anchor="mm")
    return w + 24

def header(d, rnd, place, alarm, clock, loot, tag, tagfill):
    d.rectangle([0, 0, 1024, 54], fill=INK)
    d.text((14, 27), f"ROUND {rnd}/12 · {place}", font=F(17), fill=(255, 255, 255), anchor="lm")
    d.text((466, 27), "THE NOON FERRY LEDGER", font=F(19), fill=(255, 240, 190), anchor="mm")
    d.text((742, 27), f"ALARM {alarm} {clock} LOOT {loot}", font=F(17), fill=(255, 255, 255), anchor="mm")
    pill(d, 962, 27, tag, 16, fill=tagfill, fg=(255, 255, 255))

def giant_rule(d):
    # ONE giant rule, readable at shrink size
    d.rectangle([0, 54, 1024, 126], fill=CREAM)
    d.text((512, 90), "SHADE = SAFE · SUN = SEEN", font=F(56), fill=INK, anchor="mm")
    d.rectangle([0, 124, 512, 130], fill=TEAL)
    d.rectangle([512, 124, 1024, 130], fill=RED)

def footer(d, counts=False):
    if counts:
        d.rectangle([0, 548, 1024, 580], fill=PAPER)
        d.text((512, 564), "384 LEVELS · 1,536 WARDENS · 1,152 MEDALS · bot 384/384 unseen · GRADE S",
               font=F(19), fill=INK, anchor="mm")
    d.rectangle([0, 580, 1024, 640], fill=INK)
    d.text((14, 610), "NEXT\nMOVE", font=F(16), fill=(255, 240, 190), anchor="lm")
    signs = [("1 BANK $180", "safe, left unseen"), ("2 DECOY -$40", "INES chases ghost 3.2s"),
             ("3 WAIT 2.4s", "shade moves, unseen"), ("4 CARRY $360", "cash now, seen risk")]
    for i, (a, b) in enumerate(signs):
        x = 92 + i * 238
        d.text((x, 600), a, font=F(23), fill=(255, 255, 255), anchor="lm")
        d.text((x, 626), b, font=F(16, False), fill=(191, 227, 218), anchor="lm")

def actor(d, x, ground, coat, hat, label, scale=1.0, crouch=False):
    h = (150 if not crouch else 96) * scale
    d.polygon([(x - 30*scale, ground), (x + 30*scale, ground),
               (x + 20*scale, ground - h), (x - 20*scale, ground - h)], fill=coat, outline=INK)
    d.ellipse([x - 24*scale, ground - h - 48*scale, x + 24*scale, ground - h], fill=(255, 217, 179), outline=INK, width=3)
    d.rectangle([x - 30*scale, ground - h - 56*scale, x + 30*scale, ground - h - 40*scale], fill=hat, outline=INK, width=2)
    d.text((x, ground - 124), label, font=F(19), fill=(255,255,255), anchor="mm") if label else None
    d.ellipse([x + 6*scale, ground - h - 34*scale, x + 16*scale, ground - h - 24*scale], fill=INK)

def hide_spot(d, x, ground):
    # explicit foreground hiding spot: striped awning + crates, HIDE painted
    d.rectangle([x - 10, ground - 218, x + 200, ground], fill=(18, 110, 105, 70))
    for i in range(6):
        c = TEAL if i % 2 == 0 else PAPER
        d.polygon([(x - 16 + i*38, ground - 262), (x + 22 + i*38, ground - 262),
                   (x + 34 + i*38, ground - 220), (x - 4 + i*38, ground - 220)], fill=c, outline=INK)
    for (cx, cy, s) in [(x, ground - 92, 92), (x + 92, ground - 92, 92), (x + 46, ground - 176, 84)]:
        d.rectangle([cx, cy, cx + s, cy + s], fill=(196, 140, 78), outline=INK, width=4)
        d.line([cx, cy, cx + s, cy + s], fill=(140, 95, 50), width=4)
        d.line([cx + s, cy, cx, cy + s], fill=(140, 95, 50), width=4)
    d.rounded_rectangle([x + 34, ground - 74, x + 156, ground - 26], 10, fill=TEAL, outline=PAPER, width=3)
    d.text((x + 95, ground - 50), "HIDE", font=F(36), fill=(255, 255, 255), anchor="mm")

def you_head(d, label):
    # head + shoulders over the crate stack, legs occluded by crates
    d.polygon([(668, 430), (732, 430), (722, 378), (678, 378)], fill=GREEN, outline=INK)
    d.ellipse([676, 330, 724, 378], fill=(255, 217, 179), outline=INK, width=3)
    d.rectangle([670, 322, 730, 338], fill=TEAL, outline=INK, width=2)
    pill(d, 700, 452, label, 19, fill=PAPER, fg=TEAL)

def cone(d, x, y, tx, ty, spread=118):
    d.polygon([(x, y), (tx, ty - spread), (tx, ty + spread)], fill=(245, 120, 30, 185), outline=RED)

def verb(d, n, cx, cy, text):
    pill(d, cx, cy, text, 23)
    w = d.textlength(text, font=F(23))
    bx = cx - w/2 - 34
    d.ellipse([bx - 17, cy - 17, bx + 17, cy + 17], fill=RED, outline=PAPER, width=3)
    d.text((bx, cy), str(n), font=F(22), fill=(255, 255, 255), anchor="mm")

def scene_base(kind):
    im = Image.new("RGB", (1024, 640), CREAM)
    d = ImageDraw.Draw(im, "RGBA")
    # bright sky + sun (the enemy is daylight itself)
    d.rectangle([0, 130, 1024, 470], fill=(255, 248, 220))
    d.ellipse([884, 140, 964, 220], fill=(255, 196, 40), outline=ORANGE, width=5)
    if kind == "deck":
        d.rectangle([0, 400, 1024, 470], fill=(120, 200, 205))          # sea strip
        d.polygon([(60, 400), (150, 330), (150, 400)], fill=PAPER, outline=INK)  # sail
        d.line([150, 320, 150, 410], fill=INK, width=5)
    elif kind == "arcade":
        for x in range(30, 980, 190):
            d.arc([x, 210, x + 150, 470], 180, 360, fill=(210, 170, 110), width=16)
            d.rectangle([x, 340, x + 16, 470], fill=(210, 170, 110))
    elif kind == "stair":
        for i in range(7):
            d.rectangle([40 + i*86, 470 - i*34, 130 + i*86, 478 - i*34], fill=(226, 196, 150), outline=INK, width=2)
    else:  # gate yard
        for x in (70, 240, 410):
            d.rectangle([x, 250, x + 90, 470], fill=(240, 220, 180), outline=INK, width=3)
            d.polygon([(x - 8, 250), (x + 45, 208), (x + 98, 250)], fill=RED, outline=INK)
    d.rectangle([0, 470, 1024, 580], fill=SAND)                          # bright floor
    d.line([0, 470, 1024, 470], fill=INK, width=4)
    # exit gate, always right
    d.rounded_rectangle([918, 252, 1006, 478], 40, fill=TEAL, outline=INK, width=4)
    d.text((962, 330), "EXIT", font=F(30), fill=(255, 255, 255), anchor="mm")
    d.text((962, 368), "FERRY →", font=F(19), fill=(255, 240, 190), anchor="mm")
    return im, d

def enrich(d, kind):
    # lived-in level detail so scenes read as played levels, not diagrams:
    # floor planks, scattered props, extra shade patches, patrol route,
    # background wardens with state tags, loot sacks.
    for x in range(0, 1024, 64):
        d.line([x, 470, x - 30, 580], fill=(232, 205, 145), width=3)
    for (x, y, w) in [(60, 500, 150), (300, 530, 120), (820, 520, 90)]:
        d.ellipse([x, y, x + w, y + 26], fill=(18, 110, 105, 55))
    # patrol route: dashed path with turn markers
    for x in range(210, 530, 26):
        d.line([x, 560, x + 14, 560], fill=(123, 45, 139), width=4)
    for x in (210, 520):
        d.ellipse([x - 9, 551, x + 9, 569], outline=(123, 45, 139), width=4)
    d.text((365, 566), "INES patrol", font=F(16), fill=(123, 45, 139), anchor="ma")
    # background wardens (no cones: one cone stays the rule)
    actor(d, 120, 470, (90, 90, 160), INK, "", 0.72)
    pill(d, 120, 330, "TOMAS 34%", 16)
    actor(d, 862, 548, (160, 90, 60), INK, "", 0.72)
    pill(d, 862, 408, "BRUNO 12%", 16)
    # props per place
    if kind == "deck":
        d.rectangle([210, 300, 262, 400], fill=(178, 44, 36), outline=INK, width=3)  # funnel
        d.ellipse([218, 268, 268, 302], fill=(240, 240, 240), outline=INK, width=2) # smoke
        for x in (300, 340, 380):
            d.ellipse([x, 520, x + 34, 552], fill=(196, 140, 78), outline=INK, width=3)  # barrels
    elif kind == "arcade":
        for x in (200, 430):
            d.rectangle([x, 400, x + 120, 470], fill=(150, 100, 60), outline=INK, width=3)  # stalls
            for i, c in enumerate([(255, 170, 40), (220, 60, 60), (90, 180, 90)]):
                d.ellipse([x + 12 + i*36, 376, x + 42 + i*36, 404], fill=c, outline=INK, width=2)
    elif kind == "stair":
        for x in (240, 330, 420):
            d.rectangle([x, 430, x + 54, 470], fill=(240, 220, 180), outline=INK, width=3)  # ticket booths
            d.text((x + 27, 450), "TIX", font=F(17), fill=INK, anchor="mm")
    else:
        for x in (200, 320, 440):
            d.polygon([(x, 470), (x + 30, 416), (x + 60, 470)], fill=(255, 250, 238), outline=INK)  # sacks
            d.text((x + 30, 448), "$", font=F(22), fill=TEAL, anchor="mm")
    # loot sacks near exit + rope coils
    for x in (850, 884):
        d.ellipse([x, 512, x + 40, 548], fill=(226, 196, 150), outline=INK, width=3)
    d.ellipse([520, 522, 576, 552], outline=(150, 110, 60), width=6)

def shot1():
    im, d = scene_base("deck"); enrich(d, "deck")
    header(d, 1, "Noon Deck", "22%", "0:12.0", "$180", "NEAR MISS", TEAL)
    giant_rule(d)
    d.text((28, 142), "NEAR MISS — shade saved you — INES WARY 76% → 18%", font=F(29), fill=INK)
    hide_spot(d, 618, 548)
    you_head(d, "YOU · HIDDEN")
    cone(d, 372, 392, 622, 452)
    actor(d, 350, 548, PURPLE, RED, "INES 76%", 1.25)
    # ghost where she remembers, west
    d.rounded_rectangle([118, 372, 182, 548], 18, outline=RED, width=4)
    d.text((150, 350), "?", font=F(40), fill=RED, anchor="mm")
    verb(d, 1, 713, 250, "HIDE IN SHADE")
    verb(d, 2, 250, 262, "INES REMEMBERS WEST")
    verb(d, 3, 470, 196, "WAIT — SHADE MOVES")
    footer(d); return im

def shot2():
    im, d = scene_base("arcade"); enrich(d, "arcade")
    header(d, 2, "Customs Arcade", "64%", "1:01.4", "$540", "SEEN", RED)
    giant_rule(d)
    d.text((28, 142), "SEEN IN SUN — her line breaks in shade, run", font=F(29), fill=RED)
    hide_spot(d, 618, 548)
    you_head(d, "YOU · RUN → SHADE")
    cone(d, 402, 392, 622, 452)
    actor(d, 380, 548, PURPLE, RED, "INES SEES", 1.25)
    verb(d, 1, 713, 250, "RUN TO SHADE")
    verb(d, 2, 238, 262, "LINE BROKEN 3.6s")
    verb(d, 3, 478, 196, "COOL IN SHADE")
    footer(d); return im

def shot3():
    im, d = scene_base("stair"); enrich(d, "stair")
    header(d, 8, "Ticket Stair", "8%", "0:58.4", "$0", "BELL", ORANGE)
    giant_rule(d)
    d.text((28, 142), "bell heard, not seen — INES turns wrong", font=F(29), fill=INK)
    hide_spot(d, 618, 548)
    you_head(d, "YOU · HIDDEN")
    cone(d, 420, 392, 150, 452)  # cone points wrong way (west)
    actor(d, 442, 548, PURPLE, RED, "INES AWAY", 1.25)
    # sun prints trail, priced
    for i, x in enumerate((180, 250, 320)):
        d.ellipse([x, 536, x + 34, 552], fill=RED)
    verb(d, 1, 713, 250, "HIDE IN SHADE")
    verb(d, 2, 250, 262, "INES TURNS WRONG")
    verb(d, 3, 478, 196, "PRINTS IN SUN -$40")
    footer(d); return im

def shot4():
    im, d = scene_base("gate"); enrich(d, "gate")
    header(d, 12, "Ferry Gate Yard", "18%", "2:04.7", "$720", "COOLING", TEAL)
    giant_rule(d)
    d.text((28, 142), "she searches west — the shade cools you", font=F(29), fill=INK)
    hide_spot(d, 618, 548)
    you_head(d, "YOU · COOLING")
    cone(d, 372, 392, 622, 452)
    actor(d, 350, 548, PURPLE, RED, "INES ?", 1.25)
    d.rounded_rectangle([118, 372, 182, 548], 18, outline=RED, width=4)
    d.text((150, 350), "?", font=F(40), fill=RED, anchor="mm")
    verb(d, 1, 713, 250, "SEARCHES WRONG")
    verb(d, 2, 250, 262, "REMEMBERS WEST ?")
    verb(d, 3, 478, 196, "COOL IN SHADE")
    footer(d, counts=True); return im

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    shots = [("1-the-noon-deck.jpg", shot1()), ("2-customs-arcade.jpg", shot2()),
             ("3-ticket-stair.jpg", shot3()), ("4-ferry-gate-yard.jpg", shot4())]
    for name, im in shots:
        p = os.path.join(OUT, name)
        im.save(p, quality=88)
        print(name, os.path.getsize(p))
