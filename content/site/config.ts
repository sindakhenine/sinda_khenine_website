import contact from "./contact.json";
import social from "./social.json";

export const LAST_UPDATED = "December 2026";

export const siteConfig = {
  name: "Sinda Khenine",
  title: "Sinda Khenine | Senior AI Engineer & Technical Leader",
  portrait: "/assets/about/sinda-khenine-portrait.jpg",
  headline: "Senior Big Data & Business Intelligence Engineer",
  identity: "Senior AI engineer, technical lead and founder.",
  lastUpdated: LAST_UPDATED,
  // Keep personal-site identity and canonicals stable in every environment.
  url: "https://sindakhenine.com",
  description: "Sinda Khenine leads a team of three building industrial AI and data tools for appliance engineers. She founded SKatalyst AI and Fistbump and speaks at MLCon.",
  email: contact.website,
  founderEmail: contact.companies,
  companyUrl: "https://skatalystai.com",
  arcadeUrl: "https://games.sindakhenine.com/",
  navigation: [["Home","/"],["About","/about"],["Projects","/projects"],["Speaking","/speaking"],["Writing","/writing"],["Book","/book"],["After Hours","/after-hours/the-dream"],["Resume","/resume"],["Contact","/contact"]] as const,
  social: { linkedin: social.linkedin, github: social.github, x: `https://x.com/${social.xHandle}`, xHandle: `@${social.xHandle}` },
  resumeFiles: { en: "/Sinda_Khenine_Resume.pdf", de: "/Sinda_Khenine_Lebenslauf.pdf", fr: "/Sinda_Khenine_CV.pdf" },
  speakerFiles: { en: "/Sinda_Khenine_Speaker_EN.pdf", de: "/Sinda_Khenine_Speaker_DE.pdf", fr: "/Sinda_Khenine_Speaker_FR.pdf" },
  newsletterProvider: "disabled-pending-double-opt-in",
  purchaseLinks: { status: "coming-soon", ebook: null, paperback: null, hardcover: null, audiobook: null },
  publicationStages: ["Manuscript complete","Production design complete","Human proofreading in progress","Platform previews pending","Physical proofs pending","Publication upcoming","Audiobook recording upcoming"],
  mediaKit: "/book/press",
  features: { research: true, analytics: false }
} as const;
