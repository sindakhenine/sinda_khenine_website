import {siteConfig} from "@/content/site/config";
import {setRequestLocale} from "next-intl/server";
import {getCopy} from "@/i18n/server";
import {createPageMetadata} from "@/lib/seo";
import {Link} from "@/i18n/navigation";import {TrackedLink} from "@/components/TrackedLink";
export async function generateMetadata({params}: {params: Promise<{locale: string}>}) { const {locale} = await params; return createPageMetadata("/company", {title: "Why I Founded SKatalyst AI", description: "Why Sinda Khenine founded SKatalyst AI: customer-owned data, documentation, analytics, AI assistants and applications without avoidable vendor lock-in."}, locale); }
export default async function Company({params}: {params: Promise<{locale: string}>}){
  const {locale} = await params; setRequestLocale(locale); const copy = getCopy(locale);
return <div className="shell page-wrap"><p className="eyebrow">{copy("Private beta")}</p><h1>{copy("SKatalyst AI")}</h1><p className="lede">{copy("I built SKatalyst AI so teams can turn their files and databases into dashboards and applications they can run themselves.")}</p><div className="prose-grid"><h2>{copy("Why I founded it")}</h2><div><p>{copy("In business intelligence, I kept running into the same question. When two reports disagree, which figures can you trust? With SKatalyst AI, you can trace the numbers back to their sources and check them before you export an app.")}</p><div className="actions"><TrackedLink className="button primary" href="https://skatalystai.com" eventName="skatalyst_link_clicked">{copy("Visit SKatalyst AI")}</TrackedLink><Link className="button" href="/projects/skatalyst-ai">{copy("Read the case study")}</Link><a href={`mailto:${siteConfig.founderEmail}`}>{siteConfig.founderEmail}</a></div></div></div></div>}
