#!/usr/bin/env python3
"""Long Press card generator (longpress.news).
Usage: python3 make_card.py "<PILLAR>" "<HOOK>" "<SUBTITLE or ''>" <out.png> [hook|ig|news]
"""
import base64, glob, json, os, sys, urllib.error, urllib.request
from PIL import Image, ImageDraw, ImageFont
try:
    import icons as _icons
except Exception:
    _icons = None

# --- AI illustration (13 Sept) ------------------------------------------
# Per-story illustration via Gemini image gen, replacing the small drawn
# icon with something that actually depicts the story. Two files come out
# of every card: card_N.png (this card, headline baked in, for social) and
# illustration_N.png beside it (same picture alone, no headline -- that one
# is what the LONG PRESS SITE shows, since the site already renders the
# real headline as text and a second copy baked into the picture is just
# redundant there). import-roundup.mjs on the longpress side looks for
# illustration_N.png next to each card_N.png and prefers it; nothing on
# this side has to know that -- it is purely a naming convention.
#
# Never let this block a publish: no key, a network hiccup, or a slow
# response all just fall through to the old drawn icon (draw_icon below).
# 21 Oct 2026: moved off Nano Banana Pro ($0.134 per 1K image) to Nano Banana 2.1
# ($0.0336 per 1K image). Rollback: set LP_GEMINI_MODEL=gemini-3-pro-image-preview.
_GEMINI_MODEL = os.environ.get("LP_GEMINI_MODEL", "gemini-nano-banana-2.1")
# 15 Sept: 25s was too tight -- a plain manual call measured ~20s with a
# quiet machine, so any extra load (a background macOS/Xcode update was
# running during the 15 Sept task) or the preview model's normal jitter
# pushes it over. That silently loses the illustration for the day and
# the site falls back to showing the headline-baked social card instead --
# not a crash, just the wrong image, so nothing surfaced it. Widened to 45s
# and given one retry (see generate_illustration) rather than trusting a
# single tight attempt.
_GEMINI_TIMEOUT = 45  # seconds per attempt
_GEMINI_ATTEMPTS = 2  # was 3: each extra attempt is a full paid image
# Hard cap on paid calls per calendar day (IST), counted across every run and
# manual test. 5 slots + 3 retries. Raise with LP_GEMINI_DAILY_CALLS=N for a
# one-off regeneration. When spent, callers fall back to the drawn icon.
_GEMINI_DAILY_BUDGET = int(os.environ.get("LP_GEMINI_DAILY_CALLS", "8"))

def _budget_take():
    """Count one paid call against today's budget. False = budget spent.
    Bookkeeping errors never block a publish (returns True)."""
    import datetime
    try:
        d = os.path.join(os.path.expanduser("~"), ".lp_gemini_budget")
        os.makedirs(d, exist_ok=True)
        p = os.path.join(d, datetime.date.today().isoformat() + ".txt")
        n = int(open(p).read().strip() or 0) if os.path.exists(p) else 0
        if n >= _GEMINI_DAILY_BUDGET:
            return False
        with open(p, "w") as f:
            f.write(str(n + 1))
    except Exception:
        return True
    return True

def _load_env_file():
    """Pick up GEMINI_API_KEY from a .env file, no dotenv dependency needed
    for one line. Checks the repo root and this script's own directory;
    real environment variables always win (setdefault), this only fills a
    gap. Whatever invokes this script (the daily task, a manual run, CI)
    doesn't need to know or set anything -- it's picked up automatically."""
    here = os.path.dirname(os.path.abspath(__file__))
    for path in (os.path.join(here, "..", "..", ".env"), os.path.join(here, ".env"),
                 "/Users/masterswami/Documents/GitHub/Builtbyswami/.env"):
        if not os.path.exists(path):
            continue
        for line in open(path):
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

_load_env_file()

def _illustration_path(out):
    """card_3.png -> illustration_3.png, same folder. Falls back to a
    generic name if `out` doesn't match the card_N.png convention (e.g. a
    one-off manual call) so this never raises."""
    d, base = os.path.split(out)
    if base.startswith("card_") and base.endswith(".png"):
        return os.path.join(d, "illustration_" + base[len("card_"):])
    return os.path.join(d, "illustration_" + base)

