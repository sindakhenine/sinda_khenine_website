"""Generate all three CVs and an accessible standalone English HTML companion."""
import json
from html import escape
from reportlab.lib.pagesizes import A4
from brand import (ROOT, PUBLIC, SITE, MAIL, PHOTO, NAVY, INK, SOFT, BLUE, SKY, MID, FAINT,
                   LOCALES, Page, width, load_fonts)

FILES = {'en':'Sinda_Khenine_Resume.pdf','de':'Sinda_Khenine_Lebenslauf.pdf','fr':'Sinda_Khenine_CV.pdf'}
SOCIAL = json.loads((ROOT / 'content/site/social.json').read_text())
LINKS = [('LinkedIn', SOCIAL['linkedin']), ('GitHub', SOCIAL['github']),
         ('X · @' + SOCIAL['xHandle'], 'https://x.com/' + SOCIAL['xHandle'])]
DATA = json.loads((ROOT / 'content/site/resume.json').read_text())
W,H = A4
X = 37
TEXT = W - 2*X


def copy_key(value):
    h = 2166136261
    for ch in ' '.join(value.split()):
        h = ((h ^ (ord(ch) & 0xFFFF)) * 16777619) & 0xFFFFFFFF
    return f's{h:x}'


def build(lang):
    catalog = json.loads((ROOT / 'i18n/messages' / f'{lang}.json').read_text())
    def t(s):
        return catalog.get(copy_key(s),s)
    def row(s):
        return s[LOCALES.index(lang)]
    cv = Page(PUBLIC / FILES[lang], t('Resume'), A4, lang)
    html = []
    def link(text, url):
        return f'<a href="{escape(url)}">{escape(text)}</a>'

    def section(name):
        nonlocal y
        html.append(f'<h2>{escape(t(name))}</h2>')
        y += 12
        end = cv.label(t(name), X, y,'display',16,INK)
        cv.fill('#cbd6e6',end+12,y+10,W-X-end-12,.65)
        y += 25

    def entry(title, note='', url=None):
        nonlocal y
        title = t(title)
        html.append('<h3>'+(link(title,url) if url else escape(title))+'</h3>')
        end = cv.label(title,X,y,'display',12.15,BLUE if url else INK,url)
        y += 16
        if note:
            html.append(f'<strong>{escape(note)}</strong>')
            if end + width(note,'medium',9.4)+14 < W-X:
                cv.label(note,W-X-width(note,'medium',9.4),y-13,'medium',9.4,MID)
            else:
                cv.label(note,X,y,'medium',9.4,MID)
                y += 14

    def details(items, bullets=False):
        nonlocal y
        if bullets:
            html.append('<ul>')
        for item in items:
            text = t(item)
            tag = 'li' if bullets else 'p'
            html.append(f'<{tag}>{escape(text)}</{tag}>')
            if bullets:
                cv.label('•',X,y,'medium',10,BLUE)
            pad = 13 if bullets else 0
            y = cv.paragraph(text,X+pad,y,TEXT-pad,size=10.4,leading=14.6,color=INK)+3
        if bullets:
            html.append('</ul>')
        y += 6

    def foot(number):
        print(lang,number,'content bottom',round(y,1),'of',round(H-51,1))
        if y > H-47:
            raise ValueError(f'CV page {number} ({lang}) overflows by {y-H+47:.1f} pt')
        cv.fill('#cbd6e6',X,H-42,TEXT,.7)
        cv.label('Sinda Khenine',X,H-31,'medium',9,INK)
        cv.label('sindakhenine.com',X+93,H-31,'body',9,BLUE,SITE)
        name = row(['December 2026','Dezember 2026','Décembre 2026'])+f'    {number} / 2'
        cv.label(name,W-X-width(name,'mono',8.5),H-30,'mono',8.5,MID)
        cv.pdf.showPage()

    cv.fill(NAVY,0,0,W,153)
    cv.photo(PHOTO,W-X-88,17,88,117.26)
    cv.label('Sinda',X,12,'display',36,SOFT)
    cv.label('Khenine.',X+width('Sinda','display',36)+9,9,'serif',40,SKY)
    cv.label(t(DATA['headline']),X,57,'display',15.8,SOFT)
    cv.label(t(DATA['founder']),X,82,'medium',10.7,SKY)
    cv.label(t(DATA['credential']),X,98,'medium',10.7,FAINT)
    contacts = [(MAIL,'mailto:'+MAIL), ('sindakhenine.com',SITE)]
    start = cv.label(t('Germany'),X,116,'body',9.5,SOFT)+14
    for x, top, links in [(start, 116, contacts), (X, 132, LINKS)]:
        for name, url in links:
            x = cv.label(name,x,top,'medium',9.3,SKY,url)+13
        assert x < W-X-88, 'Contact row overlaps portrait'
    html.extend(['<header><img src="../public'+PHOTO+'" alt="Sinda Khenine">',
                 '<h1>Sinda <i>Khenine.</i></h1>', '<b>'+escape(t(DATA['headline']))+'</b>',
                 '<p>'+escape(t(DATA['founder']))+'<br>'+escape(t(DATA['credential']))+'</p>',t('Germany')+' &nbsp; '+
                 ' &nbsp; '.join(link(a,b) for a,b in contacts)+'<br>'+
                 ' &nbsp; '.join(link(a,b) for a,b in LINKS)+'</header>'])
    y = cv.paragraph(t(DATA['intro']),X,171,TEXT,11,15.7,color=INK)
    html.append('<p>'+escape(t(DATA['intro']))+'</p>')
    section(DATA['stackTitle'])
    for item in DATA['stack']:
        name,tools = t(item['area']),t(item['tools'])
        cv.label(name,X,y,'medium',10,BLUE)
        y = cv.paragraph(tools,X+110,y,TEXT-110,10.05,13.3,color=INK)+4
        html.append(f'<p><b>{escape(name)}</b> &nbsp; {escape(tools)}</p>')
    section(DATA['jobsTitle'])
    for job in DATA['jobs']:
        entry(job['title'])
        meta = f"{t(job['place'])}   /   {t(job['date'])}"
        cv.label(meta,X,y,'medium',9.8,BLUE)
        html.append('<strong>'+escape(meta)+'</strong>')
        y += 16
        details(job['bullets'],True)
    section(DATA['venturesTitle'])
    for venture in DATA['ventures']:
        entry(venture['title'],t(venture['role']),venture['url'])
        details(venture['bullets'])
    foot(1)

    html.append('<div class="pagebreak"></div>')
    cv.fill(NAVY,0,0,W,59)
    cv.label('Sinda',X,16,'display',19,SOFT)
    cv.label('Khenine.',X+width('Sinda','display',19)+5,14,'serif',22,SKY)
    cv.label(MAIL,W-X-width(MAIL,'medium',10),23,'medium',10,SKY,'mailto:'+MAIL)
    y = 68
    section(DATA['proofTitle'])
    for project in DATA['proof']:
        entry(project['title'],url=cv.local(project['path']))
        cv.label(project['stack'],X,y,'medium',9.7,MID)
        html.append('<strong>'+escape(project['stack'])+'</strong>')
        y += 16
        details(project['bullets'])
    section(DATA['outreachTitle'])
    for role in DATA['outreach']:
        entry(role['title'],url=cv.local(role['path']))
        details(role['bullets'])
    section(DATA['educationTitle'])
    for item in DATA['education']:
        entry(item['title'])
        details([t(item['place'])+' '+t(item['focus'])])
    foot(2)
    cv.pdf.save()
    if lang == 'en':
        (ROOT / 'resume/Sinda_Khenine_Resume.html').write_text('''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sinda Khenine | Technical résumé</title>
<style>
body{color:#122443;background:#f8f9fc;max-width:780px;padding:2rem;margin:auto;font:1rem/1.5 Inter,Arial,sans-serif}
header{background:#0e192c;color:#f8f9fc;padding:1.75rem}header img{float:right;width:17%;margin-left:.5rem}
h1,h2,h3{font-family:"Space Grotesk",Arial,sans-serif;line-height:1.15}h1{font-size:2.6rem;margin:0 0 .4em}
i{font-family:Baskerville,"Times New Roman",serif;font-weight:400}header a,i{color:#9dc5ff}
h2{border-bottom:1px solid #cbd6e6;padding-bottom:.3em}h3{margin:1em 0 .25em}
strong,a{color:#194dc2}ul,p{margin:.4em 0}strong{font-size:.9em}
@media print{body{font-size:10pt;padding:0;background:white;print-color-adjust:exact}header img{width:15%}.pagebreak{break-before:page}}
</style></head><body>
'''+'\n'.join(html)+'\n</body></html>\n')


if __name__ == '__main__':
    load_fonts()
    for locale in LOCALES:
        build(locale)
