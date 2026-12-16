"""Print styles shared by the resume and the speaker portfolio."""
from io import BytesIO
import json
from datetime import datetime, timezone
from pathlib import Path
from os import environ
from fontTools.ttLib import TTFont as SourceFont
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
SITE = 'https://sindakhenine.com'
MAIL = json.loads((ROOT / 'content/site/contact.json').read_text())['website']
PHOTO = '/assets/about/sinda-khenine-portrait.jpg'
NAVY, INK, SOFT, BLUE, SKY, MID, FAINT = '#0e192c', '#122443', '#f8f9fc', '#194dc2', '#9dc5ff', '#4a5b74', '#b6c5dc'
LOCALES = ('en', 'de', 'fr')
# Reproducible PDF metadata follows the document edition instead of ReportLab's
# invariant default date in 2000. Honour an explicit release timestamp in CI.
environ.setdefault('SOURCE_DATE_EPOCH', str(int(datetime(2026, 12, 16, tzinfo=timezone.utc).timestamp())))


def load_fonts():
    # Use the Latin subsets cached by next/font. No network access is needed.
    sources = {}
    for path in (ROOT / '.next/static/media').glob('*.woff2'):
        f = SourceFont(path)
        if 'fvar' in f and {65, 233, 252} <= set(f.getBestCmap()):
            name = f['name'].getDebugName(1)
            for family in ['Inter', 'Space Grotesk', 'JetBrains Mono']:
                if name.startswith(family):
                    sources[family] = path
    for alias, family, weight in [('body','Inter',400),('medium','Inter',600),
                                   ('display','Space Grotesk',600),('mono','JetBrains Mono',500)]:
        if family not in sources:
            raise RuntimeError(f'Run npm run build to cache {family} first.')
        f = instantiateVariableFont(SourceFont(sources[family]), {'wght':weight})
        # A distinct PostScript name prevents ReportLab reusing another weight.
        for item in f['name'].names:
            if item.nameID == 6:
                item.string = (family.replace(' ', '') + '-' + str(weight)).encode(item.getEncoding())
        buf = BytesIO()
        f.flavor = None
        f.save(buf)
        buf.seek(0)
        pdfmetrics.registerFont(TTFont(alias, buf))
    # The website falls back to Times New Roman for the italic surname.
    italic = Path(environ.get('SERIF_ITALIC', '/System/Library/Fonts/Supplemental/Times New Roman Italic.ttf'))
    if italic.is_file():
        pdfmetrics.registerFont(TTFont('serif', str(italic)))
    else:
        pdfmetrics.registerFont(pdfmetrics.Font('serif', 'Times-Italic', 'WinAnsiEncoding'))


def width(text, face, size):
    return pdfmetrics.stringWidth(text, face, size)


def lines(text, box, face, size):
    result = []
    for para in text.split('\n'):
        line = ''
        for word in para.split():
            test = (line+' '+word).strip()
            if line and width(test, face, size) > box:
                result.append(line)
                line = word
            else:
                line = test
        result.append(line)
    return result


class Page:
    """Coordinates use a top left origin. Keep text and links native to the PDF."""
    def __init__(self, path, title, size, lang):
        self.lang = lang
        self.w, self.h = size
        self.pdf = Canvas(str(path), pagesize=size, lang=lang, pageCompression=1, invariant=True)
        self.pdf.setAuthor('Sinda Khenine')
        self.pdf.setCreator('Sinda Khenine | sindakhenine.com')
        self.pdf.setTitle('Sinda Khenine | '+title)

    def local(self, path):
        return SITE + ('' if self.lang == 'en' else '/' + self.lang) + path

    def fill(self, color, x=0, y=0, w=None, h=None):
        self.pdf.setFillColor(HexColor(color))
        self.pdf.rect(x, self.h-y-(h or self.h), w or self.w, h or self.h, stroke=0, fill=1)

    def photo(self, path, x, y, w, h):
        self.pdf.drawImage(str(PUBLIC / path.lstrip('/')),x,self.h-y-h,w,h,
                           preserveAspectRatio=True,anchor='c',mask='auto')

    def label(self, text, x, y, face, size, color, url=None):
        advance = width(text,face,size)
        assert x >= 0 and x+advance <= self.w+.2 and y+size < self.h, (text,x,y,advance)
        baseline = self.h-y-size*.89
        self.pdf.setFillColor(HexColor(color))
        self.pdf.setFont(face, size)
        self.pdf.drawString(x,baseline,text)
        if url:
            self.pdf.linkURL(url,(x,baseline-size*.27,x+max(advance,18),baseline+size*.95),
                             relative=0,thickness=0)
        return x+advance

    def paragraph(self, text, x, y, w, size=10.4, leading=14.9, face='body', color=MID):
        for line in lines(text, w, face, size):
            assert width(line, face, size) <= w + .1, line
            self.label(line,x,y,face,size,color)
            y += leading
        return y