# Verge/WIRED-style palette, toned down 13 Oct 2026: one flat colour field per
# card, a contrast accent, dark linework. Each pair is halfway between the old
# neon set and a muted set, so the daily five still feel varied but not loud.
# Rotated per story and picked deterministically from the story text so a
# retry keeps the same colour.
_PALETTE = [
    ("#E3C58A", "#34323F"),  # amber + slate
    ("#D98E72", "#34323F"),  # terracotta + slate
    ("#9DBDB6", "#34323F"),  # sage + slate
    ("#D6B878", "#2F5F5A"),  # mustard + deep teal
    ("#C9D1D6", "#A65D46"),  # mist + rust
    ("#C9A99B", "#34323F"),  # clay + slate
    ("#5B8A84", "#F3EEE1"),  # teal + paper
]

def _pick_palette(seed):
    import hashlib
    h = int(hashlib.md5(seed.encode()).hexdigest(), 16)
    return _PALETTE[h % len(_PALETTE)]

def _has_text(path):
    """True only for confident lettering. Gemini sometimes bakes words into
    the picture; catch it with tesseract so the caller can retry. Film grain
    and halftone produce low-confidence noise (49 or less in tests, 29 Nov),
    so only words read at 70+ count. Best-effort: never block a publish."""
    import subprocess, csv, io, re
    for binp in ("/opt/homebrew/bin/tesseract", "tesseract"):
        try:
            out = subprocess.run([binp, path, "stdout", "--psm", "11", "tsv"],
                                 capture_output=True, text=True, timeout=20)
            rows = csv.DictReader(io.StringIO(out.stdout or ""), delimiter="\t",
                                  quoting=csv.QUOTE_NONE)
            return any(re.search(r"[A-Za-z]{3,}", r.get("text") or "")
                       and float(r.get("conf") or -1) >= 70 for r in rows)
        except FileNotFoundError:
            continue
        except Exception:
            return False
    return False

# --- Daily Five art direction (30 Nov) ----------------------------------
# "Photograph the thing, then work on the print." Details in the Long Press
# project doc claude/longpress-art-direction.md. Known Issue keeps the older
# flat prompt (_flat_prompt) until its own treatment ships.
#
# The daily task can art-direct each story by writing
# art_briefs_<DATE>.json beside the cards before it runs this script:
#   {"1": {"treatment": "cutout|misprint|flash", "subject": "...",
#          "colours": "name #HEX, name #HEX, lime #CDE063"}, "2": {...}}
# Without that file the model gets only the card hook, with the treatment
# and colours rotated by slot.
_ART_HOUSE = """You are making editorial art for a technology publication. It must look
like the work of a magazine art director who photographed real objects and then
worked on the print by hand. It must not look like digital vector art or a 3D render.

Photographic truth: real materials with real flaws (dust, scuffs, creases,
fingerprints, uneven paper edges), one consistent light source with believable
shadows, natural skin texture on any hands.
Print finish: visible film grain, coarse halftone dots in the shadows, ink that
sits slightly off register, matte paper. No glossy sheen, no glow, no smooth
digital gradient.
Composition: asymmetric and confident. One large subject, cropped by at least one
side of the frame, with one area of calm empty colour. Keep the point of the
picture inside the middle three quarters of the frame height, because the top and
bottom strips are sometimes trimmed. Labels cover the lower left of the picture
on screen, so keep the point of the picture, and any small prop that carries it,
out of the bottom third on the left side. Move it higher or further right even if
the SUBJECT below places it there. The lime element must be unmistakably lime,
never cream or white, and at least a fifth of the frame wide so it still reads in
a small thumbnail.

Never include: any lettering, numbers or symbols that read as writing; any logo,
brand mark or app icon; any identifiable person or face; a recognisable branded
device (a phone, if one appears, is a plain unbranded handset); fake app screens;
currency notes; government emblems; padlocks, keyholes, balance scales or
hourglasses; checkerboard corner blocks; scattered plus signs, sparkles or
confetti; robots; circuit-brain imagery."""

_ART_TREATMENTS = {
    "cutout": """TREATMENT: hand-cut photo collage. Photographic elements cut out with
slightly wobbly scissor edges and a thin off-white paper border, each casting a
short soft shadow. Photos are toned to one colour (duotone). Behind them, two or
three large torn or cut fields of flat painted paper. One hand-made mark only: a
loose grease-pencil circle or a strip of masking tape.""",
    "misprint": """TREATMENT: three-ink screen print made from a real photograph. The
photo is broken into coarse halftone, printed in three spot inks that are visibly
offset from each other by a few millimetres, with overprinted darker colour where
they cross. Flat saturated ground. Uneven ink coverage.""",
    "flash": """TREATMENT: real studio still life, shot on film with a direct hard
flash on a seamless painted paper sweep. Crisp hard-edged shadow thrown to one
side. Deadpan and witty. Slightly imperfect styling, as if built by hand on a table.""",
}
_TREATMENT_ORDER = ("cutout", "misprint", "flash")

