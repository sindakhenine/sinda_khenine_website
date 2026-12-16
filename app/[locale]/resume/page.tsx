import Image from "next/image";
import {setRequestLocale} from "next-intl/server";
import {getCopy} from "@/i18n/server";
import {createPageMetadata} from "@/lib/seo";
import {Link} from "@/i18n/navigation";
import {siteConfig} from "@/content/site/config";
import cv from "@/content/site/resume.json";
import {SocialLinks} from "@/components/SocialLinks";
import {ProfileDownloads} from "@/components/ProfileDownloads";

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  return createPageMetadata("/resume", {
    title: "Resume",
    description: "Sinda Khenine’s CV covers industrial AI, Python, SQL, technical leadership and product ownership, plus her work as a founder and MLCon speaker.",
  }, locale);
}

export default async function Resume({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);
  const copy = getCopy(locale);
  const current = locale === "de" || locale === "fr" ? locale : "en";

  return <div className="plain-surface resume-page">
    <header className="shell resume-hero page-hero-utility">
      <div>
        <p className="hx-greeting">{copy("Resume")}</p>
        <h1>Sinda <em className="hx-surname">Khenine.</em></h1>
        <p className="hx-role">{copy(cv.headline)}</p>
        <p className="cv-credential">{copy(cv.credential)}</p>
        <p className="cv-ventures"><Link href="/about#ventures">{copy(cv.founder)}</Link></p>
        <p className="cv-bio">{copy(cv.intro)}</p>
        <ProfileDownloads locale={locale} kind="resume"/>
        <SocialLinks/>
      </div>
      <Image src={cv.portrait} alt={copy("Portrait of Sinda Khenine.")} width={1086} height={1448}
        sizes="(max-width: 760px) 90vw, (max-width: 1100px) 39vw, 430px" priority/>
    </header>
    <section className="shell resume-grid">
      <aside className="expertise-panel">
        <h2>{copy(cv.stackTitle)}</h2>
        <dl>{cv.stack.map(group => <div key={group.area}>
          <dt>{copy(group.area)}</dt>
          <dd>{copy(group.tools)}</dd>
        </div>)}</dl>
        <h3>{copy(cv.ventureSkills)}</h3>
        <dl>{cv.independentSkills.map(group => <div key={group.area}>
          <dt>{copy(group.area)}</dt>
          <dd>{copy(group.tools)}</dd>
        </div>)}</dl>
      </aside>
      <div className="resume-chronology">
        <h2>{copy(cv.jobsTitle)}</h2>
        {cv.jobs.map(job => <article className="timeline-item" key={job.date}>
          <p className="eyebrow">{copy(job.date)}</p>
          <div>
            <h3>{job.title}</h3>
            {job.bullets.map(line => <p key={line}>{copy(line)}</p>)}
          </div>
        </article>)}
        <h2>{copy(cv.industrialTitle)}</h2>
        {cv.cases.map(item => <article className="cv-project" key={item.id}>
          <h3><Link href={`/projects#${item.id}`}>{copy(item.title)}</Link></h3>
          <p>{copy(item.brief)}</p>
        </article>)}
        <h2>{copy(cv.venturesTitle)}</h2>
        {cv.ventures.map(venture => <article className="timeline-item" key={venture.path}>
          <h3><Link href={venture.path}>{venture.title}</Link></h3>
          <div><strong>{copy(venture.role)}</strong>{venture.bullets.map(line => <p key={line}>{copy(line)}</p>)}</div>
        </article>)}
        <h2>{copy(cv.proofTitle)}</h2>
        {cv.proof.map(project => <article className="cv-project" key={project.path}>
          <h3><Link href={project.path}>{copy(project.title)}</Link></h3>
          <p className="cv-tools">{project.stack}</p>
          {project.bullets.map(line => <p key={line}>{copy(line)}</p>)}
        </article>)}
        <h2>{copy(cv.outreachTitle)}</h2>
        {cv.outreach.map(item => <article className="cv-project" key={item.path}>
          <h3><Link href={item.path}>{copy(item.title)}</Link></h3>
          {item.bullets.map(line => <p key={line}>{copy(line)}</p>)}
        </article>)}
        <div className="actions">
          <a className="button primary" href={siteConfig.speakerFiles[current]}>{copy("View speaker deck")} <span className="button-meta">PDF</span></a>
          <Link className="button" href="/speaking">{copy("Speaking")}</Link>
          <Link className="button" href="/contact">{copy("Contact")}</Link>
        </div>
        <h2>{copy(cv.educationTitle)}</h2>
        {cv.education.map(study => <article className="cv-project" key={study.place}>
          <h3>{copy(study.title)}</h3>
          <p>{copy(study.place)} {copy(study.focus)}</p>
        </article>)}
        {cv.languages && <div className="cv-project"><h3>{copy(cv.languagesTitle)}</h3><p>{copy(cv.languages)}</p></div>}
      </div>
    </section>
  </div>;
}
