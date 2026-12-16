import React from "react";
import {readFileSync} from "node:fs";
import {cleanup, render} from "@testing-library/react";
import {afterEach, describe, expect, it, vi} from "vitest";
import {Industry} from "../components/Industry";
import cv from "../content/site/resume.json";
import {siteConfig} from "../content/site/config";
import {getCopy} from "../i18n/server";
import {locales} from "../i18n/routing";
import {identityGraph} from "../lib/seo";
import {submitContact} from "../lib/email/contact";

vi.mock("@/i18n/navigation", () => ({
  Link: ({children, ...props}: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props}>{children}</a>
}));
afterEach(cleanup);

describe("industrial engineering portfolio", () => {
  it.each(locales)("preserves the rollout sequence and estimated time savings in %s", locale => {
    const t = getCopy(locale);
    const terms = {
      en: [/Germany.*Italy.*(?:US|United States).*China/, /about 120/i, /estimated 1\.2 full-time/],
      de: [/Deutschland.*Italien.*USA.*China/, /rund 120/i, /geschätzt 1,2 Vollzeit/],
      fr: [/Allemagne.*Italie.*États-Unis.*Chine/, /environ 120/i, /estimé à 1,2 équivalent/],
    }[locale];
    const view = render(<Industry locale={locale} compact/>);
    expect(view.container.textContent).toMatch(terms[1]);
    view.rerender(<Industry locale={locale}/>);
    for (const pattern of terms) {
      expect(t(cv.jobs[0].bullets[0])).toMatch(pattern);
      expect(view.container.textContent).toMatch(pattern);
    }
  });

  it.each(locales)("links the homepage to four anonymised %s case studies", locale => {
    const view=render(<Industry locale={locale} compact/>);
    const links=view.getAllByRole("link").map(a=>a.getAttribute("href"));
    view.rerender(<Industry locale={locale}/>);
    expect(view.getAllByRole("article")).toHaveLength(4);
    for(const item of cv.cases) {
      expect(links).toContain("/projects#"+item.id);
      const article=document.getElementById(item.id)!;
      for(const field of [item.title,item.challenge,item.approach,item.outcome]) {
        const label=getCopy(locale)(field);
        if(locale!=="en")expect(label).not.toEqual(field);
        expect(article.textContent).toContain(label);
      }
    }
    expect(view.container.textContent+JSON.stringify(identityGraph)).not.toMatch(/Electrolux|DomElec|@gmail|—/i);
  });

  it.each(locales)("keeps %s speaker, website, company and CV contacts separate",locale=>{
    const pdf=(file:string)=>readFileSync("public"+file,"latin1");
    const resume=pdf(siteConfig.resumeFiles[locale]),speaker=pdf(siteConfig.speakerFiles[locale]);
    expect(resume).toContain("mailto:sinda.khenine555@gmail.com");
    expect(resume).not.toContain("mailto:"+siteConfig.email);
    expect(speaker).toContain("mailto:contact@sindakhenine.com");
    expect(speaker).not.toContain("@gmail.com");
    for(const doc of [resume,speaker])expect(doc).not.toContain("mailto:"+siteConfig.founderEmail);
    expect(getCopy(locale)(cv.languages)).toMatch(/C2.+C2.+C2.+B2 · .+ A1$/);
    expect(resume).not.toContain("/projects#");
  });
  it("keeps the downloadable CV summary separate from the public profile",()=>{
    for (const locale of locales) {
      const t = getCopy(locale);
      expect(t(cv.cvIntro)).toContain("Electrolux Group");
      expect(t(cv.intro)).not.toMatch(/Electrolux|DomElec/);
    }
    const html = readFileSync("resume/Sinda_Khenine_Resume.html", "utf8");
    expect(html).not.toContain("/projects#");
    expect(html).toContain(cv.cvIntro);
    for (const {title} of cv.cases) expect(html).toContain(`<h3>${title}</h3>`);
  });
});

describe("contact routing",()=>{
  const data={name:"Test sender",subject:"Technical workshop",email:"sender@example.com",message:"Can you share your workshop topics?",sourcePage:"/contact"};
  it.each(["contact@sindakhenine.com","founder@skatalystai.com"])("routes general mail to the website inbox with %s configured",async configured=>{
    const send=vi.fn().mockResolvedValue({id:"test"});
    const result=await submitContact(data,{send},{RESEND_FROM_EMAIL:"hello@mail.sindakhenine.com",CONTACT_TO_EMAIL:configured});
    expect(result.ok).toBe(true);
    expect(send.mock.calls[0][0]).toMatchObject({to:["contact@sindakhenine.com"],replyTo:data.email});
    expect(send.mock.calls[1][0]).toMatchObject({to:[data.email],replyTo:"contact@sindakhenine.com"});
    expect(JSON.stringify(send.mock.calls)).not.toMatch(/founder@|@gmail/);
  });
  it("rejects unknown notification destinations",async()=>{
    const send=vi.fn();
    const res=await submitContact(data,{send},{RESEND_FROM_EMAIL:"hello@mail.sindakhenine.com",CONTACT_TO_EMAIL:"other@example.com"});
    expect(res.status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });
});
