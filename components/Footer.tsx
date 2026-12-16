import {useCopy} from "@/i18n/use-copy";
import {siteConfig,LAST_UPDATED} from "@/content/site/config";
import {fistbumpLinks} from "@/content/projects/fistbump";
export function Footer(){
  const copy = useCopy();
  return (
    <footer>
      <div className="shell footer-grid">
        <div>
          <p className="brand">{copy("Sinda Khenine")}</p>
          <p>{copy(siteConfig.identity)}</p>
          <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          <p className="last-updated">{copy("Last updated · ")}{copy(LAST_UPDATED)}</p>
        </div>
        <div>
          <a href={copy.href("/contact")}>{copy("Contact")}</a>
          <a href={copy.href("/resume")}>{copy("Resume")}</a>
          <a href={copy.href("/privacy")}>{copy("Privacy")}</a>
          <a href={copy.href("/imprint")}>{copy("Legal notice")}</a>
        </div>
        <div>
          <a href={fistbumpLinks.site}>Fistbump <span>· {copy("Live now")}</span></a>
          <a href={siteConfig.companyUrl}>SKatalyst AI <span>· {copy("Private beta")}</span></a>
          <a href={`mailto:${siteConfig.founderEmail}`}>{siteConfig.founderEmail}</a>
          <a href={siteConfig.social.github} rel="me">GitHub</a>
          <a href={siteConfig.social.linkedin} rel="me">LinkedIn</a>
          <a href={siteConfig.social.x} rel="me">X · {siteConfig.social.xHandle}</a>
        </div>
      </div>
    </footer>
  );
}
