import {IntroReel} from "@/components/IntroReel";
import film from "@/content/book/film.json";
import {Link} from "@/i18n/navigation";
import {getCopy} from "@/i18n/server";
import styles from "./book.module.css";

export function BookFilm({locale}: {locale: string}) {
  const language = locale === "de" || locale === "fr" ? locale : "en";
  const text = film[language];
  const copy = getCopy(locale);
  const media = `/media/book/book-reel-${language}`;

  return <section className={styles.film} id="book-teaser" aria-labelledby="book-teaser-title">
    <div className={`shell ${styles.cinema}`}>
      <header className={styles.filmIntro}>
        <p className="hx-greeting">{copy("Book teaser")}</p>
        <h2 id="book-teaser-title">{text.lead} <em>{text.emphasis}</em></h2>
        <p className={styles.moment}>{text.scene}</p>
        <Link href="#living-blueprint">{text.explore} <span aria-hidden="true">↓</span></Link>
      </header>
      <figure className={styles.screen}>
        <IntroReel src={`${media}.mp4?v=2`} poster={`${media}-poster.jpg?v=2`}
          label={copy("Teaser for The Subconscious Architect")}/>
        <figcaption className={styles.filmFooter}>
          <details>
            <summary>{text.transcript}</summary>
            <div className={styles.transcript}>
              <p>{text.opening} {text.home}</p>
              <p>{text.question}</p>
              <p>{text.first} {text.last}</p>
              <cite>{text.credit}</cite>
              <p>The Subconscious Architect, {text.release}</p>
            </div>
          </details>
          <time dateTime="PT26S">0:26</time>
        </figcaption>
      </figure>
    </div>
  </section>;
}
