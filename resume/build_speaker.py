"""Print the public speaker portfolios. Optionally emit an English layout for the editable master."""
from argparse import ArgumentParser
import json
from brand import (PUBLIC, SITE, MAIL, PHOTO, NAVY, INK, SOFT, BLUE, SKY, MID, FAINT,
                   LOCALES, Page, width, lines, load_fonts)

PROFILE = 'https://mlconference.ai/speaker/sinda-khenine/'
ARTICLE = 'https://vibekode.it/blog/context-engineering-enterprise-ai-agents/'
CASE = '/projects/one-person-ai-company'
APP = '/projects/fistbump'
ROOM = '/media/speaking/berlin-2026-presenting.jpeg'
AUDIENCE = '/media/speaking/berlin-2026-audience.jpeg'
FONTS = {'display':'Space Grotesk','body':'Inter','medium':'Inter',
         'mono':'JetBrains Mono','serif':'Times New Roman'}


def build(lang):
    def tr(en,de,fr):
        return (en,de,fr)[LOCALES.index(lang)]
    title = tr('Speaker profile','Vortragsprofil','Dossier de conférence')
    deck = Page(PUBLIC / f'Sinda_Khenine_Speaker_{lang.upper()}.pdf',title,(960,540),lang)
    pages = []
    def slide(dark,cue,*sources):
        nonlocal ink, accent, body
        if pages:
            deck.pdf.showPage()
        ink, accent, body, bg = (SOFT,SKY,FAINT,NAVY) if dark else (INK,BLUE,MID,SOFT)
        deck.fill(bg)
        pages.append(dict(bg=bg,items=[],no=len(pages)+1,sources=list(sources),cues=[cue]))
    def image(path,alt,x,y,w,h):
        deck.photo(path,.75*x,.75*y,.75*w,.75*h)
        pages[-1]['items'].append(dict(image=str(PUBLIC/path.lstrip('/')),alt=alt,box=[x,y,w,h]))
    def text(label,x,y,w,pt=19,face='body',color=None,name='Body',url=None,step=None):
        fg = color or body
        advance = step or round(pt*1.79,1)
        if name in ('Title','Subtitle','Panel heading'):
            assert not label.endswith('.'),label
        rows = lines(label,w*.75,face,pt)
        for i,line in enumerate(rows):
            assert width(line,face,pt) <= w*.75+.01, line
            deck.label(line,.75*x,.75*y,face,pt,fg,url)
            y += advance
        pages[-1]['items'].append(dict(name=name,value='\n'.join(rows),box=[x,y-len(rows)*advance,w,advance*len(rows)],
            pt=pt,family=FONTS[face],bold=face in ('medium','display'),italic=face=='serif',color=fg,url=url))
        return y
    def title_line(label):
        pt = 39
        while width(label,'display',pt) > 855:
            pt -= .5
        assert pt>=30,label
        return text(label,66,59,1148,pt,'display',ink,'Title')
    def key(label,x,y,w):
        return text(label.upper(),x,y,w,13.5,'mono',accent,'Section')
    def action(label,x,y,w,url):
        return text(label,x,y,w,17,'medium',accent,'Link',url)
    ink = accent = body = None

    slide(True,'Ask which decisions the audience wants to delegate to AI.',
          'Sinda Khenine, profile and portrait. '+SITE)
    image(PHOTO,'Sinda Khenine',740,0,540,720)
    key(title,70,83,625)
    text('Sinda',65,150,630,86,'display',ink,'Title',step=127)
    text('Khenine.',65,279,630,98,'serif',accent,'Surname',step=163)
    end = text(tr('Senior AI Engineer.\nTechnical Leader. Founder.',
                  'Senior KI-Ingenieurin.\nTechnische Leiterin. Gründerin.',
                  'Ingénieure senior en IA.\nResponsable technique. Fondatrice.'),
               70,437,650,24,'display',ink,'Identity',step=40)
    assert end < 540
    text(tr('Conference talks and technical workshops','Konferenzvorträge und technische Workshops','Conférences et ateliers techniques'),70,549,650,19,name='Subtitle')
    text(deck.local('/speaking').removeprefix('https://'),70,639,646,16,'body',accent,'Website',deck.local('/speaking'))

    slide(False,'Use the two paragraphs as a short introduction for the event program.',
          'Biography and work. '+SITE+'/about','ML Conference sessions. '+PROFILE,
          'Berlin photograph. '+SITE+'/speaking#berlin-2026')
    title_line(tr('Meet Sinda Khenine','Über Sinda Khenine','Sinda Khenine en bref'))
    image(ROOM,'MLCon Berlin, 2026',66,165,580,435)
    text(tr('MLCon Berlin, 19 November 2026','MLCon Berlin, 19. November 2026','MLCon Berlin, 19 novembre 2026'),66,617,587,14,'body',body,'Caption')
    x,w=699,518
    y=text(tr('Sinda Khenine leads a team of three building software for appliance engineers in Germany. As Product Owner and Project Lead, she develops AI agents that extract information from test reports.',
              'Sinda Khenine leitet ein dreiköpfiges Team für Software in der Hausgeräteentwicklung. Als Product Owner und Projektleiterin entwickelt sie KI-Agenten, die Daten aus Prüfberichten extrahieren.',
              'En Allemagne, Sinda Khenine dirige une équipe de trois personnes dans l’électroménager. Product Owner et cheffe de projet, elle développe des agents IA qui extraient des données de rapports d’essai.'),x,166,w,18.5,'body',ink)
    y=text(tr('She founded SKatalyst AI and Fistbump. An OpenAI Codex Ambassador and technical trainer, she has led six MLCon sessions in Berlin and Munich on AI copilots, context and agent permissions.',
              'Sie gründete SKatalyst AI und Fistbump. Als OpenAI Codex Ambassador und Trainerin sprach sie in sechs MLCon-Sessions in Berlin und München über KI-Copiloten, Kontext und Berechtigungen.',
              'Fondatrice de SKatalyst AI et de Fistbump, formatrice et OpenAI Codex Ambassador, elle a animé six sessions à la MLCon de Berlin et de Munich sur les copilotes IA, le contexte et les autorisations.'),x,y+20,w,18.5)
    assert y<606, (lang,2,y)
    action(tr('MLCon speaker profile','Profil bei der MLCon','Profil sur le site de MLCon'),x,615,w,PROFILE)

    slide(True,'Let the room vote before revealing which document the agent retrieved.',
          'Berlin talk and the photographed exercise. '+SITE+'/speaking#berlin-2026',
          'VibeKode, Context Engineering Is the New Prompt Engineering. '+ARTICLE)
    title_line(tr('Which policy did the agent read?','Welche Regel hat der Agent gelesen?','Quelle règle l’agent a-t-il lue ?'))
    key(tr('Talk for data and AI teams','Vortrag für Daten- und KI-Teams','Conférence pour les équipes data et IA'),67,157,1100)
    y=text(tr('30 days\nor 60?','30 oder\n60 Tage?','30 jours\nou 60 ?'),62,252,486,68,'serif',accent,'Question',step=104)
    x,w=580,625
    y=text(tr('A customer wants to return a dishwasher after 45 days. The agent says yes. It quoted an old policy that allowed 60 days. Today’s limit is 30.',
              'Ein Kunde will nach 45 Tagen einen Geschirrspüler zurückgeben. Der Agent sagt zu. Er zitiert eine alte Regel, die 60 Tage zuließ. Heute gilt eine Frist von 30 Tagen.',
              'Un client veut rendre son lave-vaisselle après 45 jours. L’agent accepte. Il cite une ancienne règle qui accordait 60 jours. La limite est passée à 30 jours.'),x,245,w,20,'body',ink)
    y=text(tr('I give the room a minute to find the mistake. We then trace the answer to its source and design a check that rejects expired policies.',
              'Das Publikum hat eine Minute Zeit, den Fehler zu finden. Dann verfolgen wir die Antwort bis zur Quelle und entwerfen eine Prüfung, die veraltete Regeln aussortiert.',
              'Je donne une minute au public pour trouver l’erreur. Nous remontons ensuite à la source et concevons un contrôle qui écarte les versions périmées.'),x,y+25,w,19)
    assert y<608,(lang,3,y)
    action(tr('Read the VibeKode article','Zum Artikel bei VibeKode','Lire l’article sur VibeKode'),x,625,w,ARTICLE)

    slide(False,'Discuss where the team would put an alert for missing input.',
          'One-Person AI Company, run log and corrections. '+SITE+CASE)
    title_line(tr('When should an agent ask for help?','Wann sollte ein Agent um Hilfe bitten?','Quand un agent doit-il demander de l’aide ?'))
    key(tr('Case study for engineering leads','Fallstudie für technische Führungskräfte','Étude de cas pour les responsables techniques'),67,157,1138)
    y=text(tr('I gave two agents a research question, a budget and 24 hours. Their log recorded 465 events. I had to step in three times.',
              'Ich gab zwei Agenten eine Forschungsfrage, ein Budget und 24 Stunden Zeit. Das Protokoll erfasste 465 Ereignisse. Dreimal musste ich eingreifen.',
              'J’ai confié une question de recherche à deux agents avec un budget et 24 heures. Le journal a enregistré 465 événements. J’ai dû intervenir trois fois.'),
           65,230,1140,32,'serif',BLUE,'Case study',step=52)
    y=text(tr('In one incident, the system kept making paid calls with no new information. We replay the decisions and work out when to pause the agent, when to retry and when a person needs to intervene.',
              'In einem Fall liefen kostenpflichtige Aufrufe ohne neue Informationen weiter. Wir gehen die Entscheidungen durch und legen fest, wann der Agent warten, es erneut versuchen oder einen Menschen hinzuziehen sollte.',
              'Le système continuait à lancer des appels payants sans information nouvelle. Nous retraçons les décisions pour déterminer quand suspendre l’agent, réessayer ou demander une intervention humaine.'),67,y+33,1088,20,'body',ink)
    assert y<609,(lang,4,y)
    action(tr('Explore the experiment and event log','Zum Experiment und Ereignisprotokoll','Consulter l’expérience et le journal'),67,624,1120,deck.local(CASE))

    slide(False,'This is a proposed exercise based on Fistbump’s invitation rule. Ask participants which transition should open chat.',
          'Fistbump invitation flow. '+SITE+APP,'Codex and training. '+SITE+'/about#codex')
    title_line(tr('Code review with Codex','Code-Review mit Codex','Revue de code avec Codex'))
    key(tr('Hands-on workshop for developers','Praxisworkshop für Entwicklerteams','Atelier pratique pour les développeurs'),67,157,1100)
    x,w=67,554
    y=text(tr('Can these two people chat yet?','Dürfen die beiden schon chatten?','Peuvent-ils déjà discuter ?'),x,232,w,32,'serif',BLUE,'Question',step=53)
    y=text(tr('In Fistbump, a chat opens only after someone accepts an invitation. We use that rule to review a change generated by Codex.',
              'In Fistbump öffnet sich ein Chat erst nach Annahme einer Einladung. An dieser Regel prüfen wir eine Codeänderung von Codex.',
              'Dans Fistbump, la discussion ne s’ouvre qu’après acceptation de l’invitation. Cette règle nous sert à vérifier une modification proposée par Codex.'),x,y+24,w,19,'body',ink)
    assert y<613,(lang,5,y)
    key(tr('Test cases','Testfälle','Cas de test'),678,234,530)
    cases = tr([('Pending invitation','Block'),('Declined invitation','Block'),('Accepted invitation','Allow')],
               [('Einladung offen','Sperren'),('Abgelehnt','Sperren'),('Angenommen','Öffnen')],
               [('En attente','Bloquer'),('Invitation refusée','Bloquer'),('Invitation acceptée','Ouvrir')])
    for i,(a,b) in enumerate(cases):
        text(a,678,290+48*i,337,17,'medium',ink,'State')
        text(b,1035,290+48*i,176,17,'mono',BLUE,'Expected result')
    y=text(tr('Participants leave with a regression test they can reuse when a change affects permissions.',
              'Die Teilnehmenden nehmen einen Regressionstest für künftige Änderungen an Berechtigungen mit.',
              'Chaque participant repart avec un test de régression réutilisable lors de modifications des autorisations.'),678,466,530,18.5)
    assert y<635,(lang,5,y)
    action(tr('See how Fistbump works','So funktioniert Fistbump','Découvrir Fistbump'),x,624,w,deck.local(APP))

    slide(True,'Ask for the event date, audience, session length and desired format before agreeing on the topic.',
          'Speaking inquiries. '+SITE+'/speaking','Photo from the audience in Berlin. '+SITE+'/speaking#berlin-2026')
    title_line(tr('Invite Sinda to speak','Sinda als Referentin anfragen','Inviter Sinda à intervenir'))
    image(AUDIENCE,'Berlin, 2026',630,173,588,441)
    x,w=67,514
    y=text(tr('What would you like your audience to learn?','Was soll Ihr Publikum mitnehmen?','Que souhaitez-vous transmettre au public ?'),x,176,w,31,'serif',SKY,'Question',step=49)
    y=text(tr('Send me the event date and location, who will be in the room and how much time we have. We can choose a talk or a workshop together.',
              'Schreiben Sie mir, wann und wo die Veranstaltung stattfindet, wer teilnimmt und wie viel Zeit wir haben. Gemeinsam wählen wir einen Vortrag oder Workshop aus.',
              'Indiquez-moi la date, le lieu, le public et la durée de la séance. Nous choisirons ensemble une conférence ou un atelier.'),x,y+25,w,18.5,'body',ink)
    assert y<514,(lang,6,y)
    text(MAIL,x,530,w,22,'display',SKY,'Email','mailto:'+MAIL)
    action(deck.local('/speaking').removeprefix('https://'),x,592,w,deck.local('/speaking'))
    deck.pdf.save()
    return pages


if __name__ == '__main__':
    args = ArgumentParser()
    args.add_argument('--layout',help='Optional English slide layout for the editable deck.')
    layout = args.parse_args().layout
    load_fonts()
    for locale in LOCALES:
        pages = build(locale)
        if layout and locale=='en':
            from pathlib import Path
            Path(layout).write_text(json.dumps(pages,ensure_ascii=False))
        print(locale,len(pages),'slides')
