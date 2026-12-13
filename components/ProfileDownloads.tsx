import {siteConfig} from "@/content/site/config";
import {getCopy} from "@/i18n/server";
import {TrackedLink} from "./TrackedLink";

const languages = {en: "English", de: "Deutsch", fr: "Français"} as const;
type Language = keyof typeof languages;

export function ProfileDownloads({locale, kind}: {locale: string; kind: "resume" | "speaker"}) {
  const copy = getCopy(locale);
  const current: Language = locale === "de" || locale === "fr" ? locale : "en";
  const others = (Object.keys(languages) as Language[]).filter(language => language !== current);
  const speaker = kind === "speaker";
  const files = speaker ? siteConfig.speakerFiles : siteConfig.resumeFiles;
  const eventName = speaker ? "speaker_deck_downloaded" : "cv_downloaded";
  return <div className="cv-card" data-glow>
    <div className="cv-card-main">
      <p className="eyebrow">{copy(speaker ? "For event organizers" : "Curriculum vitae")}</p>
      <TrackedLink className="button primary" href={files[current]} hrefLang={current} download eventName={eventName}>
        {copy(speaker ? "Download speaker deck" : "Download Resume")}{" "}
        <span className="button-meta">PDF · {languages[current]}</span> <span aria-hidden="true">↓</span>
      </TrackedLink>
    </div>
    <p className="cv-card-other">
      <span>{copy("Other languages")}</span>
      {others.map(language => <TrackedLink key={language} href={files[language]} download hrefLang={language} lang={language} eventName={eventName}>
        {languages[language]}
      </TrackedLink>)}
    </p>
  </div>;
}