# Used only when there is no brief, so five stories never share one scheme.
_ART_COLOURS = [
    "tomato #E4572E, cream #F3EEE1",
    "cobalt #2F4BA8, off-white #F3EEE1",
    "bubblegum pink #EE8FA9, ink #131218",
    "bottle green #1F5C4A, mustard #D9A441",
    "tangerine #F28C28, pale blue #BFD7EA",
    "oxblood #7A2E2A, putty #CFC6B4",
    "violet #5B4B9A, peach #F4B393",
]

def _art_slot(illus_path):
    """(slot, date) from illustration_3_hook_2026-11-30.png, else (None, None)."""
    import re
    m = re.match(r"illustration_(\d+)_hook_(\d{4}-\d{2}-\d{2})\.png$",
                 os.path.basename(illus_path))
    return (int(m.group(1)), m.group(2)) if m else (None, None)

def _art_brief(illus_path):
    """The art director's brief for this slot, or {}. A bad file never blocks."""
    slot, date = _art_slot(illus_path)
    if slot is None:
        return {}
    path = os.path.join(os.path.dirname(os.path.abspath(illus_path)),
                        f"art_briefs_{date}.json")
    if not os.path.exists(path):
        return {}
    try:
        with open(path, encoding="utf-8") as f:
            brief = json.load(f).get(str(slot)) or {}
        return {k: v.strip() for k, v in brief.items()
                if isinstance(v, str) and v.strip()}
    except Exception as e:
        print(f"illustration: art brief ignored ({e})", file=sys.stderr)
        return {}

def _art_prompt(story, illus_path):
    import hashlib
    brief = _art_brief(illus_path)
    slot, date = _art_slot(illus_path)
    if slot is not None:
        turn = slot + int(date.replace("-", ""))
    else:
        turn = int(hashlib.md5(story.encode()).hexdigest(), 16)
    key = brief.get("treatment", "").lower()
    if key not in _ART_TREATMENTS:
        key = _TREATMENT_ORDER[turn % len(_TREATMENT_ORDER)]
    subject = brief.get("subject") or (
        "one real physical object or scene that stands for this story, "
        "with one surprising but truthful visual twist: " + story)
    colours = brief.get("colours") or (
        _ART_COLOURS[turn % len(_ART_COLOURS)] + ", lime #CDE063 on exactly one element")
    print(f"illustration: slot={slot} treatment={key} "
          f"brief={'yes' if brief.get('subject') else 'no'}", file=sys.stderr)
    return (f"{_ART_HOUSE}\n\n{_ART_TREATMENTS[key]}\n\nSUBJECT: {subject}\n"
            f"Colours: {colours}.\n\nFrame: square 1:1, full-bleed to every edge. No border.")

def _compress_png(path):
    """The model returns JPEG bytes. Save a real PNG in 256 dithered colours:
    grain survives, and the file stays near the old size (about 700 KB, not
    2 MB). Never raises."""
    try:
        im = Image.open(path).convert("RGB")
        q = im.quantize(colors=256, method=Image.Quantize.MEDIANCUT,
                        dither=Image.Dither.FLOYDSTEINBERG)
        q.save(path, format="PNG", optimize=True)
    except Exception as e:
        print(f"illustration: compress skipped ({e})", file=sys.stderr)

def _flat_prompt(pillar, hook, story):
    bg, accent = _pick_palette(pillar + "|" + hook)
    return f"""Simple, friendly flat editorial tech illustration, square,
full-bleed, filling the entire frame edge to edge.

Background: ONE flat, matte, opaque colour, {bg}, edge to edge. No gradient,
vignette, border, panel or rounded card. Colours rich but not neon.

Subject: ONE clear, witty visual metaphor for this tech story, drawn as a
simple flat vector filling about 65 percent of the frame: {story}.
Build it from 3 to 5 large geometric shapes with dark outlines and flat fills
in {accent} and warm off-white #F3EEE1. No small detail. Prefer everyday
objects (a key, lock, scale, plug, clock, box, bridge, ladder, leaf, door)
over devices.

Never draw screens, phones or laptops showing an interface, keyboards,
dashboards, charts, documents, signs, packaging, logos or any object that
normally carries writing.

Signature motif: one small black-and-off-white checkerboard block in ONE
corner only (about a seventh of the frame width) and two tiny dots or plus
signs. Nothing else scattered.

Do NOT draw: lightning bolts, starbursts, explosions, motion lines, sparks,
angry or shouting faces, dramatic diagonals, real people or real brand marks.

No text of any kind: no words, letters, numbers, captions, labels or lettered
keys. Flat vector only: no photorealism, no shadows, no 3D.
"""

