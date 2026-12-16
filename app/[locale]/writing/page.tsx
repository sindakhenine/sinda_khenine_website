import {setRequestLocale} from "next-intl/server";
import {getCopy} from "@/i18n/server";
import {createPageMetadata, entityIds, serializeJsonLd} from "@/lib/seo";
import Image from "next/image";
import {Link} from "@/i18n/navigation";
import {TrackedLink} from "@/components/TrackedLink";
import {BookFeature} from "@/components/book/BookFeature";
import {ReturnWindow} from "@/components/ReturnWindow";
import film from "@/content/speaking/film.json";
import journal from "@/content/writing/journal.json";
import {berlinPhotos, conferenceProfile, events} from "@/content/speaking/events";
import {publishedArticle} from "@/content/writing/articles";
import styles from "./writing.module.css";

export async function generateMetadata({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  return createPageMetadata("/writing", {title:"Writing", description:"Read Sinda Khenine’s published VibeKode article on context engineering, explore her MLcon talks and discover The Subconscious Architect.", image:berlinPhotos[0].src}, locale);
}
export default async function Writing({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const copy = getCopy(locale);
  const date = new Intl.DateTimeFormat(locale, {day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
  const articleSchema = {"@context":"https://schema.org","@type":"Article",url:publishedArticle.url,headline:publishedArticle.title,description:publishedArticle.summary,datePublished:publishedArticle.date,inLanguage:"en",author:{"@type":"Person","@id":entityIds.person,name:"Sinda Khenine",url:"https://sindakhenine.com/"},publisher:{"@type":"Organization",name:publishedArticle.publisher,url:"https://vibekode.it/"}};
  const lang = locale === "fr" || locale === "de" ? locale : "en";
  const issue = journal[lang];
  const reel = film[lang];
  const photo = berlinPhotos[0];
  const title = copy("Writing and talks");
  const split = title.lastIndexOf(" ");
  const notes = [
    {source: "OpenClaw", href: "/projects/one-person-ai-company#article", ...issue.reports},
    {source: "SKatalyst AI", href: "/projects/skatalyst-ai#sk-trust-title", ...issue.validation},
  ];

  return <div className="plain-surface">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(articleSchema)}}/>
    <header className={`shell ${styles.hero}`}>
      <div>
        <h1>{title.slice(0,split)} <em>{title.slice(split+1)}</em></h1>
        <p>{issue.intro}</p>
        <a className={styles.link} href="#return-window">{issue.challenge} <span aria-hidden="true">↓</span></a>
      </div>
      <Link href="/speaking#conference-reel" className={styles.photo}>
        <Image src={photo.src} alt={copy(photo.alt)} width={photo.width} height={photo.height}
          sizes="(max-width: 800px) 100vw, (max-width: 1200px) 55vw, 650px" priority/>
        <span className={styles.filmLink}>
          <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="23" stroke="currentColor" fill="#0e192c77"/>
            <path d="M20 15.5 33 24 20 32.5Z" fill="currentColor"/>
          </svg>
          <span><small>MLCon Berlin · 2026</small>{reel.watch}</span>
          <time dateTime="PT28S">0:28</time>
        </span>
      </Link>
    </header>

    <section className={styles.published} id="published" aria-labelledby="publication-title">
      <div className={`shell ${styles.feature}`}>
        <article>
          <p className="hx-greeting">{publishedArticle.publisher} · <time dateTime={publishedArticle.date}>{date.format(new Date(`${publishedArticle.date}T12:00:00Z`))}</time></p>
          <h2 id="publication-title"><a href={publishedArticle.url} target="_blank" rel="noopener noreferrer">{copy(publishedArticle.title)}</a></h2>
          <p className={styles.standfirst}>{issue.standfirst}</p>
          <a className={styles.link} href={publishedArticle.url} target="_blank" rel="noopener noreferrer">{copy("Read my article on VibeKode")} <span aria-hidden="true">↗</span></a>
        </article>
        <ReturnWindow labels={issue.demo}/>
      </div>
    </section>

    <section className={styles.notes} id="notes" aria-labelledby="notes-title">
      <div className="shell">
        <h2 id="notes-title">{issue.notes}</h2>
        <div className={styles.columns}>
          {notes.map(note => <article key={note.href} data-reveal>
            <p className="eyebrow">{note.source}</p>
            <h3>{note.title}</h3>
            {note.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            <Link href={note.href} className={styles.link}>{note.link} <span aria-hidden="true">→</span></Link>
          </article>)}
        </div>
      </div>
    </section>

    <section className={styles.program} id="talks" aria-labelledby="talks-title">
      <div className={`shell ${styles.archive}`}>
        <header>
          <p className="hx-greeting">MLCon · 2025 / 2026</p>
          <h2 id="talks-title">{issue.archive}</h2>
          <Link className={styles.link} href="/speaking">{issue.speaker} <span aria-hidden="true">→</span></Link>
          <TrackedLink className={styles.link} href={conferenceProfile} target="_blank" rel="noopener noreferrer" eventName="conference_profile_clicked">{copy("Official profile →")}</TrackedLink>
        </header>
        <ul aria-label={issue.program}>
          {events.map(item=><li key={item.id}>
            <a href={item.link} target="_blank" rel="noopener noreferrer">
              <small>{copy(item.location)} {item.year}</small>
              <span>{copy(item.title)}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </li>)}
        </ul>
      </div>
    </section>
    <BookFeature locale={locale}/>
  </div>;
}
