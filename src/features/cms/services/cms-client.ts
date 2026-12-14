import { CMS_API_BASE_URL } from "@/constants/app-constants";
import { fetchFromCms } from "@/lib/http-client";
import type {
  CmsArticlePayload,
  CmsProjectPayload,
  CmsServiceBranchPayload,
} from "../types/cms-payload-types";

const FALLBACK_SERVICE_BRANCHES: CmsServiceBranchPayload[] = [
  {
    id: "srv-build",
    slug: "build",
    index_number: "01",
    title: "Build",
    tagline: "Resilient web platforms, design systems, and headless architectures.",
    overview:
      "We architect and engineer high-craft digital products, custom CMS pipelines, and scalable web applications built for speed and longevity.",
    bento_slots: [
      {
        id: "build-live-01",
        kind: "live",
        preset_key: "build-pipeline",
        label: "LIVE ARCHITECTURE",
      },
      {
        id: "build-cascade-01",
        kind: "cascade",
        items: [
          {
            url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80",
            alt: "Clean TypeScript production codebase on screen",
            caption: "Type-Safe Monorepo",
          },
          {
            url: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80",
            alt: "Precision hardware circuit architecture",
            caption: "Edge Infrastructure",
          },
          {
            url: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=900&q=80",
            alt: "Minimalist engineering workstation",
            caption: "Headless CMS Sync",
          },
        ],
      },
      {
        id: "build-single-01",
        kind: "single",
        asset: {
          url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80",
          alt: "Monochrome architectural glass structure",
          caption: "Zero-Drift Design Systems",
        },
      },
    ],
    sub_services: [
      {
        id: "sub-websites",
        slug: "websites",
        title: "Flagship Websites",
        summary: "Editorial web platforms engineered for speed, clarity, and lasting category authority.",
        deliverables: ["Next.js Architecture", "Custom CMS Integration", "Design Systems"],
        body_sections: [
          {
            heading: "Engineered for Maintainability",
            content:
              "Every codebase follows strict modular boundaries so internal teams can ship without friction.",
          },
        ],
      },
      {
        id: "sub-mvp",
        slug: "mvp-builds",
        title: "Zero-to-One MVPs",
        summary: "Production-grade product launches shipped fast enough to validate and resilient enough to scale.",
        deliverables: ["Rapid Prototyping", "Full-Stack Product", "Telemetry & Auth"],
        body_sections: [
          {
            heading: "Built to Validate & Grow",
            content:
              "We avoid throwaway code by pairing rapid iteration with clean domain foundations.",
          },
        ],
      },
      {
        id: "sub-ecommerce",
        slug: "ecommerce-stores",
        title: "E-Commerce Storefronts",
        summary: "High-converting digital flagships architected for frictionless checkout and global scale.",
        deliverables: ["Headless Commerce", "Custom Checkout Flows", "Inventory Sync"],
        body_sections: [
          {
            heading: "Speed That Converts",
            content:
              "Sub-second page transitions and tailored merchandising engineered to lift conversion.",
          },
        ],
      },
      {
        id: "sub-mobile-apps",
        slug: "mobile-apps",
        title: "Mobile Applications",
        summary: "Tactile iOS and Android applications crafted with native responsiveness and offline resilience.",
        deliverables: ["iOS & Android Apps", "API & Push Infrastructure", "App Store Release"],
        body_sections: [
          {
            heading: "Native Feel, Unified Delivery",
            content:
              "Responsive mobile experiences built with disciplined state management and smooth gestures.",
          },
        ],
      },
      {
        id: "sub-performance-seo",
        slug: "performance-seo",
        title: "Performance Review & SEO",
        summary: "Deep technical audits, Core Web Vitals tuning, and search strategies that compound.",
        deliverables: ["Core Web Vitals Audit", "Technical SEO Architecture", "Growth Strategy"],
        body_sections: [
          {
            heading: "Measurable Technical Leverage",
            content:
              "We eliminate render bottlenecks and structure semantic metadata so search visibility compounds.",
          },
        ],
      },
    ],
  },
  {
    id: "srv-brand",
    slug: "brand",
    index_number: "02",
    title: "Brand",
    tagline: "Distinctive positioning, visual identity, and editorial content engines.",
    overview:
      "We clarify what makes category leaders unmistakable and translate strategy into cohesive visual systems and high-signal social storytelling.",
    bento_slots: [
      {
        id: "brand-single-01",
        kind: "single",
        asset: {
          url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80",
          alt: "Editorial portrait in monochrome studio lighting",
          caption: "Executive Positioning",
        },
      },
      {
        id: "brand-live-01",
        kind: "live",
        preset_key: "brand-specimen",
        label: "IDENTITY SYSTEM",
      },
      {
        id: "brand-cascade-01",
        kind: "cascade",
        items: [
          {
            url: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=900&q=80",
            alt: "Brand strategy workshop and art direction",
            caption: "Campaign Direction",
          },
          {
            url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=900&q=80",
            alt: "Editorial layout grid on tablet",
            caption: "Social Content Systems",
          },
          {
            url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80",
            alt: "Minimalist monochrome studio interior",
            caption: "Visual Guidelines",
          },
        ],
      },
    ],
    sub_services: [
      {
        id: "sub-notable-figure",
        slug: "notable-figure-identity",
        title: "Notable Figure Identity",
        summary: "Distinctive personal positioning and digital presence for founders, executives, and creators.",
        deliverables: ["Executive Positioning", "Personal Flagship Site", "Editorial Narrative"],
        body_sections: [
          {
            heading: "Authority Without Noise",
            content:
              "We craft an unmistakable public identity anchored in your real body of work.",
          },
        ],
      },
      {
        id: "sub-social-management",
        slug: "social-media-management",
        title: "Social Media Direction",
        summary: "High-signal content engines and channel management that turn attention into lasting trust.",
        deliverables: ["Channel Strategy", "Editorial Cadence", "Campaign Art Direction"],
        body_sections: [
          {
            heading: "Consistent Cultural Presence",
            content:
              "Structured creative systems designed to compound audience trust across key channels.",
          },
        ],
      },
      {
        id: "sub-brand-identity",
        slug: "brand-identity",
        title: "Brand Identity Systems",
        summary: "Cohesive visual systems, typography, and verbal tone built for category leaders.",
        deliverables: ["Visual Identity", "Typography & Grid", "Brand Guidelines"],
        body_sections: [
          {
            heading: "Clarity Over Noise",
            content:
              "Sharp positioning and typographic discipline that make your company the obvious choice.",
          },
        ],
      },
    ],
  },
  {
    id: "srv-ai",
    slug: "automate",
    index_number: "03",
    title: "Automate",
    tagline: "Applied intelligence, workflow automation, and custom agentic tooling.",
    overview:
      "We move teams past AI demos into production workflows—integrating retrieval systems, custom agents, and intelligent product interfaces.",
    bento_slots: [
      {
        id: "ai-cascade-01",
        kind: "cascade",
        items: [
          {
            url: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=900&q=80",
            alt: "Abstract neural computation sculpture in monochrome",
            caption: "Grounded Retrieval",
          },
          {
            url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80",
            alt: "High-density analytical evaluation metrics",
            caption: "Evaluation Harnesses",
          },
          {
            url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=900&q=80",
            alt: "Structured data stream matrix",
            caption: "Deterministic Guardrails",
          },
        ],
      },
      {
        id: "ai-live-01",
        kind: "live",
        preset_key: "ai-retrieval",
        label: "LIVE AGENT",
      },
      {
        id: "ai-single-01",
        kind: "single",
        asset: {
          url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80",
          alt: "Team reviewing AI copilot interface in studio",
          caption: "Human-in-the-Loop UX",
        },
      },
    ],
    sub_services: [
      {
        id: "sub-ai-chatbots",
        slug: "ai-chatbots",
        title: "Domain-Grounded Chatbots",
        summary: "Conversational assistants trained on your real knowledge base with verifiable citations.",
        deliverables: ["RAG Knowledge Base", "Deterministic Guardrails", "CRM & Support Handoff"],
        body_sections: [
          {
            heading: "Answers You Can Trust",
            content:
              "Every assistant is grounded in your verified documentation with strict citation rules.",
          },
        ],
      },
      {
        id: "sub-ai-site-systems",
        slug: "ai-systems-in-sites",
        title: "AI Systems in Sites",
        summary: "Intelligent search, triage, and custom agentic workflows embedded directly into your product.",
        deliverables: ["Embedded AI Search", "Workflow Automation", "Streaming Product UI"],
        body_sections: [
          {
            heading: "Beyond the Prompt Box",
            content:
              "Purpose-built interfaces that give users transparent control over automated workflows.",
          },
        ],
      },
      {
        id: "sub-ai-content",
        slug: "ai-generated-content",
        title: "AI-Generated Content Pipelines",
        summary: "Editorial-grade multimodal pipelines that scale production without losing your voice.",
        deliverables: ["Brand-Tuned Pipelines", "Editorial QA Workflows", "Multimodal Assets"],
        body_sections: [
          {
            heading: "Scale With Editorial Restraint",
            content:
              "Automated drafting and asset generation calibrated to your exact brand guidelines.",
          },
        ],
      },
    ],
  },
];

