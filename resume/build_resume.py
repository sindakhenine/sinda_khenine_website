"""Generate all three CVs and an accessible standalone English HTML companion."""
import json
from html import escape
from reportlab.lib.pagesizes import A4
from brand import (ROOT, PUBLIC, SITE, NAVY, INK, SOFT, BLUE, SKY, MID, FAINT,
                   LOCALES, Page, width, load_fonts)

FILES = {'en':'Sinda_Khenine_Resume.pdf','de':'Sinda_Khenine_Lebenslauf.pdf','fr':'Sinda_Khenine_CV.pdf'}
SOCIAL = json.loads((ROOT / 'content/site/social.json').read_text())
LINKS = [('LinkedIn', SOCIAL['linkedin']), ('GitHub', SOCIAL['github']),
         ('X · @' + SOCIAL['xHandle'], 'https://x.com/' + SOCIAL['xHandle'])]
DATA = json.loads((ROOT / 'content/site/resume.json').read_text())
PHOTO = DATA['portrait']
# Keep the CV contact out of web content and speaker materials.
MAIL = 'sinda.khenine555@gmail.com'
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

    cv.pdf.setSubject(t(DATA['credential']))
    cv.pdf.setKeywords(', '.join([job['title'] for job in DATA['jobs']] + ['Python', 'SQL', 'RAG', 'Product Owner', 'Project Lead']))
    def section(name):
        nonlocal y
        html.append(f'<h2>{escape(t(name))}</h2>')
        y += 9 if page == 1 else 8
        end = cv.label(t(name), X, y,'display',15.8,INK)
        assert end < W-X-10, name
        cv.fill('#cbd6e6',end+12,y+10,W-X-end-12,.7)
        y += 25 if page == 1 else 23

    def entry(title, url=None, note=None):
        nonlocal y
        html.append('<h3>'+(link(title,url) if url else escape(title))+'</h3>')
        end = cv.label(title,X,y,'display',12 if page == 1 else 11.5,BLUE if url else INK,url)
        assert end <= W-X, title
        if note:
            start = W-X-width(note,'medium',9.4)
            assert start > end + 10, note
            cv.label(note,start,y+2,'medium',9.4,MID)
            html.append('<strong>'+escape(note)+'</strong>')
        y += 16 if page == 1 else 15

    def paragraph(value, *, bullet=False, gap=4):
        nonlocal y
        text = t(value)
        tag = 'li' if bullet else 'p'
        html.append(f'<{tag}>{escape(text)}</{tag}>')
        if bullet:
            cv.label('•',X,y,'medium',10,BLUE)
        pad = 13 if bullet else 0
        y = cv.paragraph(text,X+pad,y,TEXT-pad,size=10.4 if page==1 else 10.1,
                         leading=14.1 if page==1 else 13.9,color=INK)+gap

    def skill_rows(groups):
        nonlocal y
        space = max(width(t(item['area']),'medium',10.1) for item in groups)+16
        for item in groups:
            name,tools = t(item['area']),t(item['tools'])
            cv.label(name,X,y,'medium',10.1,BLUE)
            y = cv.paragraph(tools,X+space,y,TEXT-space,10.1,13.25,color=INK)+3.6
            html.append(f'<p><b>{escape(name)}</b> &nbsp; {escape(tools)}</p>')

    def foot():
        print(lang,page,'content bottom',round(y,1),'of',round(H-49,1))
        if y > H-47:
            raise ValueError(f'CV page {page} ({lang}) overflows by {y-H+47:.1f} pt')
        cv.fill('#cbd6e6',X,H-42,TEXT,.7)
        cv.label('Sinda Khenine',X,H-31,'medium',9,INK)
        cv.label('sindakhenine.com',X+93,H-31,'body',9,BLUE,SITE)
        name = row(['December 2026','Dezember 2026','Décembre 2026'])+f'    {page} / 2'
        cv.label(name,W-X-width(name,'mono',8.5),H-30,'mono',8.5,MID)
        cv.pdf.showPage()

    page = 1
    cv.fill(NAVY,0,0,W,146)
    cv.photo(PHOTO,W-X-84,16,84,112)
    cv.label('Sinda',X,12,'display',36,SOFT)
    cv.label('Khenine',X+width('Sinda','display',36)+9,9,'serif',40,SKY)
    for name, top, face, size, colour in [('headline',56,'display',16,SOFT), ('credential',81,'medium',10.7,SKY)]:
        value = t(DATA[name])
        pt = min(size, size*(TEXT-96)/width(value,face,size))
        assert pt > 9.4
        cv.label(value,X,top,face,pt,colour)
    contacts = [(MAIL,'mailto:'+MAIL), ('sindakhenine.com',SITE)]
    start = cv.label(t('Germany'),X,104,'body',9.6,SOFT)+14
    for x, top, links in [(start, 104, contacts), (X, 121, LINKS)]:
        for name, url in links:
            x = cv.label(name,x,top,'medium',9.6,SKY,url)+13
        assert x < W-X-84, 'Contact row overlaps portrait'
    html.extend(['<header><img src="../public'+PHOTO+'" alt="Sinda Khenine">',
                 '<h1>Sinda <i>Khenine</i></h1>', '<b>'+escape(t(DATA['headline']))+'</b>',
                 '<p>'+escape(t(DATA['credential']))+'</p>',t('Germany')+' &nbsp; '+
                 ' &nbsp; '.join(link(a,b) for a,b in contacts)+'<br>'+
                 ' &nbsp; '.join(link(a,b) for a,b in LINKS)+'</header>'])
    # The downloadable summary names the employer. The public page stays anonymous.
    intro = t(DATA['cvIntro'])
    y = cv.paragraph(intro,X,164,TEXT,10.8,15.2,color=INK)+3
    html.append('<p>'+escape(intro)+'</p>')
    section(DATA['stackTitle'])
    skill_rows(DATA['stack'])
    section(DATA['jobsTitle'])
    for index, job in enumerate(DATA['jobs']):
        if index:
            y += 2
        entry(job['title'])
        meta = f"{t(job['place'])}   /   {t(job['date'])}"
        cv.label(meta,X,y,'medium',10,BLUE)
        html.append('<strong>'+escape(meta)+'</strong><ul>')
        y += 17
        for bullet in job['bullets']:
            paragraph(bullet,bullet=True,gap=4)
        html.append('</ul>')
    foot()

    html.append('<div class="pagebreak"></div>')
    page = 2
    cv.fill(NAVY,0,0,W,53)
    cv.label('Sinda',X,15,'display',18,SOFT)
    cv.label('Khenine',X+width('Sinda','display',18)+5,13,'serif',21,SKY)
    cv.label(MAIL,W-X-width(MAIL,'medium',10),21,'medium',10,SKY,'mailto:'+MAIL)
    y = 60
    section(DATA['industrialTitle'])
    for case in DATA['cases']:
        entry(t(case['title']))
        paragraph(case['brief'],gap=6)
    section(DATA['highlightsTitle'])
    for venture in reversed(DATA['ventures']):
        entry(venture['title'],venture['url'],t(venture['role']))
        paragraph(venture['bullets'][0],gap=6)
    entry('One-Person AI Company',cv.local('/projects/one-person-ai-company'))
    paragraph(DATA['shortResearch'])
    y += 6
    skill_rows(DATA['independentSkills'])
    section(DATA['publications'])
    paragraph(DATA['speakerBrief'])
    paragraph(DATA['articleBrief'])
    section(DATA['educationTitle'])
    entry(t(DATA['education'][0]['title']))
    paragraph(DATA['education'][0]['place'])
    paragraph(DATA['educationShort'])
    if DATA['languages']:
        section(DATA['languagesTitle'])
        paragraph(DATA['languages'])
    foot()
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