def generate_illustration(pillar, hook, sub, illus_path):
    """Write a full-bleed, on-brand, text-free illustration for this story
    to illus_path. Returns True on success, False on ANY failure (missing
    key, network error, bad response, timeout) -- callers must treat False
    as "no illustration available" and fall back, never raise."""
    if os.path.exists(illus_path):
        return True  # already made this run/day -- don't re-spend the call
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        return False
    story = f"{pillar}: {hook}" + (f" -- {sub}" if sub else "")
    flat = pillar == "Known Issue"
    prompt = _flat_prompt(pillar, hook, story) if flat else _art_prompt(story, illus_path)
    body = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseModalities": ["IMAGE"],
                             "imageConfig": {"aspectRatio": "1:1", "imageSize": "1K"}},
    }).encode()
    url = (f"https://generativelanguage.googleapis.com/v1beta/models/"
           f"{_GEMINI_MODEL}:generateContent?key={api_key}")
    req = urllib.request.Request(url, data=body,
                                  headers={"Content-Type": "application/json"},
                                  method="POST")
    # One retry: a timeout or a hiccup on attempt 1 is common enough for a
    # preview model that it isn't worth losing the day's illustration over.
    # Still never raises -- callers must keep treating False as "no
    # illustration available" and fall back to the drawn icon.
    for attempt in range(1, _GEMINI_ATTEMPTS + 1):
        if not _budget_take():
            print(f"illustration: daily budget of {_GEMINI_DAILY_BUDGET} calls spent, using icon", file=sys.stderr)
            return False
        try:
            with urllib.request.urlopen(req, timeout=_GEMINI_TIMEOUT) as resp:
                data = json.load(resp)
            _u = data.get("usageMetadata", {})
            print(f"illustration: attempt {attempt} model={_GEMINI_MODEL} out_tokens={_u.get('candidatesTokenCount')} total={_u.get('totalTokenCount')}", file=sys.stderr)
            img_bytes = None
            for cand in data.get("candidates", []):
                for part in cand.get("content", {}).get("parts", []):
                    inline = part.get("inlineData")
                    if inline and inline.get("data"):
                        img_bytes = base64.b64decode(inline["data"])
                        break
                if img_bytes:
                    break
            if not img_bytes:
                print(f"illustration: attempt {attempt} had no image data", file=sys.stderr)
                continue
            with open(illus_path, "wb") as f:
                f.write(img_bytes)
            if flat:
                _tighten_illustration(illus_path)
            # Gemini occasionally bakes in stray/gibberish text despite the
            # prompt. If so, retry (unless this was the last attempt -- a
            # slightly-lettered illustration still beats none).
            lettered = _has_text(illus_path)
            if not flat:
                _compress_png(illus_path)
            if lettered and attempt < _GEMINI_ATTEMPTS:
                print(f"illustration: attempt {attempt} showed stray text, retrying", file=sys.stderr)
                continue
            return True
        except Exception as e:
            print(f"illustration: attempt {attempt} failed ({e})", file=sys.stderr)
            # 429 means cap or rate limit: more attempts only add load and cost.
            if "429" in str(e):
                return False
    return False

