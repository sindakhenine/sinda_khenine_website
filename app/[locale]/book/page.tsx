import {setRequestLocale} from "next-intl/server";
import {getCopy} from "@/i18n/server";
import {canonicalUrl, createPageMetadata, entityIds, serializeJsonLd} from "@/lib/seo";
import Image from "next/image";
import {Link} from "@/i18n/navigation";
import {Layers} from "@/components/Layers";
import {IntroReel} from "@/components/IntroReel";
import {BookFeature} from "@/components/book/BookFeature";

export async function generateMetadata({params}: {params: Promise<{locale: string}>}) { const {locale} = await params; return createPageMetadata("/book", {title: "The Subconscious Architect", description: "The book by Sinda Khenine: a Living Blueprint for understanding the hidden structures that shape how we think, decide, build relationships, and live.", image: "/assets/book_cover.jpg"}, locale); }


export default async function Book({params}: {params: Promise<{locale: string}>}){
  const {locale} = await params; setRequestLocale(locale); const copy = getCopy(locale); const reel = locale === "de" || locale === "fr" ? locale : "en";
const schema={"@context":"https://schema.org","@type":"Book",name:"The Subconscious Architect","@id":canonicalUrl("/book#book"),url:canonicalUrl("/book"),author:{"@id":entityIds.person,"@type":"Person",name:"Sinda Khenine"},abstract:"A Living Blueprint for understanding the hidden structures that shape how we think, decide, build relationships, and live."};return <>
  <BookFeature locale={locale} standalone/>

  <section className="ink-section book-video-section book-teaser-prominent"><div className="wide-shell"><div className="section-head"><div><h2>{copy("Book teaser")}</h2></div></div><IntroReel src={`/media/book/book-reel-${reel}.mp4`} poster={`/media/book/book-reel-${reel}-poster.jpg`} label={copy("Teaser for The Subconscious Architect")}/></div></section>

  <section className="book-question-section"><div className="shell book-question-layout"><div className="book-cover-echo" aria-hidden="true"><Image src="/assets/book_cover-720.jpg" alt={copy("")} width={720} height={1152}/><span>{copy("What lies beneath the life we know?")}</span></div><div><p className="eyebrow">{copy("The question that inspired the book")}</p><h2>{copy("Why do capable people keep repeating patterns they consciously want to change?")}</h2><p>{copy("Think of a time you said yes before you had a chance to ask yourself what you wanted. Where did you learn to answer so quickly?")}</p></div></div></section>

  <section className="living-blueprint-section"><div className="shell blueprint-section"><div className="blueprint-heading"><p className="eyebrow">{copy("The central idea")}</p><h2>{copy("The Living Blueprint")}</h2><p>{copy("Choose a part of the house to see which habit, belief or reaction it represents.")}</p><div className="blueprint-rule" aria-hidden="true"><span/><span/><span/></div></div><Layers/></div></section>

  <section id="a-glimpse-inside" className="author-note-section glimpse-section"><div className="shell"><div className="section-head"><div><h2>{copy("A few lines from the Introduction.")}</h2></div><Link href="/book/sample">{copy("Read selected excerpts")}</Link></div><div className="editorial-excerpts"><article><blockquote>{copy("“You are good at your life.”")}<cite>{copy("Introduction")}</cite></blockquote></article><article><blockquote>{copy("“You never chose this house. But you are the only one who can hold the pencil now.”")}<cite>{copy("Introduction")}</cite></blockquote></article></div></div></section>

  <section className="shell">
    <h2>{copy("Reader discussion guide")}</h2>
    <p>{copy("Which family rule do you still follow without thinking about it?")}</p>
    <div className="actions">
      <Link className="button primary" href="/book/discussion-guide">{copy("Read all 18 questions")}</Link>
      <Link className="button" href="/book/faq">{copy("Book FAQ")}</Link>
      <Link className="button" href="/book/press">{copy("Press and media")}</Link>
    </div>
  </section>

  <section id="about-the-author" className="ink-section about-book-author"><div className="shell author-portrait-layout"><Image src="/assets/about/sinda-portrait-personal.jpg" alt={copy("Portrait of Sinda Khenine.")} width={400} height={400} sizes="(max-width: 800px) 88vw, 420px"/><div><p className="eyebrow">{copy("About the author")}</p><h2>{copy("Why I wrote this book.")}</h2><p>{copy("I wanted to understand how a rule we learned at home can still shape the way we work, love or argue years later. I used a house to tell that story, starting with the ground it stands on.")}</p><Link className="button" href="/about">{copy("About Sinda")}</Link></div></div></section>

  <section><div className="shell publication-panel book-publication-close"><div><p className="eyebrow">{copy("Publication status")}</p><h2>{copy("Coming 2027")}</h2></div><div className="publication-cover-mark"><Image src="/assets/book_cover-720.jpg" alt={copy("Cover of The Subconscious Architect by Sinda Khenine.")} width={720} height={1152}/><a className="button primary" href={copy.href("mailto:founder@skatalystai.com?subject=Publication%20inquiry%20-%20The%20Subconscious%20Architect")}>{copy("Ask about publication")}</a></div></div></section>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(schema)}}/>
  </>}
