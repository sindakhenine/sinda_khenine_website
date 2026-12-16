import {IntroReel} from "@/components/IntroReel";
import film from "@/content/speaking/film.json";
import {Link} from "@/i18n/navigation";
import {getCopy} from "@/i18n/server";
import styles from "./ConferenceVideo.module.css";

export function ConferenceVideo({locale}: {locale: string}) {
  const language = locale === "de" || locale === "fr" ? locale : "en";
  const text = film[language];
  const copy = getCopy(locale);
  const title = copy("A look at my talks.");
  const at = title.lastIndexOf(" ");
  const media = "/media/sinda_conference_reel";
  return (
    <section className={styles.reel} id="conference-reel" aria-labelledby="reel-title">
      <div className={`shell ${styles.spread}`}>
        <header>
          <p className="hx-greeting">MLCon Berlin · 2026</p>
          <h2 id="reel-title">{title.slice(0,at)} <em>{title.slice(at+1)}</em></h2>
          <p className={styles.intro}>{text.context}</p>
          <Link href="/writing#return-window">{text.try} <span aria-hidden="true">↗</span></Link>
        </header>
        <figure>
          <IntroReel src={`${media}${language === "en" ? "" : "-"+language}.mp4?v=2`}
            poster={`${media}_poster.jpg?v=2`} label={copy("Sinda Khenine conference reel")}/>
          <figcaption>
            <details>
              <summary>{text.read}</summary>
              <div className={styles.transcript}>
                <p>{text.customer}</p>
                <p><q>{text.question} {text.days}</q></p>
                <p>{text.reply} {text.source} {text.expired} {text.limit}</p>
                <p>{text.lesson} {text.fix}</p>
                <p>{text.follow} {text.refund}</p>
              </div>
            </details>
            <time dateTime="PT28S">0:28</time>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