def _tighten_illustration(path, margin_frac=0.12, thresh=28):
    """Gemini's framing drifts run to run -- 13 Sept shipped illustrations
    as small as ~48% of the canvas even after asking for "generous padding"
    (the prompt wording that used to sit above). Rather than trust wording
    alone, always re-crop to the artwork's own bounding box afterward: find
    where pixels differ from the sampled background, square up around that
    box with a small margin, and rescale back to the original canvas size.
    No numpy on this Mac, so this stays pure Pillow. Never raises -- a
    detection miss just leaves the original image in place."""
    try:
        from PIL import ImageChops
        im = Image.open(path).convert("RGB")
        w, h = im.size

        def sample_bg():
            px = []
            for x in range(0, w, 8):
                px.append(im.getpixel((x, 0)))
                px.append(im.getpixel((x, h - 1)))
            for y in range(0, h, 8):
                px.append(im.getpixel((0, y)))
                px.append(im.getpixel((w - 1, y)))
            r = sum(p[0] for p in px) / len(px)
            g = sum(p[1] for p in px) / len(px)
            b = sum(p[2] for p in px) / len(px)
            return (round(r), round(g), round(b))

        bg = sample_bg()
        diff = ImageChops.difference(im, Image.new("RGB", (w, h), bg))
        bbox = diff.convert("L").point(lambda p: 255 if p > thresh else 0).getbbox()
        if not bbox:
            return
        left, top, right, bottom = bbox
        bbw, bbh = right - left, bottom - top
        # Already filling the frame -- leave it alone rather than upscale noise.
        if bbw >= w * 0.85 and bbh >= h * 0.85:
            return
        cx, cy = (left + right) / 2, (top + bottom) / 2
        half = max(bbw, bbh) * (1 + margin_frac) / 2
        nl, nt, nr, nb = cx - half, cy - half, cx + half, cy + half
        pad_l, pad_t = max(0, -nl), max(0, -nt)
        pad_r, pad_b = max(0, nr - w), max(0, nb - h)
        work = im
        if pad_l or pad_t or pad_r or pad_b:
            canvas = Image.new("RGB", (w + int(round(pad_l + pad_r)), h + int(round(pad_t + pad_b))), bg)
            canvas.paste(im, (int(round(pad_l)), int(round(pad_t))))
            work = canvas
            nl, nr, nt, nb = nl + pad_l, nr + pad_l, nt + pad_t, nb + pad_t
        crop = work.crop((int(round(nl)), int(round(nt)), int(round(nr)), int(round(nb))))
        crop.resize((w, h), Image.LANCZOS).save(path)
    except Exception as e:
        print(f"illustration: tighten skipped ({e})", file=sys.stderr)

# Long Press palette - the newsroom identity, taken from the site's own
# tokens in longpress.news src/styles/global.css. Cards render on the site's
# MIDNIGHT ground (--ink), not its cream page ground: a cream card disappears
# in a feed, and the site's own inverted blocks and share card are midnight.
MIDNIGHT = (19, 18, 24)     # #131218  ink         the card ground (D7)
PANEL    = (37, 36, 45)     # #25242D  one step up  panels and icon tiles
ORANGE   = (205, 224, 99)   # #CDE063  lime         fills, rules, large type (name kept)
ORANGE_LT= (205, 224, 99)   # #CDE063  lime         accent text on ink
PAPER    = (246, 243, 234)  # #F6F3EA
AMBER    = (227, 197, 138)  # #E3C58A  phosphor, the mark's ring and dot
MUSTARD  = (245, 192, 74)   # #F5C04A  Fine Print yellow
MUTED    = (185, 180, 196)  # #B9B4C4  muted on ink
TEAL     = (25, 195, 174)   # #19C3AE  Known Issue teal
DEEP     = (19, 18, 24)     # text sitting on a lime fill

# Small orange text on midnight is about 3:1 - under the readable line. Use
# ORANGE_LT wherever the accent carries words; ORANGE only for fills, rules
# and display-size type.

# back-compat names, kept so icons.py and any caller keep working
BG, CYAN, WHITE, DARK = MIDNIGHT, ORANGE, PAPER, DEEP

HANDLE = "@longpressnews"

