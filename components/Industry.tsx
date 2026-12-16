import cv from "@/content/site/resume.json";
import {getCopy} from "@/i18n/server";
import {Link} from "@/i18n/navigation";
import styles from "./Industry.module.css";

function Workflow({locale}: {locale: string}) {
  const copy = getCopy(locale);
  const steps = [
    ["Test reports", "M12 37V5h23l9 9v32H12v-9M35 5v10h9M19 22h18m-18 7h18m-18 7h10M6 11v41h32"],
    ["Structured records", "M6 9h44v38H6zM6 20h44M6 29h44M6 38h44M20 20v27M35 20v27"],
    ["Relevant passages", "M6 12h40M6 21h23M6 30h14M6 39h13M46 41l7 8M48 33a11 11 0 1 1-22 0 11 11 0 0 1 22 0ZM32 33h10"],
  ];
  return <figure className={styles.flow}>
    <figcaption>{copy("Illustrative workflow")}</figcaption>
    <ol>{steps.map(([name, path])=><li key={name}>
      <svg viewBox="0 0 56 56" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>
      {copy(name)}
    </li>)}</ol>
  </figure>;
}

export function Industry({locale, compact = false}: {locale:string; compact?:boolean}) {
  const copy = getCopy(locale);
  return <section className={styles.industry} id="industrial" aria-labelledby="industrial-title">
    <div className={`shell ${styles.overview}`}>
      <header>
        <h2 id="industrial-title">{copy(cv.industrialTitle)}</h2>
        <p>{copy(compact ? cv.rolloutHome : cv.rolloutStory)}</p>
        <Link className={styles.link} href={compact?"/projects#industrial":"/resume"}>
          {compact?copy("See the four case studies"):copy("View professional experience")} <span aria-hidden="true">→</span>
        </Link>
      </header>
      <ol className={styles.index}>{cv.cases.map((item, index) => {
        const label = <>
          <span aria-hidden="true">0{index + 1}</span>
          {copy(item.title)}
          <span aria-hidden="true">{compact ? "↗" : "↓"}</span>
        </>;
        return <li key={item.id}>
          {compact
            ? <Link href={`/projects#${item.id}`}>{label}</Link>
            : <a href={`#${item.id}`}>{label}</a>}
        </li>;
      })}</ol>
    </div>
    {!compact && <div className="shell">
      {cv.cases.map((item,index)=><article key={item.id} id={item.id} className={styles.study}>
        <header>
          <span aria-hidden="true">0{index+1}</span>
          <h3>{copy(item.title)}</h3>
          {index===0 && <Workflow locale={locale}/>}
        </header>
        <dl>{([["The problem",item.challenge],["My approach",item.approach],["In practice",item.outcome]]).map(([name,value])=>
          <div key={name}><dt>{copy(name)}</dt><dd>{copy(value)}</dd></div>)}</dl>
      </article>)}
    </div>}
  </section>;
}
