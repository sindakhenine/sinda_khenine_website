import type {Locale} from "@/i18n/routing";

export const dreamPath = "/after-hours/the-dream";

export type DreamCopy = typeof en;
const en = {
  description: "The Dream is a one-minute work of interactive art by Sinda Khenine. Wander through five impossible spaces with a soundtrack that moves as you turn.",
  art: "Interactive art", duration: "60 seconds", lang: "Language", home: "Back to Sinda Khenine",
  line: "A gallery folds into the sky. A door opens into itself. A minute later, you’re back where you began.",
  enter: "Enter the dream", scenes: "Start from a scene", headphones: "Best with headphones",
  names: ["Gravity Fold", "Impossible Portal", "Infinite Staircase", "Liquid Infinity", "The Return"],
  scene: "Scene", seconds: "seconds", exit: "Return to the cover", loading: "Opening the gallery",
  soundOn: "Sound on", soundOff: "Sound off", mute: "Mute sound", unmute: "Turn on sound",
  soundError: "Sound couldn’t start. Tap to retry.", audioHint: "Spatial sound on. Try headphones.",
  canvas: "Drag to look around. In Explore, scroll or use the arrow keys to travel.",
  full: "Enter fullscreen", windowed: "Exit fullscreen", fullError: "Fullscreen is unavailable",
  shift: "Shift reality", back: "Back", pause: "Pause", play: "Play", position: "Position",
  mode: "Mode", guided: "Guided", free: "Explore",
  drag: "Drag to look. Scroll to travel.", touch: "Drag to look. Slide the timeline to travel.",
  interrupted: "The graphics connection was interrupted. Reopen the gallery to continue.",
  problem: "This artwork needs WebGL 2. Try a browser with hardware acceleration enabled.",
  retry: "Back to the cover",
};
const de: DreamCopy = {
  description: "The Dream ist ein interaktives Kunstwerk von Sinda Khenine. Fünf unmögliche Räume in einer Minute, begleitet von Klang, der jeder Blickbewegung folgt.",
  art: "Interaktive Kunst", duration: "60 Sekunden", lang: "Sprache", home: "Zurück zu Sinda Khenine",
  line: "Eine Galerie faltet sich in den Himmel. Eine Tür öffnet sich in sich selbst. Eine Minute später bist du wieder am Anfang.",
  enter: "Traum betreten", scenes: "Szene wählen", headphones: "Am besten mit Kopfhörern",
  names: ["Schwerkraft", "Unmögliches Portal", "Endlose Treppe", "Flüssige Unendlichkeit", "Die Rückkehr"],
  scene: "Szene", seconds: "Sekunden", exit: "Zurück zum Titel", loading: "Die Galerie öffnet sich",
  soundOn: "Ton an", soundOff: "Ton aus", mute: "Ton ausschalten", unmute: "Ton einschalten",
  soundError: "Der Ton konnte nicht starten. Tippe erneut.", audioHint: "Raumklang an. Probiere Kopfhörer aus.",
  canvas: "Ziehe, um dich umzusehen. Im freien Modus kannst du scrollen oder die Pfeiltasten verwenden.",
  full: "Vollbild", windowed: "Vollbild verlassen", fullError: "Vollbild ist nicht verfügbar",
  shift: "Realität wechseln", back: "Zurück", pause: "Pause", play: "Abspielen", position: "Position",
  mode: "Modus", guided: "Geführt", free: "Erkunden",
  drag: "Ziehe für den Blickwinkel. Scrolle für die Bewegung.", touch: "Ziehe für den Blickwinkel. Nutze die Zeitleiste für die Bewegung.",
  interrupted: "Die Grafikverbindung wurde unterbrochen. Öffne die Galerie erneut.",
  problem: "Dieses Werk braucht WebGL 2. Versuche es mit aktivierter Hardwarebeschleunigung.",
  retry: "Zurück zum Titel",
};
const fr: DreamCopy = {
  description: "The Dream, une œuvre interactive de Sinda Khenine. Traversez cinq espaces impossibles en une minute, au rythme d’un son qui suit votre regard.",
  art: "Art interactif", duration: "60 secondes", lang: "Langue", home: "Retour chez Sinda Khenine",
  line: "Une galerie se replie dans le ciel. Une porte s’ouvre sur elle-même. Une minute plus tard, vous voilà de retour au départ.",
  enter: "Entrer dans le rêve", scenes: "Choisir une scène", headphones: "À écouter au casque",
  names: ["Gravité pliée", "Portail impossible", "Escalier infini", "Infini liquide", "Le retour"],
  scene: "Scène", seconds: "secondes", exit: "Retour au titre", loading: "Ouverture de la galerie",
  soundOn: "Son activé", soundOff: "Son coupé", mute: "Couper le son", unmute: "Activer le son",
  soundError: "Son indisponible. Touchez pour réessayer.", audioHint: "Son spatial activé. Essayez avec un casque.",
  canvas: "Faites glisser pour regarder autour de vous. En mode libre, utilisez la molette ou les flèches pour avancer.",
  full: "Plein écran", windowed: "Quitter le plein écran", fullError: "Plein écran indisponible",
  shift: "Changer de réalité", back: "Retour", pause: "Pause", play: "Lecture", position: "Position",
  mode: "Mode", guided: "Guidé", free: "Explorer",
  drag: "Glissez pour regarder. Faites défiler pour avancer.", touch: "Glissez pour regarder. Utilisez la barre pour avancer.",
  interrupted: "Connexion graphique interrompue. Ouvrez à nouveau la galerie.",
  problem: "Cette œuvre nécessite WebGL 2. Essayez un navigateur avec l’accélération matérielle activée.",
  retry: "Retour au titre",
};
export const dreamCopy: Record<Locale, DreamCopy> = {en, de, fr};