const FALLBACK_PROJECTS: CmsProjectPayload[] = [
  {
    id: "proj-01",
    slug: "monolith-cloud",
    title: "Monolith Cloud Platform",
    client_name: "Monolith Systems",
    branch_slug: "build",
    branch_label: "Build",
    sub_services: ["Flagship Websites", "Performance Review & SEO"],
    year: "2026",
    summary: "Re-architecting a developer infrastructure brand and headless documentation engine.",
    challenge: "Fragmented marketing pages and slow release cycles stalled enterprise adoption.",
    outcome: "Unified Next.js architecture paired with a structured custom CMS workflow.",
    image_url:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=85",
    metrics: [
      { label: "Page Load", value: "-64%" },
      { label: "Enterprise Demos", value: "+42%" },
    ],
    is_featured: true,
  },
  {
    id: "proj-02",
    slug: "kinetix-identity",
    title: "Category Redefinition & Social Engine",
    client_name: "Kinetix Labs",
    branch_slug: "brand",
    branch_label: "Brand",
    sub_services: ["Brand Identity Systems", "Social Media Direction"],
    year: "2026",
    summary: "Monochrome editorial identity and executive social publishing system.",
    challenge: "Blending into a crowded B2B landscape with generic visual tropes.",
    outcome: "High-contrast identity and modular campaign templates across social channels.",
    image_url:
      "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1400&q=85",
    metrics: [
      { label: "Organic Reach", value: "3.4x" },
      { label: "Brand Recall", value: "+58%" },
    ],
    is_featured: true,
  },
  {
    id: "proj-03",
    slug: "veritas-agent-ops",
    title: "Autonomous Research Copilot",
    client_name: "Veritas Legal",
    branch_slug: "automate",
    branch_label: "Automate",
    sub_services: ["Domain-Grounded Chatbots", "AI Systems in Sites"],
    year: "2026",
    summary: "Domain-grounded retrieval workspace and citation verification interface.",
    challenge: "Analysts spent 18+ hours weekly cross-referencing regulatory filings manually.",
    outcome: "Production AI workspace with verifiable source citations and audit logs.",
    image_url:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=85",
    metrics: [
      { label: "Review Time", value: "-71%" },
      { label: "Citation Accuracy", value: "99.2%" },
    ],
    is_featured: true,
  },
  {
    id: "proj-04",
    slug: "atelier-vesper-commerce",
    title: "Headless Flagship & Drop Engine",
    client_name: "Atelier Vesper",
    branch_slug: "build",
    branch_label: "Build",
    sub_services: ["E-Commerce Storefronts", "AI-Generated Content Pipelines"],
    year: "2026",
    summary: "Zero-friction commerce flagship paired with an automated brand-locked campaign pipeline.",
    challenge: "Slow checkout latency and multi-week editorial asset bottlenecks ahead of seasonal drops.",
    outcome: "Sub-second headless storefront and bespoke visual content engine lifting conversion 42%.",
    image_url:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1400&q=85",
    metrics: [
      { label: "Checkout Conversion", value: "+42%" },
      { label: "Asset Turnaround", value: "6x" },
    ],
    is_featured: true,
  },
  {
    id: "proj-05",
    slug: "kinetix-field-mobile",
    title: "Offline-First Field Companion App",
    client_name: "Kinetix Field",
    branch_slug: "build",
    branch_label: "Build",
    sub_services: ["Mobile Applications", "Zero-to-One MVPs"],
    year: "2025",
    summary: "Native-caliber iOS and Android platform with local-first sync and instant telemetry.",
    challenge: "Field operators lost state and productivity inside dead zones and low-signal sites.",
    outcome: "120fps offline-first mobile architecture with zero-spinner background reconciliation.",
    image_url:
      "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1400&q=85",
    metrics: [
      { label: "Crash-Free Sessions", value: "99.98%" },
      { label: "Sync Latency", value: "<12ms" },
    ],
    is_featured: false,
  },
  {
    id: "proj-06",
    slug: "soren-vance-executive",
    title: "Redefining Soren Vance’s Visual Narrative",
    client_name: "Soren Vance",
    branch_slug: "brand",
    branch_label: "Brand",
    sub_services: ["Notable Figure Identity", "Flagship Websites", "Social Media Direction"],
    year: "2025",
    summary: "Executive positioning, personal flagship site, and high-signal social editorial cadence.",
    challenge: "Fragmented speaking, venture, and advisory presence across disparate channels.",
    outcome: "Unified monochrome authority system and flagship digital home for keynotes and press.",
    image_url:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1400&q=85",
    metrics: [
      { label: "Inbound Speaking", value: "+115%" },
      { label: "Audience Growth", value: "4.1x" },
    ],
    is_featured: false,
  },
];

