import { portfolioData as d } from "@/data/portfolio";
import { projects, type Project } from "@/data/projects";

/* ------------------------------------------------------------------ */
/* Site facts: one source for metadata, JSON-LD, sitemap and llms.txt  */
/* ------------------------------------------------------------------ */

export const SITE = {
  url: "https://neel-develops.runs-on.dev",
  name: "Neel Sonawane",
  title: "Neel Sonawane | AI Developer & Full-Stack Builder in Pune",
  description:
    "Neel Sonawane is an AI developer and full-stack builder in Pune, India, working with the AI & Digital Transformation team at VSQC Pvt. Ltd. He builds AI agents, LLM apps, dashboards and automation, with 23 shipped projects and hackathon builds. Open to freelance projects.",
  metaDescription:
    "Neel Sonawane, AI developer and full-stack builder in Pune. AI agents, LLM apps, dashboards and automation: 23 projects, case studies and launch films.",
  shortDescription: "AI developer and full-stack builder in Pune, India. AI agents, LLM apps, dashboards and automation.",
  locale: "en_IN",
  email: d.contact.email,
  sameAs: [d.contact.github, d.contact.linkedin, "https://x.com/neel-develops"],
  ogImage: "/og-image.png"
} as const;

export const abs = (path: string) => new URL(path, SITE.url).toString();

export const KNOWS_ABOUT = [
  "Artificial Intelligence", "Agentic AI", "Large Language Models", "Machine Learning", "Computer Vision",
  "Full-stack web development", "Next.js", "React", "TypeScript", "Python", "FastAPI", "Node.js",
  "PostgreSQL", "Automation", "n8n", "UI/UX design"
];

/* ------------------------------------------------------------------ */
/* FAQ (shown on /about and marked up as FAQPage for answer engines)  */
/* ------------------------------------------------------------------ */

export const faqItems = () => [
  { q: "Who is Neel Sonawane?", a: d.about[0] },
  {
    q: "Where does Neel work right now?",
    a: "With the AI & Digital Transformation team at VSQC Pvt. Ltd. in Pune, since August 2026. Before that he was an AI intern there, and he takes on freelance AI and full-stack projects alongside."
  },
  {
    q: "Can you add an AI feature to a product I already have?",
    a: "Yes. Most work starts this way: a chatbot over your docs, a voice agent, smart search, document extraction or an internal copilot, added to your existing app and data rather than rebuilt from scratch."
  },
  {
    q: "What does a project with you look like?",
    a: "A short call to understand the problem, a clickable prototype within days, then production code with auth, data and deployment. After launch I stay around for fixes and small features."
  },
  {
    q: "Which stack do you reach for first?",
    a: "Next.js and TypeScript for the product, FastAPI or Node for the backend, Postgres or Firebase for data, and Groq, Gemini or Claude for the AI layer. The project decides in the end."
  },
  {
    q: "Which project should I look at first?",
    a: `LeadPilot (voice agent that calls merchants), MediTwin (hospital resource planning) and Ledger (personal finance). There are ${projects.length} in total, each with its own case study under Work.`
  },
  {
    q: "How do I start a freelance project with you?",
    a: `Write a one-line brief on the contact page, or email ${d.contact.email}. You will get a reply with questions and a rough plan.`
  }
];

/* ------------------------------------------------------------------ */
/* JSON-LD builders                                                    */
/* ------------------------------------------------------------------ */

const PERSON_ID = `${SITE.url}/#person`;
const SITE_ID = `${SITE.url}/#website`;

export const personLd = () => ({
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Neel Sonawane",
  url: SITE.url,
  image: abs("/brand/ns-logo.webp"),
  email: `mailto:${SITE.email}`,
  jobTitle: "AI Developer",
  description: SITE.shortDescription,
  worksFor: { "@type": "Organization", name: "VSQC Pvt. Ltd." },
  affiliation: { "@type": "CollegeOrUniversity", name: "Dr. Vishwanath Karad MIT World Peace University", address: "Pune, India" },
  address: { "@type": "PostalAddress", addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
  knowsAbout: KNOWS_ABOUT,
  sameAs: SITE.sameAs
});

export const websiteLd = () => ({
  "@type": "WebSite",
  "@id": SITE_ID,
  url: `${SITE.url}/`,
  name: "Neel Sonawane",
  alternateName: ["Neel Sonawane Portfolio", "neel-develops", "NS"],
  description: SITE.description,
  inLanguage: "en-IN",
  publisher: { "@id": PERSON_ID }
});

export const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) }))
});

export const faqLd = () => ({
  "@type": "FAQPage",
  mainEntity: faqItems().map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))
});

export const projectLd = (p: Project) => {
  const url = abs(`/work/${p.slug}`);
  const live = p.href && !p.href.includes("github.com") ? p.href : undefined;
  const repo = p.repo ?? (p.href.includes("github.com") ? p.href : undefined);
  const node: Record<string, unknown> = {
    "@type": "CreativeWork",
    "@id": `${url}#project`,
    name: p.name,
    headline: p.title,
    description: p.description,
    url,
    image: [abs(p.visual ?? p.mock.tilt), abs(p.mock.tilt)],
    genre: p.category,
    keywords: p.tags.join(", "),
    inLanguage: "en",
    creator: { "@id": PERSON_ID },
    author: { "@id": PERSON_ID }
  };
  if (live) node.sameAs = [live];
  if (repo) node.codeRepository = repo;
  if (p.team) {
    node.contributor = p.team.members.map((m) => ({ "@type": "Person", name: m.replace(/ \(.+\)$/, "") }));
    node.about = p.team.event;
  }
  if (p.film) {
    node.video = {
      "@type": "VideoObject",
      name: `${p.name} launch film`,
      description: p.description,
      thumbnailUrl: abs(p.film.poster),
      contentUrl: abs(p.film.src),
      uploadDate: "2026-11-24",
      embedUrl: url
    };
  }
  return node;
};

export const workListLd = () => ({
  "@type": "CollectionPage",
  "@id": `${SITE.url}/work#page`,
  url: abs("/work"),
  name: "Work — Neel Sonawane",
  isPartOf: { "@id": SITE_ID },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: projects.length,
    itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/work/${p.slug}`), name: p.name }))
  }
});

/** Renders JSON-LD safely inside a <script> tag. */
export const ldJson = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");
