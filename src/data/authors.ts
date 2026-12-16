/**
 * Authors (demo data, ported 1:1 from GB.authors in blog.js).
 * Replace AUTHORS with your CMS/API response mapped to the `Author` shape.
 */
export type AuthorSlug =
  | "anna-kovalenko"
  | "mike-drozdov"
  | "maryia-stsiopkina"
  | "yelyzaveta-hayrapetyan"
  | "sofia-rudenko"
  | "kevin-lysenko";

export interface Author {
  slug: AuthorSlug;
  name: string;
  /** Compact name used in tight card meta rows (falls back to `name`). */
  shortName?: string;
  initials: string;
  role: string;
  /** Avatar gradient stops (135deg). */
  gradient: [string, string];
  topics: string[];
  articles: number;
  views: string;
  since: string;
  linkedin: boolean;
  /** X (Twitter) handle, empty when the author has none. */
  x: string;
  bio: string;
}

export const AUTHORS: Record<AuthorSlug, Author> = {
  "anna-kovalenko": {
    slug: "anna-kovalenko",
    name: "Anna Kovalenko",
    initials: "AK",
    role: "SEO Content Lead",
    gradient: ["#7b83fc", "#3d3ccc"],
    topics: ["Web Scraping", "Proxies", "Guides"],
    articles: 34,
    views: "1.1M",
    since: "2021",
    linkedin: true,
    x: "@anna_kova",
    bio: "SEO content lead and proxy infrastructure specialist with 6+ years covering web scraping, data privacy, and residential proxy architecture. Previously led content strategy at a B2B data intelligence firm reaching 500K+ monthly readers.",
  },
  "mike-drozdov": {
    slug: "mike-drozdov",
    name: "Mike Drozdov",
    initials: "MD",
    role: "Senior Technical Writer",
    gradient: ["#6fd3ff", "#3f6fe0"],
    topics: ["Configurations", "Proxies", "Tutorials"],
    articles: 28,
    views: "890K",
    since: "2022",
    linkedin: true,
    x: "@mdrozdov",
    bio: "Senior technical writer and proxy infrastructure researcher. Works with backend engineers to document real-world proxy setups, protocol comparisons, and network configuration guides. Background in network engineering and DevOps.",
  },
  "maryia-stsiopkina": {
    slug: "maryia-stsiopkina",
    name: "Maryia Stsiopkina",
    initials: "MS",
    role: "Content Strategist & Analyst",
    gradient: ["#e58fff", "#8b45d8"],
    topics: ["Reviews & Comparisons", "Insights"],
    articles: 22,
    views: "540K",
    since: "2022",
    linkedin: true,
    x: "",
    bio: "Runs structured testing protocols across 10+ proxy providers per quarter to produce data-driven reviews. Focused on comparison methodology and benchmark analysis, helping developers and businesses choose reliable proxy and scraping solutions.",
  },
  "yelyzaveta-hayrapetyan": {
    slug: "yelyzaveta-hayrapetyan",
    name: "Yelyzaveta Hayrapetyan",
    shortName: "Y. Hayrapetyan",
    initials: "YH",
    role: "Developer Advocate",
    gradient: ["#a69cff", "#5b4fe0"],
    topics: ["Web Scraping", "Tutorials", "User Guides"],
    articles: 18,
    views: "310K",
    since: "2023",
    linkedin: true,
    x: "@yhayr",
    bio: "Full-stack developer turned technical writer. Writes proxy configuration guides, code walkthroughs, and integration tutorials for Python, Node.js, and Go — making complex networking concepts accessible with real, working code.",
  },
  "sofia-rudenko": {
    slug: "sofia-rudenko",
    name: "Sofia Rudenko",
    initials: "SR",
    role: "Marketing & Automation Writer",
    gradient: ["#f5c26b", "#d9793a"],
    topics: ["Marketing Automation", "News"],
    articles: 14,
    views: "210K",
    since: "2023",
    linkedin: true,
    x: "",
    bio: "Covers the intersection of proxy technology and digital marketing — ad verification, geo-targeting, automation workflows, and brand monitoring. Tests proxy performance for SEO tools, automation and social media platforms.",
  },
  "kevin-lysenko": {
    slug: "kevin-lysenko",
    name: "Kevin Lysenko",
    initials: "KL",
    role: "AI & Research Writer",
    gradient: ["#5ce6a3", "#2a8f8a"],
    topics: ["Insights", "AI"],
    articles: 8,
    views: "98K",
    since: "2024",
    linkedin: true,
    x: "@klysenko",
    bio: "Researches how large language models, AI agents, and automated pipelines interact with proxy infrastructure — covering emerging use cases at the intersection of AI, web automation, and scalable data collection.",
  },
};

export const AUTHOR_SLUGS = Object.keys(AUTHORS) as AuthorSlug[];

export const displayName = (a: Author) => a.shortName || a.name;
