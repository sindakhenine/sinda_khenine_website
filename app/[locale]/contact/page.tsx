import {siteConfig} from "@/content/site/config";
import {setRequestLocale} from "next-intl/server";
import {getCopy} from "@/i18n/server";
import {createPageMetadata} from "@/lib/seo";
import {ContactForm} from "@/components/ContactForm";

export async function generateMetadata({params}: {params: Promise<{locale: string}>}) { const {locale} = await params; return createPageMetadata("/contact", {title: "Contact", description: "Contact Sinda Khenine for speaking, writing, research, and collaboration inquiries."}, locale); }

export default async function Contact({params}: {params: Promise<{locale: string}>}){
  const {locale} = await params; setRequestLocale(locale); const copy = getCopy(locale);
  return <div className="plain-surface contact-page">
    <div className="shell page-wrap narrow page-hero-utility">
      <h1>{copy("Contact me")}</h1>
      <p className="lede">{copy("Tell me about your project or event. For speaking invitations, please include the date and audience.")}</p>
      <ContactForm/>
      <p className="contact-fallback">{copy("Or email ")}<a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.</p>
      <aside className="company-contact">
        <h2>{copy("For company inquiries")}</h2>
        <p>Fistbump · SKatalyst AI</p>
        <a href={`mailto:${siteConfig.founderEmail}`}>{siteConfig.founderEmail}</a>
      </aside>
    </div>
  </div>;
}