# The site's actual display type (src/styles/global.css --display) is
# Archivo, with Public Sans as body. Earlier revisions of this comment named
# Bricolage Grotesque / Poppins and the fonts/README named Schibsted Grotesk
# - none of those match global.css and none of those TTFs were ever present
# on the Mac this generator runs on (no google-fonts dir, no /usr/share
# DejaVu either - those are Linux paths). Every card since this script
# existed silently fell through every family to ImageFont.load_default(),
# which is why headlines rendered tiny and curly quotes/em dashes rendered
# as boxes. Match by glob (not an exact filename) in case a future family
# ships with an optical-size suffix.
_HERE = os.path.dirname(os.path.abspath(__file__))
FONT_DIRS = (
    os.path.join(_HERE, "fonts"),
    # The daily task copies this script into a temp outputs folder and runs
    # it there, so _HERE/fonts is empty and text silently fell back to a
    # tiny bitmap font. Absolute repo path keeps the brand fonts loading no
    # matter which folder the script runs from.
    "/Users/masterswami/Documents/GitHub/Builtbyswami/scripts/social/fonts",
    "/usr/share/fonts/truetype/google-fonts/",
    "/usr/local/share/fonts",
    os.path.expanduser("~/.fonts"),
)
DEJAVU = "/usr/share/fonts/truetype/dejavu/"
FONT_STACK = ("Archivo", "PublicSans")
# Not every family ships every weight (some boxes have no Poppins-SemiBold),
# so try near weights inside a family before dropping to the next family --
# a slightly heavier cut beats a whole different typeface on the same card.
WEIGHT_FALLBACK = {
    "Bold": ("Bold", "SemiBold", "ExtraBold"),
    "SemiBold": ("SemiBold", "Bold", "Medium"),
    "Medium": ("Medium", "Regular", "SemiBold"),
    "Regular": ("Regular", "Medium"),
}

def _find_font(family, weight):
    for d in FONT_DIRS:
        for pat in (f"{family}-{weight}.ttf", f"{family}*-{weight}.ttf"):
            hits = sorted(glob.glob(os.path.join(d, pat)))
            if hits:
                return hits[0]
    return None

def font(size, weight="Bold"):
    for family in FONT_STACK:
        for w in WEIGHT_FALLBACK.get(weight, (weight,)):
            path = _find_font(family, w)
            if path:
                try:
                    return ImageFont.truetype(path, size)
                except Exception:
                    pass
    dv = "DejaVuSans.ttf" if weight in ("Regular", "Medium") else "DejaVuSans-Bold.ttf"
    try:
        return ImageFont.truetype(DEJAVU + dv, size)
    except Exception:
        pass
    # macOS has none of the Linux font paths above; try a real system font
    # at the requested size before the last-resort bitmap default (which
    # renders microscopically and ignores `size`).
    for macf in ("/System/Library/Fonts/Supplemental/Arial Bold.ttf",
                 "/System/Library/Fonts/Supplemental/Arial.ttf",
                 "/System/Library/Fonts/Helvetica.ttc"):
        try:
            return ImageFont.truetype(macf, size)
        except Exception:
            pass
    return ImageFont.load_default()

def mark(draw, x, y, size):
    """The Long Press mark (D7): lime tile, ink ring at 28%, ink right arc, ink dot.
    Press and hold. Same shape as the site header and favicon."""
    INK = (19, 18, 24)
    RING_ON_TILE = (161, 175, 59)   # ink at 28% over lime
    draw.rounded_rectangle((x, y, x + size, y + size), radius=int(size * 0.26), fill=ORANGE)
    cx, cy = x + size / 2.0, y + size / 2.0
    rr = size * 0.27
    w = max(3, int(round(size * 0.07)))
    box = (cx - rr, cy - rr, cx + rr, cy + rr)
    draw.ellipse(box, outline=RING_ON_TILE, width=w)
    draw.arc(box, start=-90, end=90, fill=INK, width=w)
    r = size * 0.10
    draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=INK)

def wrap(draw, text, fnt, max_w):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=fnt) <= max_w:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines

def rounded(draw, xy, r, fill):
    draw.rounded_rectangle(xy, radius=r, fill=fill)

def pill(draw, x, y, text, fnt):
    tw = draw.textlength(text, font=fnt)
    pad_x, h = 26, 54
    rounded(draw, (x, y, x + tw + pad_x * 2, y + h), 27, CYAN)
    draw.text((x + pad_x, y + h/2), text, font=fnt, fill=DARK, anchor="lm")
    return y + h

def wordmark(draw, W, H):
    fnt = font(38, "SemiBold")
    y = H - 78
    mark(draw, 80, y - 8, 38)
    draw.text((134, y + 11), HANDLE, font=fnt, fill=PAPER, anchor="lm")
    _cx = 134 + draw.textlength(HANDLE, font=fnt) + 10
    draw.rectangle((_cx, y - 1, _cx + 14, y + 23), fill=ORANGE)

def draw_icon(img, icon, W, H):
    if not (_icons and icon):
        return
    _icons.render(img, icon, W - 250, H - 250, 175)

