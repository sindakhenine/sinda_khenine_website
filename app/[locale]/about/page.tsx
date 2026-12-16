import cv from "@/content/site/resume.json";
import {setRequestLocale} from "next-intl/server";
import {getCopy} from "@/i18n/server";
import {createPageMetadata, profileSchema, serializeJsonLd} from "@/lib/seo";
import Image from "next/image";
import {Link} from "@/i18n/navigation";
import {siteConfig} from "@/content/site/config";

export async function generateMetadata({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  return createPageMetadata("/about", {
    title: "About Sinda Khenine | Industrial AI and data engineering",
    description: "From her first computer to leading an engineering team in Germany, Sinda Khenine builds industrial AI tools and founded SKatalyst AI and Fistbump.",
  }, locale);
}

const chapters = [
  ...cv.jobs.map(job => ({years:job.date, role:job.title, note:job.bullets.at(-1)!})),
  {years:"2018 to 2020", role:cv.education[0].title, note:"École Polytechnique Internationale, following computer-science engineering studies at ESPRIT."},
];

const roles = [
  {
    id: "engineering",
    title: "AI & Data Engineer",
    note: "I build databases, forecasting models and tools that let engineers search past appliance tests. One project brought years of technical reports back into use after the original software was retired.",
    links: [["Industrial case studies", "/projects#industrial"]],
  },
  {
    id: "leadership",
    title: "Technical leadership",
    note: "I lead a team of three. As Product Owner and Project Lead, I set priorities with the engineers who run appliance tests. I’m responsible for delivery, from the first architecture decisions to the code that connects our data sources.",
    links: [["Resume", "/resume"]],
  },
  {
    id: "ventures",
    title: "Founder & Entrepreneur",
    note: "I launched Fistbump to help people follow AI news and find others to build with. In the SKatalyst AI private beta, teams can turn their data into apps.",
    links: [["Fistbump", "/projects/fistbump"], ["SKatalyst AI", "/projects/skatalyst-ai"]],
  },
  {
    id: "research",
    title: "AI Research & Innovation",
    note: "I study how agents write software on their own and which errors deterministic tests can catch.",
    links: [["Research", "/research"]],
  },
  {
    id: "talks",
    title: "International Conference Speaker",
    note: "At MLCon in Berlin and Munich, I’ve spoken about AI copilots, context engineering and when to let an agent act.",
    links: [["Explore my talks", "/speaking"]],
  },
  {
    id: "training",
    title: "Technical Trainer",
    note: "I teach developers how to build and test AI agents through practical training and step-by-step tutorials.",
    links: [["Contact", "/contact"]],
  },
  {
    id: "writing",
    title: "Writer & Author",
    note: "I wrote about context engineering for VibeKode. My first book, The Subconscious Architect, is due in 2027.",
    links: [["VibeKode", "/writing"], ["The book", "/book"]],
  },
  {
    id: "codex",
    title: "OpenAI Codex Ambassador",
    note: "I share how I use Codex to write, review and test software, and compare notes with other developers.",
    links: [],
  },
] as const;

export default async function About({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params; setRequestLocale(locale); const copy = getCopy(locale);

  return <div className="plain-surface ab-page">
    <section className="ab-story" aria-labelledby="about-title">
      <div className="shell">
        <header className="ab-story-heading">
          <p className="ab-eyebrow">{copy("About me")}</p>
          <p className="ab-role">{copy(cv.headline)}</p>
          <h1 id="about-title">{copy("It started with ")}<em>{copy("curiosity.")}</em></h1>
        </header>

        <div className="ab-story-grid">
          <figure className="ab-memory">
            <div className="ab-memory-print">
              <Image
                src="/assets/about/sinda-childhood-computer.jpg"
                alt={copy("Sinda as a young girl, sitting at a desktop computer with her hands on the keyboard.")}
                width={1028}
                height={765}
                sizes="(max-width: 800px) calc(100vw - 64px), (max-width: 1240px) 50vw, 590px"
                priority
              />
            </div>
            <figcaption><span className="ab-photo-line" aria-hidden="true" />{copy("My journey started here.")}</figcaption>
          </figure>

          <div className="ab-story-copy">
            <p className="ab-story-lead">{copy("Long before AI agents, cloud platforms, or writing code for a living, there was a little girl sitting in front of a computer, fascinated by what it could do.")}</p>
            <p>{copy("That curiosity never really went away.")}</p>
            <p>{copy("In 2017 I started working as a data scientist. I wrote Python and SQL to bring records together and build forecasts. Later, in appliance engineering, I saw how much time a good question could spend waiting for the right test report.")}</p>
            <p>{copy("That’s what led me to build ")}<a href={copy.href(siteConfig.companyUrl)}>{copy("SKatalyst AI")}</a>.</p>
            <p className="ab-story-reflection">{copy("The technology has changed.")}<br />{copy("The curiosity hasn’t.")}</p>
            <div className="ab-signature">
              <Image
                src={siteConfig.portrait}
                alt={copy("Sinda Khenine today.")}
                width={1200}
                height={1599}
                sizes="(max-width: 480px) 80px, 104px"
              />
              <div><strong>{copy("Sinda Khenine")}</strong><span>{copy("Founder, SKatalyst AI")}</span></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="ab-section ab-profile" aria-labelledby="about-profile-title">
      <div className="shell">
        <h2 id="about-profile-title">{copy("What I do")}</h2>
        <dl className="ab-roles">
          {roles.map(role => <div key={role.id} id={role.id}>
            <dt>{copy(role.title)}</dt>
            <dd>
              <p>{copy(role.note)}</p>
              {role.links.length > 0 && <div className="ab-role-links">
                {role.links.map(([label, href]) => <Link key={href} href={href}>
                  {copy(label)} <span aria-hidden="true">↗</span>
                </Link>)}
              </div>}
            </dd>
          </div>)}
        </dl>
      </div>
    </section>

    <section className="ab-section ab-work" aria-labelledby="about-work-title">
      <div className="shell ab-work-grid">
        <div className="ab-now">
          <p className="ab-eyebrow">{copy("What I’m working on")}</p>
          <h2 id="about-work-title">{copy("How I work with AI agents")}</h2>
          <p>{copy("An agent can quote a policy word for word and still give the wrong answer. What if it found last year’s version?")}</p>
          <p>{copy(cv.technicalProfile)}</p>
          <div className="actions"><Link className="button primary" href="/projects">{copy("Explore my projects ")}<span aria-hidden="true">↗</span></Link></div>
        </div>
        <div className="ab-background">
          <h3>{copy("The engineering behind it")}</h3>
          <ol className="ab-chapters">{chapters.map(chapter => <li key={chapter.role}>
            <span className="ab-years">{copy(chapter.years)}</span>
            <div><h4>{chapter.role === cv.education[0].title ? copy(chapter.role) : chapter.role}</h4><p>{copy(chapter.note)}</p></div>
          </li>)}</ol>
          <Link className="ab-text-link" href="/resume">{copy("View my full resume ")}<span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>

    <div className="shell ab-contact">
      <p>{copy("Want to talk about something you’re building?")}</p>
      <Link className="ab-text-link" href="/contact">{copy("Let’s talk ")}<span aria-hidden="true">↗</span></Link>
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: serializeJsonLd({...profileSchema, "@id": `https://sindakhenine.com${copy.href("/about")}#profile`, url: `https://sindakhenine.com${copy.href("/about")}`, name: copy(profileSchema.name), inLanguage: locale})}}/>
  </div>;
}
