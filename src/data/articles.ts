/**
 * Articles (demo data, ported 1:1 from GB.articles in blog.js).
 * Replace ARTICLES with your CMS/API response mapped to the `Article` shape.
 */
import type { IconName } from '../lib/icons';
import type { AuthorSlug } from './authors';
import type { CategorySlug } from './categories';

export interface Article {
  /** URL slug — cards link to /articles/<id>. Also seeds the cover art. */
  id: string;
  featured?: boolean;
  title: string;
  excerpt: string;
  /** First category is the primary one (accent pill on covers). */
  categories: CategorySlug[];
  author: AuthorSlug;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  readMinutes: number;
  views: number;
  /** Icon shown in the cover tile. */
  icon: IconName;
  /** Mono "code fragment" chips floating on the cover. */
  fragments: string[];
}

export const ARTICLES: Article[] = [
  {
    id: "residential-proxies-web-scraping",
    featured: true,
    title: "How to Set Up Residential Proxies for Web Scraping in 2025",
    excerpt: "A complete guide to configuring residential proxies for web scraping — covering protocol selection, rotation strategies, and avoiding detection at scale, with hands-on Python examples.",
    categories: ["proxies", "guides"],
    author: "anna-kovalenko",
    date: "2025-06-12",
    readMinutes: 8,
    views: 48200,
    icon: "globe",
    fragments: ["gate.geonix.io:7000", "rotating · 5 min"],
  },
  {
    id: "ai-web-scraping-python",
    title: "AI Web Scraping With Python: A Comprehensive Guide",
    excerpt: "Learn how to combine LLM-based parsing with proxy rotation to extract structured data from any website — even heavily JavaScript-rendered ones.",
    categories: ["scrapers", "ai"],
    author: "anna-kovalenko",
    date: "2025-06-03",
    readMinutes: 10,
    views: 31400,
    icon: "spark",
    fragments: ["llm.parse(html)"],
  },
  {
    id: "best-web-scraping-tools",
    title: "14 Best Web Scraping Tools in 2025 (Pricing, Pros & Cons)",
    excerpt: "Discover and compare the top 14 web scraping tools — covering Oxylabs, ScrapingBee, Decodo and more with detailed pricing breakdowns and real-world use cases.",
    categories: ["reviews"],
    author: "maryia-stsiopkina",
    date: "2025-01-09",
    readMinutes: 13,
    views: 52700,
    icon: "chart",
    fragments: ["14 tools tested"],
  },
  {
    id: "excel-vba-scraping",
    title: "Guide to Extracting Website Data by Using Excel VBA",
    excerpt: "Follow a detailed tutorial on extracting website data with Excel VBA, and understand the main advantages and limitations of this scraping technique for business users.",
    categories: ["tutorials"],
    author: "yelyzaveta-hayrapetyan",
    date: "2025-01-09",
    readMinutes: 6,
    views: 12800,
    icon: "table",
    fragments: ["=WEBSERVICE()"],
  },
  {
    id: "http-vs-socks5",
    title: "Comparison of HTTP and SOCKS5 Proxies: Which Protocol to Choose?",
    excerpt: "A deep comparison of HTTP and SOCKS5 proxy protocols — speed, compatibility, anonymity, and which one works best for your specific scraping or privacy use case.",
    categories: ["proxies", "security"],
    author: "mike-drozdov",
    date: "2025-05-28",
    readMinutes: 6,
    views: 39900,
    icon: "shield",
    fragments: ["HTTP  vs  SOCKS5", "CONNECT :443"],
  },
  {
    id: "proxy-in-chrome",
    title: "How to Set Up a Proxy in Chrome Browser: Step-by-Step Guide",
    excerpt: "Configure proxy settings in Google Chrome on Windows, macOS, and Linux — including manual setup, extensions, and troubleshooting common connection errors.",
    categories: ["browser"],
    author: "sofia-rudenko",
    date: "2025-03-12",
    readMinutes: 5,
    views: 27100,
    icon: "browser",
    fragments: ["chrome://settings"],
  },
  {
    id: "mobile-proxies-business",
    title: "Benefits of Private Mobile Proxies for Business & Automation",
    excerpt: "Discover why mobile proxies outperform residential and datacenter alternatives for social media automation, ad verification, and geo-targeted data collection.",
    categories: ["guides", "social"],
    author: "maryia-stsiopkina",
    date: "2025-03-12",
    readMinutes: 7,
    views: 18600,
    icon: "phone",
    fragments: ["4G / 5G carrier IP"],
  },
  {
    id: "automate-proxies-python",
    title: "How to Automate Proxy Work with Python: Using requests & aiohttp",
    excerpt: "Build scalable web scrapers in Python with rotating residential proxies — covering synchronous requests, async aiohttp, retry logic, and session management patterns.",
    categories: ["tutorials", "ecommerce"],
    author: "kevin-lysenko",
    date: "2025-04-05",
    readMinutes: 9,
    views: 22300,
    icon: "code",
    fragments: ["import requests", "aiohttp.ClientSession()"],
  },
  {
    id: "best-scraping-apis-2026",
    title: "The Best Web Scraping APIs in 2026: Top 5 Compared",
    excerpt: "Discover the 5 best scraping APIs for efficient data gathering — comparing Oxylabs, Decodo, Rayobyte, Zyte, and ScrapingBee on speed, pricing, and JS rendering.",
    categories: ["scrapers", "reviews", "news"],
    author: "maryia-stsiopkina",
    date: "2025-01-09",
    readMinutes: 13,
    views: 29800,
    icon: "cpu",
    fragments: ["200 OK", "API · DATA"],
  },
  {
    id: "proxies-for-data-scraping",
    title: "Proxies for Data Scraping: A Complete Guide for 2025",
    excerpt: "Everything you need to know about using proxies for data scraping — from choosing the right proxy type to avoiding rate limits, CAPTCHAs, and IP bans at scale.",
    categories: ["guides", "seo"],
    author: "kevin-lysenko",
    date: "2024-12-22",
    readMinutes: 10,
    views: 34100,
    icon: "layers",
    fragments: ["429 · retry"],
  },
  {
    id: "what-is-isp-proxy",
    title: "What Is an ISP Proxy and When Should You Use One?",
    excerpt: "ISP proxies combine datacenter speed with residential trust. Learn how they work, where they beat residential pools, and how to pick providers by ASN.",
    categories: ["proxies", "guides", "seo"],
    author: "mike-drozdov",
    date: "2025-02-18",
    readMinutes: 7,
    views: 15900,
    icon: "server",
    fragments: ["AS7922 · Comcast"],
  },
  {
    id: "rotating-vs-sticky",
    title: "Rotating vs Sticky Sessions: How to Choose for Scraping",
    excerpt: "When to rotate on every request and when to keep the same IP for minutes — with TTL recommendations for e-commerce, SERP, and logged-in flows.",
    categories: ["tutorials", "proxies", "ecommerce"],
    author: "anna-kovalenko",
    date: "2025-04-22",
    readMinutes: 8,
    views: 21500,
    icon: "refresh",
    fragments: ["session-abc123_ttl-600"],
  },
  {
    id: "cloudflare-bot-detection",
    title: "How Bot Detection Works on Cloudflare — and How to Scrape Responsibly",
    excerpt: "A look inside TLS fingerprinting, JS challenges, and behavioural scoring — and the legitimate techniques that keep your scraper within the rules.",
    categories: ["scrapers", "guides", "security"],
    author: "kevin-lysenko",
    date: "2025-05-09",
    readMinutes: 11,
    views: 26400,
    icon: "shield",
    fragments: ["cf-ray", "403 › 200"],
  },
  {
    id: "playwright-proxies",
    title: "Playwright + Proxies: Scraping JavaScript-Heavy Sites",
    excerpt: "Launch Chromium through authenticated proxies, rotate per context, and handle infinite scroll and lazy loading without getting blocked.",
    categories: ["tutorials", "browser"],
    author: "yelyzaveta-hayrapetyan",
    date: "2025-02-04",
    readMinutes: 9,
    views: 19700,
    icon: "browser",
    fragments: ["browser.newContext({ proxy })"],
  },
  {
    id: "ipv6-proxies-explained",
    title: "IPv6 Proxies Explained: Cheap Scale for Google and Social",
    excerpt: "Why /48 subnets make IPv6 the cheapest way to get thousands of IPs, which targets support it, and how to avoid subnet-level bans.",
    categories: ["proxies"],
    author: "mike-drozdov",
    date: "2024-11-28",
    readMinutes: 6,
    views: 14200,
    icon: "layers",
    fragments: ["2a0d:5600:24::/48"],
  },
  {
    id: "llm-agents-proxies",
    title: "Using LLM Agents With Proxies: Architecture Patterns",
    excerpt: "From tool-calling agents to browser automation — how to route AI agent traffic through proxies safely, with geo-targeting, rate limits, and observability.",
    categories: ["ai", "news"],
    author: "kevin-lysenko",
    date: "2025-06-08",
    readMinutes: 12,
    views: 17300,
    icon: "cpu",
    fragments: ["agent.tools.fetch()"],
  },
];

export const getArticle = (id: string) => ARTICLES.find((a) => a.id === id);
export const FEATURED_ARTICLE: Article = ARTICLES.find((a) => a.featured) ?? ARTICLES[0];
