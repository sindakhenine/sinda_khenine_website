import {Industry} from "@/components/Industry";
import cv from "@/content/site/resume.json";
import {setRequestLocale} from "next-intl/server";
import {getCopy} from "@/i18n/server";
import {createPageMetadata} from "@/lib/seo";
import Image from "next/image";import {Link} from "@/i18n/navigation";import {IntroReel} from "@/components/IntroReel";import {TrackedLink} from "@/components/TrackedLink";import {projects,projectHref} from "@/content/projects/projects";import {magicalBookCoverBlur} from "@/content/projects/magicalBookBlur";
import {FistbumpFeature} from "@/components/fistbump/FistbumpFeature";
import {BookFeature} from "@/components/book/BookFeature";
import {siteConfig} from "@/content/site/config";
import {events} from "@/content/speaking/events";
import {SocialLinks} from "@/components/SocialLinks";
export async function generateMetadata({params}: {params: Promise<{locale: string}>}) { const {locale} = await params; return createPageMetadata("/", {title: siteConfig.title, description: siteConfig.description}, locale); }
export default async function Home({params}: {params: Promise<{locale: string}>}){
  const {locale} = await params; setRequestLocale(locale); const copy = getCopy(locale);
const featured=projects.filter(p=>p.featured);const reel=locale==="de"||locale==="fr"?locale:"en";return <div className="home-page">
  <header className="hx">
    <div className="shell hx-grid">
      <div className="hx-copy">
        <p className="hx-greeting">{copy("Hello, I’m")}</p>
        <h1 className="hx-title"><span>Sinda</span> <span className="hx-surname">Khenine.</span></h1>
        <p className="hx-role">{copy(cv.headline)}</p>
        <div className="hx-topics">
          <Link href="/projects#industrial">{copy("Industrial AI")}</Link>
          <Link href="/research">{copy("Research")}</Link>
          <Link href="/speaking">{copy("Speaking")}</Link>
          <Link href="/about#ventures">{copy("Entrepreneurship")}</Link>
        </div>
      </div>
      <div className="hx-visual" data-tilt>
        <div className="hx-portrait">
          <Image src={siteConfig.portrait} alt={copy("Portrait of Sinda Khenine.")} width={1200} height={1599} sizes="(max-width: 760px) 86vw, (max-width: 1200px) 38vw, 460px" priority/>
          <Link className="hx-memory" href="/about">
            <Image src="/assets/about/sinda-childhood-computer.jpg" alt={copy("Sinda as a young girl, sitting at a desktop computer with her hands on the keyboard.")} width={1028} height={765} sizes="(max-width: 760px) 135px, 168px"/>
            <span>{copy("It started here.")} <span aria-hidden="true">↗</span></span>
          </Link>
        </div>
        <div className="hx-caption">
          <span>{copy("Based in Germany")}</span>
          <Link href="/speaking">{copy("MLCon Speaker")}</Link>
          <Link href="/about#codex">{copy("Codex Ambassador")}</Link>
        </div>
      </div>
      <div className="hx-details">
        <p className="hx-note">
          {copy("I lead a team of three building software for engineers who test home appliances. I set priorities with the lab team and write code that helps them find answers in years of test reports.")}{" "}
          {copy("I founded ")}<TrackedLink href={siteConfig.companyUrl} eventName="skatalyst_link_clicked">SKatalyst AI</TrackedLink>
          {copy(" and launched ")}<Link href="/projects/fistbump">Fistbump</Link>.
        </p>
        <div className="actions"><Link className="button primary" href="/projects">{copy("View projects")} <span aria-hidden="true">↗</span></Link><Link className="button" href="/resume">{copy("Resume")} <span aria-hidden="true">↗</span></Link><Link className="home-text-link" href="/about">{copy("About me")} <span aria-hidden="true">↗</span></Link></div>
        <SocialLinks className="social-links hx-social"/>
      </div>
    </div>
  </header>
  <nav className="shell home-chapters" aria-label={copy("Explore my work")}>
    <Link href="/projects"><span>{copy("Projects")}</span><small>{cv.cases.length + projects.length} {copy("case studies")}</small><span aria-hidden="true">↓</span></Link>
    <Link href="/speaking"><span>{copy("Speaking")}</span><small>{events.length} {copy("conference talks")}</small><span aria-hidden="true">↗</span></Link>
    <Link href="/writing"><span>{copy("Writing")}</span><small>VibeKode</small><span aria-hidden="true">↗</span></Link>
    <Link href="#the-book"><span>{copy("The book")}</span><small>2027</small><span aria-hidden="true">↓</span></Link>
    <Link href="/after-hours/the-dream" className="dream-link"><span lang="en">After Hours</span><small lang="en">The Dream</small><span aria-hidden="true">↗</span></Link>
  </nav>
  <Industry locale={locale} compact/>
  <FistbumpFeature locale={locale}/>
  <section id="my-story" className="featured-presentation home-film">
    <div className="shell">
      <div className="section-head" data-reveal>
        <h2>{copy("My story, in 25 seconds.")}</h2>
        <p>{copy("I launched Fistbump for people who follow AI news and want to build together. SKatalyst AI is still in private beta.")}</p>
      </div>
      <div className="home-film-frame" data-reveal>
        <IntroReel
          src={`/media/intro/sinda-intro-${reel}.mp4?v=2`}
          poster={`/media/intro/sinda-intro-${reel}-poster.jpg?v=2`}
          label={copy("An introduction to Sinda Khenine’s work")}
        />
      </div>
      <div className="home-film-caption">
        <span>{copy("25 seconds. No sound needed.")}</span>
        <Link href="/speaking">{copy("My conference talks")} <span aria-hidden="true">↗</span></Link>
      </div>
    </div>
  </section>
  <section className="home-projects" id="work"><div className="shell section-head" data-reveal><div><h2>{copy("Independent work")}</h2></div><Link href="/projects">{copy("All projects")} ↗</Link></div><div className="shell home-project-list">{featured.map((p,i)=>{const cover=p.slug==="one-person-ai-company"?{src:"/media/one-person-ai-company/control-live.jpg",alt:"One-Person AI Company control room: run clock, budget, live topology graph, agent cards and event stream.",width:3200,height:2000}:p.slug==="grok-arena"?{src:"/media/grok-arena/hero.jpg",alt:"Grok Arena control room with four agent robots in a 3D arena, HUDs and system-agent status.",width:3436,height:1858}:p.slug==="reha"?{src:"/media/reha/weekly-plan.jpg",alt:"Reha prototype: a three-week patient plan with meals, therapies and lectures per day.",width:2480,height:1560}:p.slug==="the-magical-book"?{src:"/media/magical-book/cover.jpg",alt:"The Magical Book: a guide holding a glowing open book in front of ten ancient civilizations.",width:1200,height:480}:{src:"/media/skatalyst/hero.jpg",alt:"SKatalyst AI recommending an architecture from a detected data inventory, with confidence and a transformation preview.",width:1980,height:1320};return <article className={`home-project home-project-${p.slug}`} key={p.slug} data-reveal data-glow><Link className="home-project-media" href={projectHref(p)} aria-label={copy(`Open ${p.title}`)}><Image src={cover.src} alt={copy(cover.alt)} width={cover.width} height={cover.height} sizes="(max-width: 820px) 100vw, 560px" loading="lazy" placeholder={p.slug==="the-magical-book"?"blur":"empty"} blurDataURL={p.slug==="the-magical-book"?magicalBookCoverBlur:undefined}/></Link><div className="home-project-copy"><p className="project-index-number" aria-hidden="true">{copy(String(i+1).padStart(2,"0"))}</p><div><h3>{copy(p.title)}</h3><p className="eyebrow">{copy(p.discipline)}</p><p className="home-project-tagline">{copy(p.tagline)}</p><p>{copy(p.summary)}</p><Link href={projectHref(p)}>{copy(p.slug==="the-magical-book"?"Explore the experiment →":p.slug==="reha"?"Read the case study →":p.slug==="grok-arena"?"Enter the case study →":p.slug==="one-person-ai-company"?"Enter the experiment →":"Explore SKatalyst AI →")}</Link></div></div></article>})}</div></section>
  <BookFeature locale={locale}/>
  <section className="home-contact"><div className="shell home-contact-grid" data-reveal><div><p className="eyebrow">{copy("Get in touch")}</p><h2>{copy("What are you working on?")}</h2></div><div><p>{copy("If you’re building something with data or AI, or looking for a speaker, I’d like to hear about it.")}</p><Link className="button primary" href="/contact">{copy("Let’s talk")} <span aria-hidden="true">↗</span></Link><div className="home-socials"><a href={siteConfig.social.github} rel="me">GitHub ↗</a><a href={siteConfig.social.linkedin} rel="me">LinkedIn ↗</a><a href={siteConfig.social.x} rel="me">X ↗</a></div></div></div></section>
</div>}