def draw_illustration(img, illus_path, W, H, text_bottom, margin):
    """Paste the generated illustration bottom-right, sized to whatever
    vertical space is actually left below the headline/subtitle -- so a
    long three-line headline gets a smaller picture instead of colliding
    with it, and a short one-line headline gets a bigger one."""
    wordmark_top = H - 78 - 34
    avail = wordmark_top - text_bottom - 24
    size = max(0, min(560, avail, W - margin * 2))
    if size < 220:
        return False  # too little room left to be worth showing at all
    illus = Image.open(illus_path).convert("RGB").resize((size, size), Image.LANCZOS)
    x = W - margin - size
    y = wordmark_top - size
    img.paste(illus, (x, y))
    return True

_SITE_REPO = "/Users/masterswami/Documents/GitHub/Builtbyswami"

def _publish_site_illustration(out, illus_path):
    """The daily task writes social cards to a temp outputs folder as
    card_<N>_hook_<DATE>.png and separately copies card_<N>.png into the
    repo's public/social/<DATE>/ for the Long Press site, which prefers a
    text-free illustration_<N>.png next to it. That copy step only moves the
    card, not the illustration, so the site kept falling back to the
    headline-baked card. Mirror the illustration into the same repo folder
    here; STEP 7d's `git add public/social` then commits it. Best-effort:
    never raise, skip quietly if anything is off (e.g. a one-off manual run
    whose filename doesn't match the card_<N>_hook_<DATE> convention)."""
    import re as _re, shutil as _shutil
    try:
        m = _re.match(r"card_(\d+)_hook_(\d{4}-\d{2}-\d{2})\.png$",
                      os.path.basename(out))
        if not m or not os.path.exists(illus_path):
            return
        n, date = m.group(1), m.group(2)
        if not os.path.isdir(os.path.join(_SITE_REPO, "public", "social")):
            return
        dest_dir = os.path.join(_SITE_REPO, "public", "social", date)
        os.makedirs(dest_dir, exist_ok=True)
        _shutil.copyfile(illus_path, os.path.join(dest_dir, "illustration_%s.png" % n))
    except Exception:
        pass

def make(pillar, hook, sub, out, mode, icon=None):
    if mode == "ig":
        W, H = 1080, 1350
    elif mode == "hook":
        W, H = 1080, 1080
    else:
        W, H = 1080, 1080
    img = Image.new("RGBA", (W, H), BG + (255,))
    d = ImageDraw.Draw(img)
    # subtle top accent bar
    d.rectangle((0, 0, W, 4), fill=CYAN); d.rectangle((0, 4, W, 8), fill=TEAL); d.rectangle((0, 8, W, 12), fill=MUSTARD)
    margin = 80
    # pill tag
    pill_font = font(30, "SemiBold")
    py = pill(d, margin, 150, pillar.upper(), pill_font)
    # accent short bar under pill
    d.rectangle((margin, py + 40, margin + 90, py + 50), fill=CYAN)
    # hook text
    hook_size = 92 if len(hook) < 40 else (76 if len(hook) < 70 else 60)
    hf = font(hook_size, "Bold")
    max_w = W - margin * 2
    lines = wrap(d, hook, hf, max_w)
    y = py + 96
    for ln in lines:
        d.text((margin, y), ln, font=hf, fill=WHITE, anchor="lm")
        y += int(hook_size * 1.22)
    # subtitle
    if sub:
        sf = font(40, "Medium")
        for ln in wrap(d, sub, sf, max_w):
            y += 20
            d.text((margin, y), ln, font=sf, fill=MUTED, anchor="lm")
            y += 46
    illus_path = _illustration_path(out)
    used_illustration = False
    if generate_illustration(pillar, hook, sub, illus_path):
        used_illustration = draw_illustration(img, illus_path, W, H, y, margin)
        if used_illustration:
            _publish_site_illustration(out, illus_path)
    if not used_illustration:
        draw_icon(img, icon, W, H)
    wordmark(ImageDraw.Draw(img), W, H)
    img.convert("RGB").save(out)
    print("saved", out, "(illustration)" if used_illustration else "(icon fallback)")

if __name__ == "__main__":
    pillar = sys.argv[1]
    hook = sys.argv[2]
    sub = sys.argv[3] if len(sys.argv) > 3 else ""
    out = sys.argv[4] if len(sys.argv) > 4 else "card.png"
    mode = sys.argv[5] if len(sys.argv) > 5 else "news"
    icon = sys.argv[6] if len(sys.argv) > 6 else None
    make(pillar, hook, sub, out, mode, icon)