const FALLBACK_ARTICLES: CmsArticlePayload[] = [
  {
    id: "art-01",
    slug: "designing-for-headless-longevity",
    title: "Designing for Headless Longevity",
    category: "Build",
    published_at: "2026-11-18T00:00:00.000Z",
    reading_time_minutes: 5,
    excerpt:
      "Why separating domain contracts from CMS payloads keeps agency and product codebases clean for years.",
    cover_image_url:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=85",
    aspect_ratio: "tall",
    body_paragraphs: [
      "Most frontend rewrites happen not because frameworks age out, but because external CMS schemas leak directly into UI components.",
      "By isolating payload mappers at the service boundary, your presentation layer remains agnostic to how content is stored or edited.",
    ],
  },
  {
    id: "art-02",
    slug: "restraint-as-a-brand-moat",
    title: "Restraint as a Brand Moat",
    category: "Brand",
    published_at: "2026-10-29T00:00:00.000Z",
    reading_time_minutes: 4,
    excerpt:
      "In an era of synthetic noise, typographic discipline and editorial clarity signal real authority.",
    cover_image_url:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=85",
    aspect_ratio: "wide",
    body_paragraphs: [
      "When every competitor reaches for louder gradients and heavier motion, monochrome clarity commands immediate attention.",
      "Editorial restraint forces every headline, grid proportion, and interaction to earn its place on the page.",
    ],
  },
  {
    id: "art-03",
    slug: "interfaces-after-the-prompt-box",
    title: "Interfaces After the Prompt Box",
    category: "Automate",
    published_at: "2026-10-04T00:00:00.000Z",
    reading_time_minutes: 6,
    excerpt:
      "How purposeful UI constraints make AI workflows faster, safer, and more predictable.",
    cover_image_url:
      "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=85",
    aspect_ratio: "square",
    body_paragraphs: [
      "Blank text inputs shift the cognitive burden onto the user. Great AI products encode domain expertise directly into the interface.",
      "Combining structured controls with transparent model reasoning builds lasting user trust.",
    ],
  },
  {
    id: "art-04",
    slug: "zero-drift-design-tokens",
    title: "Zero-Drift Design Tokens at Scale",
    category: "Build",
    published_at: "2026-09-21T00:00:00.000Z",
    reading_time_minutes: 5,
    excerpt:
      "Building semantic CSS token architectures that survive multi-brand re-themes without component rewrites.",
    cover_image_url:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85",
    aspect_ratio: "wide",
    body_paragraphs: [
      "Hardcoded hex values in component trees quietly accumulate maintenance debt until every surface change becomes a search-and-replace marathon.",
      "Encoding contrast, surface hierarchy, and border elevation as semantic tokens lets whole product suites shift identity cleanly.",
    ],
  },
  {
    id: "art-05",
    slug: "latency-budgets-for-agentic-ux",
    title: "Latency Budgets for Agentic UX",
    category: "Automate",
    published_at: "2026-09-08T00:00:00.000Z",
    reading_time_minutes: 7,
    excerpt:
      "Engineering multi-model routers and streaming state machines so AI interfaces feel instantaneous.",
    cover_image_url:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85",
    aspect_ratio: "wide",
    body_paragraphs: [
      "Users judge intelligence by responsiveness before they ever read a full paragraph. Sub-200ms first-token feedback changes perceived capability.",
      "Pairing fast intent classification with deterministic JSON tool loops keeps complex workflows predictable under real traffic.",
    ],
  },
  {
    id: "art-06",
    slug: "executive-presence-in-monochrome",
    title: "Executive Presence in Monochrome",
    category: "Brand",
    published_at: "2026-08-24T00:00:00.000Z",
    reading_time_minutes: 4,
    excerpt:
      "How founders and technical leaders build unmistakable digital authority without chasing ephemeral trends.",
    cover_image_url:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=85",
    aspect_ratio: "square",
    body_paragraphs: [
      "Category-defining founders rarely sound like everyone else in their feed. Their visual and editorial cadence mirrors the clarity of their product.",
      "A disciplined typographic grid and unhurried essay format compound trust far longer than high-volume noise.",
    ],
  },
  {
    id: "art-07",
    slug: "local-first-sync-patterns",
    title: "Local-First Sync Patterns for Field Apps",
    category: "Build",
    published_at: "2026-08-11T00:00:00.000Z",
    reading_time_minutes: 6,
    excerpt:
      "Designing optimistic mutation queues and conflict resolution for mobile software that never stalls offline.",
    cover_image_url:
      "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1200&q=85",
    aspect_ratio: "tall",
    body_paragraphs: [
      "Network connectivity is an assumption that fails the moment users step into basements, transit tunnels, or remote job sites.",
      "Treating local storage as the primary read-write layer eliminates blocking spinners and keeps every tap immediate.",
    ],
  },
  {
    id: "art-08",
    slug: "editorial-systems-that-compound",
    title: "Editorial Systems That Compound",
    category: "Brand",
    published_at: "2026-07-28T00:00:00.000Z",
    reading_time_minutes: 5,
    excerpt:
      "Turning flagship research and client stories into a repeatable multi-channel publishing engine.",
    cover_image_url:
      "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1200&q=85",
    aspect_ratio: "wide",
    body_paragraphs: [
      "Great brand storytelling fails when every campaign starts from a blank canvas.",
      "Modular art direction and structured narrative templates let lean teams publish at high craft every single week.",
    ],
  },
];

export async function fetchCmsServiceBranches(): Promise<CmsServiceBranchPayload[]> {
  if (!CMS_API_BASE_URL) {
    return FALLBACK_SERVICE_BRANCHES;
  }
  return fetchFromCms<CmsServiceBranchPayload[]>("/services");
}

export async function fetchCmsProjects(): Promise<CmsProjectPayload[]> {
  if (!CMS_API_BASE_URL) {
    return FALLBACK_PROJECTS;
  }
  return fetchFromCms<CmsProjectPayload[]>("/projects");
}

export async function fetchCmsArticles(): Promise<CmsArticlePayload[]> {
  if (!CMS_API_BASE_URL) {
    return FALLBACK_ARTICLES;
  }
  return fetchFromCms<CmsArticlePayload[]>("/articles");
}