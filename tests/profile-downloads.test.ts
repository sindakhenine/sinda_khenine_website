import {readFileSync} from "node:fs";
import {describe, expect, it} from "vitest";
import {siteConfig} from "../content/site/config";
import resume from "../content/site/resume.json";
import {getCopy} from "../i18n/server";
import {locales, localizedPath} from "../i18n/routing";

describe("public CV and speaker downloads", () => {
  it.each(locales)("serves real static PDFs for %s", locale => {
    const paths = [siteConfig.resumeFiles[locale], siteConfig.speakerFiles[locale]];
    for (const path of paths) {
      expect(localizedPath(path, locale)).toBe(path);
      const data = readFileSync(`public${path}`);
      expect(data.toString("ascii", 0, 5)).toBe("%PDF-");
      expect(data.subarray(-20).toString("ascii")).toContain("%%EOF");
    }
  });

  it.each(["de", "fr"])("translates technical descriptions and speaker actions into %s", locale => {
    const t = getCopy(locale);
    const entries = [...resume.jobs, ...resume.ventures, ...resume.proof, ...resume.outreach];
    for (const line of [resume.intro, resume.headline, resume.founder, resume.credential,
      "Download speaker deck", "Invite me to speak", ...entries.flatMap(entry => entry.bullets)]) {
      expect(t(line)).not.toBe(line);
    }
  });
});
