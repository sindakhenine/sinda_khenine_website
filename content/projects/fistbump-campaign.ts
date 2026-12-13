export type FistbumpGuide = {id:string;name:string;label:string;title:string;description:string;action:string;href:string;width:number;height:number};
export type FistbumpCampaign = {choose:string;world:string;learning:string;learningTitle:string;learningIntro:string;steps:{title:string;detail:string;href:string}[];tour:string;tourNote:string;creator:string;guides:FistbumpGuide[]};
const en: FistbumpCampaign = {
  choose:"Pick your guide", world:"The Fistbump crew",
  learning:"Learn by doing", learningTitle:"From a model release to a hackathon",
  learningIntro:"Follow an announcement, try a community app, then find a hackathon to put an idea into practice.",
  steps:[
    {title:"Read a release note.",detail:"AI releases and research, with links to the original sources.",href:"https://app.fistbump.world/?open=news"},
    {title:"Test a community app.",detail:"Explore what other builders have made. Give them useful feedback.",href:"https://app.fistbump.world/?open=discover"},
    {title:"Join a hackathon.",detail:"Find a hackathon, choose a challenge and start building.",href:"https://app.fistbump.world/?open=hackathons"},
  ],
  tour:"A look inside AI news", tourNote:"Recorded product tour · Interface in English", creator:"Created by Sinda Khenine",
  guides:[
    {id:"drizzle",name:"Drizzle",label:"Build & learn",title:"Find a hackathon for your idea",description:"Find online and in-person hackathons. Choose a challenge that makes you want to build.",action:"Find a hackathon",href:"https://app.fistbump.world/?open=hackathons",width:280,height:461},
    {id:"echo",name:"Echo",label:"Try new apps",title:"Test an app from the community",description:"Discover community apps, try them out and tell their makers what you think.",action:"Explore community apps",href:"https://app.fistbump.world/?open=discover",width:329,height:535},
    {id:"astro",name:"Astro",label:"Follow AI",title:"Read the original announcement",description:"New models, research and releases from OpenAI, Anthropic, Google DeepMind and more. Go straight to the source.",action:"Explore AI news",href:"https://app.fistbump.world/?open=news",width:302,height:498},
    {id:"daisy",name:"Daisy",label:"Build together",title:"Find someone to build with",description:"See which of your X connections are on Fistbump and invite one to work on an idea together.",action:"Find builders",href:"https://app.fistbump.world/",width:374,height:502},
    {id:"sleuth",name:"Sleuth",label:"Find events",title:"Meetups and talks near you",description:"Discover AI meetups, demo nights and talks. Find an event and follow its registration link.",action:"Discover events",href:"https://app.fistbump.world/?open=events",width:325,height:537},
  ],
};
const de: FistbumpCampaign = {
  choose:"Wähle deinen Begleiter", world:"Das Fistbump-Team",
  learning:"Beim Ausprobieren lernen", learningTitle:"Von der Modellankündigung zum Hackathon",
  learningIntro:"Lies eine Ankündigung, teste eine Community-App und finde einen Hackathon, bei dem du eine Idee umsetzen kannst.",
  steps:[
    {title:"Eine Ankündigung lesen.",detail:"KI-Neuheiten und Forschung mit Links zu den Originalquellen.",href:en.steps[0].href},
    {title:"Eine Community-App testen.",detail:"Entdecke die Projekte anderer und gib hilfreiches Feedback.",href:en.steps[1].href},
    {title:"An einem Hackathon teilnehmen.",detail:"Finde einen Hackathon, wähle eine Herausforderung und leg los.",href:en.steps[2].href},
  ],
  tour:"Ein Blick in die KI-News",tourNote:"Aufgezeichnete Produkttour · Oberfläche auf Englisch",creator:"Entwickelt von Sinda Khenine",
  guides:[
    {...en.guides[0],label:"Bauen & lernen",title:"Ein Hackathon für deine Idee",description:"Finde Hackathons online und vor Ort. Wähle eine Herausforderung, für die du etwas entwickeln möchtest.",action:"Einen Hackathon finden"},
    {...en.guides[1],label:"Apps testen",title:"Teste eine App aus der Community",description:"Entdecke Community-Apps, teste sie und sag den Entwicklern, was du denkst.",action:"Community-Apps entdecken"},
    {...en.guides[2],label:"KI entdecken",title:"Lies die Originalmeldung",description:"Neue Modelle, Forschung und Updates von OpenAI, Anthropic, Google DeepMind und anderen. Direkt zur Quelle.",action:"KI-News entdecken"},
    {...en.guides[3],label:"Gemeinsam bauen",title:"Finde jemanden für dein Projekt",description:"Sieh, welche deiner X-Kontakte auf Fistbump sind, und lade jemanden ein, gemeinsam an einer Idee zu arbeiten.",action:"Mitstreiter finden"},
    {...en.guides[4],label:"Events finden",title:"Meetups und Vorträge in deiner Nähe",description:"Entdecke KI-Meetups, Demo-Abende und Vorträge. Sieh dir ein Event an und folge dem Link zur Anmeldung.",action:"Events entdecken"},
  ],
};
const fr: FistbumpCampaign = {
  choose:"Choisissez votre guide",world:"L’équipe Fistbump",
  learning:"Apprendre en pratiquant",learningTitle:"De l’annonce d’un modèle au hackathon",
  learningIntro:"Suivez une annonce, essayez une application de la communauté, puis trouvez un hackathon pour mettre une idée en pratique.",
  steps:[
    {title:"Lire une annonce.",detail:"Nouveautés IA et recherche, avec des liens vers les sources originales.",href:en.steps[0].href},
    {title:"Tester une application.",detail:"Découvrez ce que les autres créent et donnez-leur des retours utiles.",href:en.steps[1].href},
    {title:"Participer à un hackathon.",detail:"Trouvez un hackathon, choisissez un défi et commencez à créer.",href:en.steps[2].href},
  ],
  tour:"Un aperçu de l’actualité IA",tourNote:"Visite enregistrée du produit · Interface en anglais",creator:"Créé par Sinda Khenine",
  guides:[
    {...en.guides[0],label:"Créer & apprendre",title:"Un hackathon pour votre idée",description:"Trouvez des hackathons en ligne ou sur place. Choisissez un défi qui vous donne envie de créer.",action:"Trouver un hackathon"},
    {...en.guides[1],label:"Essayer des apps",title:"Testez une application de la communauté",description:"Découvrez les applications de la communauté, testez-les et partagez votre avis avec leurs créateurs.",action:"Découvrir les applications"},
    {...en.guides[2],label:"Suivre l’IA",title:"Lisez l’annonce originale",description:"Nouveaux modèles, recherche et annonces d’OpenAI, Anthropic, Google DeepMind et d’autres acteurs. Directement à la source.",action:"Explorer l’actualité IA"},
    {...en.guides[3],label:"Créer ensemble",title:"Trouvez un partenaire de projet",description:"Voyez lesquels de vos contacts X sont sur Fistbump et invitez-en un à travailler sur une idée avec vous.",action:"Trouver des créateurs"},
    {...en.guides[4],label:"Trouver un événement",title:"Rencontres et conférences près de chez vous",description:"Découvrez des rencontres IA, soirées démo et conférences, puis suivez leur lien d’inscription.",action:"Découvrir les événements"},
  ],
};
export const getFistbumpCampaign = (locale:string):FistbumpCampaign => locale === "de" ? de : locale === "fr" ? fr : en;
