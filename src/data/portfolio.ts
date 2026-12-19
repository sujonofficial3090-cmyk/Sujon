export interface Project {
  slug: string;
  title: string;
  category: 'Web apps' | 'Websites' | 'Software';
  filterGroup: 'Web apps' | 'Websites' | 'Tools';
  summary: string;
  tags: string[];
  tone: 'sage' | 'blue' | 'sand' | 'lilac';
  image?: string;
  isForgeVisual?: boolean;
  featured?: boolean;
  year?: string;
  role?: string;
  stack?: string;
  outcome?: string;
  overview?: string;
  decisions?: { title: string; detail: string }[];
  features?: { title: string; detail: string }[];
  liveUrl?: string;
  repoUrl?: string;
}

export interface ServiceItem {
  slug: string;
  title: string;
  description: string;
  iconName: string;
  featured?: boolean;
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  meta: string;
  type: string;
  summary: string;
  bullets: string[];
  caseStudySlug?: string;
  caseStudyLabel?: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
  projectTitle: string;
  projectSlug: string;
}

export interface BuildNote {
  slug: string;
  category: string;
  title: string;
  summary: string;
  date: string;
  dateIso: string;
  iconName: string;
  featured?: boolean;
  paragraphs: string[];
  codeSnippet?: string;
}

export interface TerminalTool {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  stack: string;
  repo: string;
  summary: string;
  highlights: string[];
}

export const PROFILE = {
  brand: 'Sujon',
  fullName: 'MD Sujon Mia',
  role: 'Full-Stack Web Developer & AI Expert',
  location: 'Banasree, Rampura, Dhaka',
  country: 'Bangladesh',
  email: 'sujonofficial3090@gmail.com',
  phone: '+8801942843090',
  phoneDisplay: '+880 1942-843090',
  whatsappUrl: 'https://wa.me/8801942843090',
  portfolioUrl: 'https://sujon-portfolio.vercel.app',
};

export const SELECTED_PROJECTS: Project[] = [
  {
    slug: 'al-naseem',
    title: 'Al Naseem',
    category: 'Web apps',
    filterGroup: 'Web apps',
    summary:
      'A full-stack learning platform and companion web application with student enrollment, teacher batch dashboards, and live progress tracking.',
    tags: ['Next.js', 'React', 'Vercel'],
    tone: 'sage',
    image: '/assets/al-naseem.webp',
    featured: true,
    year: '2026',
    role: 'Full-Stack Web Developer',
    stack: 'Next.js, React, Tailwind CSS, Vercel',
    outcome: 'Unified public site, student enrollment, and teacher batch management.',
    overview:
      'Built to connect public course discovery with an active online classroom. Students browse programs, enroll, and return to their scheduled batches; teachers manage attendance and lessons from their own portal.',
    features: [
      { title: 'Student Classroom Portal', detail: 'Role-gated dashboard where learners access upcoming sessions and lesson materials.' },
      { title: 'Teacher Batch Console', detail: 'Instructors manage batches, attendance, and schedules independently.' },
      { title: 'Conversion-Focused Landing', detail: 'Clear course hierarchy designed for mobile-first enrollment.' },
      { title: 'Fast Edge Delivery', detail: 'Optimized for instant loading across international networks.' },
    ],
    decisions: [
      { title: 'Isolated role views', detail: 'Kept teacher controls completely separate from student interfaces so both stay focused.' },
    ],
  },
  {
    slug: 'alpha-apex',
    title: 'Alpha Apex',
    category: 'Websites',
    filterGroup: 'Websites',
    summary:
      'International freight-forwarding website with service-specific pages, multi-country office presence, and streamlined quote funnels.',
    tags: ['React', 'Vite', 'Framer Motion'],
    tone: 'blue',
    image: '/assets/alpha-apex.webp',
    featured: true,
    year: '2025',
    role: 'Frontend & WordPress Architect',
    stack: 'React, Vite, Framer Motion, CSS',
    outcome: 'Clear service architecture across air, sea, and road freight with direct quote funnels.',
    overview:
      'Alpha Apex needed a high-trust international web presence where procurement teams can compare freight modes and request a quote without friction.',
    features: [
      { title: 'Dedicated Service Pages', detail: 'Air, sea, road, and customs clearance each have structured layouts.' },
      { title: 'Direct Quote Funnel', detail: 'Context-aware inquiry forms that pre-fill the selected service.' },
    ],
    decisions: [
      { title: 'One service per page', detail: 'Gave each logistics vertical its own shareable, SEO-optimized URL.' },
    ],
  },
  {
    slug: 'the-open-book',
    title: 'The Open Book',
    category: 'Websites',
    filterGroup: 'Websites',
    summary:
      'An English training academy with an AI-assisted placement test that recommends the right course before anyone has to call.',
    tags: ['Next.js', 'TypeScript', 'Gemini AI'],
    tone: 'sand',
    image: '/assets/open-book.webp',
    featured: true,
    year: '2025',
    role: 'Full-Stack & AI Developer',
    stack: 'Next.js, TypeScript, Gemini API, Vercel',
    outcome: 'Automated placement test that qualifies leads before consultation.',
    overview:
      'Built an adaptive placement flow powered by Google Gemini with a deterministic fallback question bank so students always get an instant course recommendation.',
    features: [
      { title: 'AI-Generated Questions', detail: 'Fresh questions generated across proficiency levels.' },
      { title: 'Resilient Fallback Bank', detail: 'Instant local fallback if the AI model is slow or rate-limited.' },
    ],
    decisions: [
      { title: 'Deterministic fallback', detail: 'Ensured an external API hiccup never blocks a prospective student.' },
    ],
  },
  {
    slug: 'forge-studio',
    title: 'Forge Studio',
    category: 'Software',
    filterGroup: 'Tools',
    summary:
      'Automated batch card & layout generator that merges spreadsheets into print-ready templates with automatic face framing.',
    tags: ['Automation', 'UI/UX', 'Batch Processing'],
    tone: 'lilac',
    image: '/assets/forge-studio.webp',
    isForgeVisual: true,
    featured: true,
    year: '2026',
    role: 'Full-Stack & Tooling Developer',
    stack: 'TypeScript, Automation, Template Engine',
    outcome: 'Replaces hours of manual card layout with one-click sheet generation.',
    overview:
      'Designed to turn raw CSV/Excel rosters and portrait folders into print-ready A4/A3 card sheets automatically.',
  },
  {
    slug: 'stream-guard',
    title: 'Stream Guard',
    category: 'Software',
    filterGroup: 'Tools',
    summary:
      'Realtime health & uptime monitor for live broadcasts and web deployments, alerting teams before users notice an issue.',
    tags: ['Monitoring', 'Realtime', 'Alerts'],
    tone: 'sage',
    image: '/assets/streamguard.webp',
    featured: true,
    year: '2026',
    role: 'Systems & Automation Developer',
    stack: 'Python, Webhooks, Realtime Checks',
    outcome: 'Instant mobile alerts when streams, DNS, or endpoints degrade.',
    overview:
      'Watches critical audio, network, and endpoint signals in real time and pushes immediate notifications when thresholds fail.',
  },
  {
    slug: 'kathakkuttan',
    title: 'Kathakkuttan',
    category: 'Software',
    filterGroup: 'Tools',
    summary:
      'AI-powered content & video automation pipeline built with Claude, Gemini, and human-in-the-loop approval workflows.',
    tags: ['Claude', 'Gemini AI', 'Automation'],
    tone: 'blue',
    image: '/assets/kathakkuttan.webp',
    featured: true,
    year: '2026',
    role: 'AI Workflow Architect',
    stack: 'Python, Claude, Google Gemini, Supabase',
    outcome: 'Crash-safe daily content pipeline with human approval.',
    overview:
      'Orchestrates topic discovery, AI script generation, voice synthesis, rendering, and human approval gates before publishing.',
  },
];

export const ALL_PROJECTS: Project[] = [
  ...SELECTED_PROJECTS,
  {
    slug: 'woocommerce-custom-store',
    title: 'Custom WooCommerce Engine',
    category: 'Web apps',
    filterGroup: 'Web apps',
    summary: 'High-converting WooCommerce storefront with JetEngine dynamic filters, custom checkout, and speed optimization.',
    tags: ['WordPress', 'WooCommerce', 'JetEngine'],
    tone: 'lilac',
  },
  {
    slug: 'sparktech-agency-builds',
    title: 'SparkTech Client Suite',
    category: 'Websites',
    filterGroup: 'Websites',
    summary: 'Custom Elementor Pro, ACF, and CPT websites delivered for international clients with 95+ Core Web Vitals.',
    tags: ['Elementor Pro', 'ACF', 'On-Page SEO'],
    tone: 'sage',
  },
  {
    slug: 'ai-workflow-copilot',
    title: 'AI Workflow Copilot',
    category: 'Software',
    filterGroup: 'Tools',
    summary: 'Multi-model AI workflow integrating ChatGPT, Claude, and Google Gemini for rapid prototyping and code review.',
    tags: ['Claude', 'Google Gemini', 'ChatGPT'],
    tone: 'sand',
  },
  {
    slug: 'frontiar-labs-portal',
    title: 'Frontiar Labs Web Systems',
    category: 'Websites',
    filterGroup: 'Websites',
    summary: 'Pixel-perfect Figma-to-WordPress builds with custom post types, dynamic content, and WooCommerce.',
    tags: ['WordPress', 'Figma to WP', 'Crocoblock'],
    tone: 'blue',
  },
  {
    slug: 'canadian-web-interfaces',
    title: 'Responsive UI Systems',
    category: 'Websites',
    filterGroup: 'Websites',
    summary: 'Cross-browser responsive frontend interfaces converted from Figma into clean HTML5, CSS3, and JavaScript.',
    tags: ['HTML5', 'CSS3', 'JavaScript'],
    tone: 'sage',
  },
  {
    slug: 'designsilc-ecommerce',
    title: 'DesignSilc Commerce',
    category: 'Web apps',
    filterGroup: 'Web apps',
    summary: 'Remote WooCommerce and dynamic WordPress builds with custom lead-generation and booking flows.',
    tags: ['WooCommerce', 'JetFormBuilder', 'SMTP'],
    tone: 'blue',
  },
];

export const CORE_SERVICES: ServiceItem[] = [
  {
    slug: 'custom-software',
    title: 'Full-Stack Web Applications',
    description: 'Modern React, Next.js, and custom web apps with clean databases, logins, and dashboards built for real-world use.',
    iconName: 'Layers',
    featured: true,
  },
  {
    slug: 'ai-integration',
    title: 'AI Applications & Automation',
    description: 'AI-powered workflows using ChatGPT, Claude, Google Gemini, and Antigravity—built with fallbacks and human checks.',
    iconName: 'Sparkles',
    featured: true,
  },
  {
    slug: 'wordpress-development',
    title: 'Senior WordPress & WooCommerce',
    description: 'Pixel-perfect Figma/PSD to WordPress, Elementor Pro, Crocoblock, JetEngine, ACF, and custom post types.',
    iconName: 'Wrench',
    featured: true,
  },
  {
    slug: 'ui-ux',
    title: 'Figma to Responsive Frontend',
    description: 'Mobile-first, cross-browser HTML5, CSS3, JavaScript, and Tailwind interfaces that load fast and read clearly.',
    iconName: 'Monitor',
    featured: true,
  },
  {
    slug: 'speed-seo',
    title: 'Speed, Security & On-Page SEO',
    description: 'Website speed optimization, Core Web Vitals, technical SEO, security hardening, and clean migrations.',
    iconName: 'GraduationCap',
    featured: true,
  },
  {
    slug: 'api-payment-integration',
    title: 'API, Booking & Payment Systems',
    description: 'Lead-generation forms, SMTP email setup, booking flows, payment gateways, and third-party API integrations.',
    iconName: 'Plug',
    featured: true,
  },
];

export const EXTRA_SERVICES: { slug: string; title: string; description: string }[] = [
  { slug: 'elementor-pro', title: 'Elementor Pro & Crocoblock', description: 'Dynamic templates, JetEngine listings, and JetFormBuilder workflows.' },
  { slug: 'woocommerce', title: 'WooCommerce Stores', description: 'Conversion-focused online stores with custom product & checkout logic.' },
  { slug: 'figma-to-wp', title: 'Figma / PSD to WordPress', description: 'Pixel-focused conversion with clean responsive breakpoints.' },
  { slug: 'ai-coding', title: 'AI-Assisted Development', description: 'Rapid product delivery combining engineering with Claude, Gemini & ChatGPT.' },
  { slug: 'cpanel-dns', title: 'cPanel, Domain, DNS & SSL', description: 'Zero-downtime hosting migrations, backups, DNS, and SSL configuration.' },
  { slug: 'maintenance', title: 'Website Care & Bug Fixing', description: 'Ongoing troubleshooting, plugin updates, security, and uptime care.' },
];

export const AI_SHOWCASE = [
  {
    title: 'AI-Assisted Full-Stack Engineering',
    description:
      'Combining hands-on frontend & WordPress mastery with Claude, Google Gemini, ChatGPT, and Google Antigravity to architect, debug, and ship production web systems faster.',
    linkLabel: 'AI Workflow Copilot',
    slug: 'ai-workflow-copilot',
    iconName: 'Mic',
  },
  {
    title: 'Intelligent Content & Automation Pipelines',
    description:
      'Automated multi-step workflows that connect AI models with structured databases, webhooks, and human-in-the-loop approval before anything goes live.',
    linkLabel: 'Kathakkuttan',
    slug: 'kathakkuttan',
    iconName: 'MessageSquareText',
  },
  {
    title: 'AI Placement & Lead Qualification',
    description:
      'Interactive Gemini-powered assessments and smart intake forms that qualify leads and recommend the right service before a client even books a call.',
    linkLabel: 'The Open Book',
    slug: 'the-open-book',
    iconName: 'FileCheck2',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    period: '1 Year 8 Months',
    role: 'Executive WordPress Developer',
    company: 'SparkTech Agency',
    meta: 'Manager: Seeyam Akther (+880 1705-117793)',
    type: 'Full-time',
    summary: 'Built responsive, high-performance WordPress and WooCommerce solutions for international clients.',
    bullets: [
      'Developed responsive WordPress websites using Elementor Pro & WooCommerce',
      'Built dynamic solutions with JetEngine, CPTs and custom functionality',
      'Converted Figma/PSD designs into responsive WordPress websites',
      'Customized themes, plugins and website features',
      'Optimized websites for performance, SEO and responsiveness',
      'Managed troubleshooting, migration, hosting, DNS, SSL and deployment',
    ],
    caseStudySlug: 'sparktech-agency-builds',
    caseStudyLabel: 'SparkTech Client Suite',
  },
  {
    period: '1 Year',
    role: 'Senior WordPress Developer',
    company: 'Frontiar Labs',
    meta: 'CEO: Ismail Hossen (+880 1916-587138)',
    type: 'Full-time',
    summary: 'Led WordPress customization, WooCommerce builds, and performance optimization.',
    bullets: [
      'Developed and customized WordPress websites using Elementor Pro',
      'Converted Figma/PSD designs into responsive websites',
      'Worked with WooCommerce and custom WordPress functionalities',
      'Handled bug fixing, optimization, and website maintenance',
      'Collaborated with clients and team members on website projects',
    ],
    caseStudySlug: 'frontiar-labs-portal',
    caseStudyLabel: 'Frontiar Labs',
  },
  {
    period: '6 Months',
    role: 'WordPress Developer',
    company: 'DesignSilc Digital LTD.',
    meta: 'Remote · CEO: Tawhid Islam (+880 1943-452548)',
    type: 'Remote',
    summary: 'Delivered dynamic WordPress and WooCommerce sites remotely for global clients.',
    bullets: [
      'Converted Figma/PSD designs into responsive websites',
      'Worked with WooCommerce, dynamic content, and custom functionalities',
      'Handled bug fixing, performance optimization, and website maintenance',
      'Collaborated remotely with clients and team members',
    ],
  },
  {
    period: '6 Months',
    role: 'Frontend Developer',
    company: 'Canadian Web Designs',
    meta: 'Remote · CEO: Amir Khela (+1 647-689-6069)',
    type: 'Remote',
    summary: 'Built responsive, cross-browser frontend interfaces from Figma designs.',
    bullets: [
      'Developed responsive web interfaces using HTML5, CSS3, and JavaScript',
      'Converted Figma designs into pixel-perfect, mobile-friendly web pages',
      'Built interactive UI components and customized website layouts',
      'Improved website performance, responsiveness, and cross-browser compatibility',
    ],
  },
  {
    period: '3+ Years',
    role: 'International Client Experience',
    company: 'Fiverr & Upwork',
    meta: 'Remote · Global Clients',
    type: 'Freelance',
    summary: 'End-to-end delivery for international clients from requirements gathering to post-delivery support.',
    bullets: [
      'Managed international client projects, proposals, quotations, and milestones',
      'Handled client communication, revisions, and post-delivery maintenance',
      'Coordinated with designers and developers to ship deadline-oriented projects',
    ],
  },
];

export const TOOLKIT_SKILLS: string[] = [
  'Next.js', 'React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3',
  'Tailwind CSS', 'WordPress', 'Elementor Pro', 'WooCommerce', 'Crocoblock', 'JetEngine',
  'JetFormBuilder', 'ACF', 'Custom Post Types', 'Figma to Web', 'Responsive UI/UX', 'On-Page SEO',
  'Speed Optimization', 'ChatGPT', 'Claude', 'Google Gemini', 'Google Antigravity', 'AI Workflows',
  'AI Agents', 'API Integration', 'Booking Systems', 'Payment Systems', 'SMTP & Email', 'cPanel',
  'DNS & SSL', 'Website Migration', 'Security & Backup', 'Git & GitHub', 'Vercel', 'Framer Motion',
  'Dynamic Content', 'Landing Pages', 'Bug Fixing',
];

export const PROCESS_STEPS = [
  {
    num: '1',
    title: 'Discover',
    description: 'We start with your business goals, target audience, and the exact problem your website or app needs to solve.',
    iconName: 'Compass',
  },
  {
    num: '2',
    title: 'Design',
    description: 'Figma layouts, responsive structure, and conversion-focused user flows take shape with clear refinement.',
    iconName: 'PenTool',
  },
  {
    num: '3',
    title: 'Build',
    description: 'Clean full-stack code, WordPress/WooCommerce systems, and AI-powered integrations come together reliably.',
    iconName: 'Code2',
  },
  {
    num: '4',
    title: 'Launch',
    description: 'Speed optimization, SEO, DNS/SSL setup, cross-browser QA, and ongoing maintenance after launch.',
    iconName: 'Rocket',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    quote: '“Clean, responsive execution from Figma to live site, with great attention to speed and detail.”',
    author: 'Seeyam Akther',
    role: 'Manager, SparkTech Agency',
    projectTitle: 'SparkTech Client Suite',
    projectSlug: 'sparktech-agency-builds',
  },
  {
    quote: '“Sujon handles complex Elementor Pro, WooCommerce, and dynamic CPT requirements reliably and on deadline.”',
    author: 'Ismail Hossen',
    role: 'CEO, Frontiar Labs',
    projectTitle: 'Frontiar Labs',
    projectSlug: 'frontiar-labs-portal',
  },
  {
    quote: '“Smooth remote collaboration, fast bug resolution, and pixel-accurate responsive pages.”',
    author: 'Tawhid Islam',
    role: 'CEO, DesignSilc Digital LTD.',
    projectTitle: 'DesignSilc Commerce',
    projectSlug: 'designsilc-ecommerce',
  },
  {
    quote: '“Strong frontend instincts — our Figma layouts came to life cleanly across desktop and mobile.”',
    author: 'Amir Khela',
    role: 'CEO, Canadian Web Designs',
    projectTitle: 'Responsive UI Systems',
    projectSlug: 'canadian-web-interfaces',
  },
  {
    quote: '“Clear communication, accurate timelines, and dependable post-delivery support on every milestone.”',
    author: 'International Client',
    role: 'Fiverr & Upwork',
    projectTitle: 'Custom WooCommerce Engine',
    projectSlug: 'woocommerce-custom-store',
  },
  {
    quote: '“From DNS & SSL migration to AI-assisted workflow automation, everything was handled cleanly.”',
    author: 'Alpha Apex Team',
    role: 'Logistics Partner',
    projectTitle: 'Alpha Apex',
    projectSlug: 'alpha-apex',
  },
];

export const BUILD_NOTES: BuildNote[] = [
  {
    slug: 'ai-assisted-full-stack-workflow',
    category: 'AI',
    title: 'How I combine Claude, Gemini, and Antigravity in production web development',
    summary: 'Using AI-assisted coding and workflow optimization without sacrificing clean architecture or maintainability.',
    date: '18 December 2026',
    dateIso: '2026-12-18',
    iconName: 'Mic',
    featured: true,
    paragraphs: [
      'AI tools like Claude, Google Gemini, ChatGPT, and Google Antigravity accelerate scaffolding, refactoring, and debugging—but production reliability still depends on clear architecture and testing.',
      'I use AI for rapid iteration while keeping strict control over responsive CSS, semantic HTML, SEO metadata, and real-world edge cases.',
    ],
  },
  {
    slug: 'dynamic-wordpress-with-jetengine-and-acf',
    category: 'WordPress',
    title: 'Building scalable dynamic WordPress systems with JetEngine, CPTs & ACF',
    summary: 'Why custom post types and structured dynamic fields beat bloated page-builder templates every time.',
    date: '18 December 2026',
    dateIso: '2026-12-18',
    iconName: 'Trophy',
    featured: true,
    paragraphs: [
      'When clients need to manage dozens of listings, courses, or products, hard-coding pages creates maintenance debt.',
      'Combining Custom Post Types (CPTs), Advanced Custom Fields (ACF), and JetEngine gives teams a clean, self-serve CMS with consistent design.',
    ],
  },
  {
    slug: 'figma-to-pixel-perfect-responsive-web',
    category: 'Frontend',
    title: 'From Figma to pixel-perfect responsive web pages without layout shift',
    summary: 'Practical CSS, typography, and Core Web Vitals habits from 3+ years of international client delivery.',
    date: '18 December 2026',
    dateIso: '2026-12-18',
    iconName: 'Workflow',
    featured: true,
    paragraphs: [
      'Converting a Figma design isn’t just matching desktop colors—it’s ensuring fluid typography, zero horizontal overflow, and fast LCP on mobile.',
      'Preloading critical fonts, sizing images properly, and testing across breakpoints keeps every build crisp.',
    ],
  },
  {
    slug: 'zero-downtime-migrations-dns-ssl',
    category: 'DevOps',
    title: 'Zero-downtime WordPress migrations, cPanel, DNS & SSL checklists',
    summary: 'How to move live WooCommerce and business sites cleanly without breaking email or checkout.',
    date: '18 December 2026',
    dateIso: '2026-12-18',
    iconName: 'CreditCard',
    featured: true,
    paragraphs: [
      'Most migration outages happen because MX records, SSL renewals, or serialized URLs are overlooked.',
      'Verifying DNS propagation, staging databases, and SMTP delivery before switching A records keeps client sites online without interruption.',
    ],
  },
];

export const TERMINAL_TOOLS: TerminalTool[] = [
  {
    id: 'ai-workflow-copilot',
    name: 'AI Copilot',
    slug: 'ai-workflow-copilot',
    tagline: 'Multi-model AI engineering & automation',
    stack: 'Claude · Google Gemini · ChatGPT · Antigravity',
    repo: 'sujon-portfolio.vercel.app',
    summary: 'AI-assisted full-stack development and workflow optimization for faster, cleaner production web delivery.',
    highlights: [
      'Combines Claude, Google Gemini, ChatGPT & Google Antigravity',
      'Automated code review, refactoring, and UI prototyping',
      'Human-verified production architecture',
    ],
  },
  {
    id: 'woocommerce-custom-store',
    name: 'WooCommerce Engine',
    slug: 'woocommerce-custom-store',
    tagline: 'High-converting dynamic e-commerce builds',
    stack: 'WordPress · WooCommerce · Elementor Pro · JetEngine',
    repo: 'sujon-portfolio.vercel.app',
    summary: 'Custom WooCommerce storefronts with dynamic JetEngine filters, custom checkout flows, and 95+ speed scores.',
    highlights: [
      'Custom Post Types (CPT) & Advanced Custom Fields (ACF)',
      'Booking, payment gateways & SMTP transactional email',
      'Core Web Vitals & On-Page SEO optimization',
    ],
  },
  {
    id: 'sparktech-agency-builds',
    name: 'Figma to Web',
    slug: 'sparktech-agency-builds',
    tagline: 'Pixel-perfect Figma/PSD to live responsive sites',
    stack: 'React · Next.js · HTML5 · CSS3 · Elementor Pro',
    repo: 'sujon-portfolio.vercel.app',
    summary: 'Transforming Figma and PSD designs into fast, mobile-first, cross-browser websites for international clients.',
    highlights: [
      'Exact visual fidelity across desktop, tablet, and mobile',
      'Interactive UI components & smooth motion',
      'Clean semantic markup & technical SEO',
    ],
  },
  {
    id: 'stream-guard',
    name: 'Site Care & DNS',
    slug: 'stream-guard',
    tagline: 'Migrations, cPanel, DNS, SSL & Security',
    stack: 'cPanel · Cloudflare · DNS · SSL · Backups',
    repo: 'sujon-portfolio.vercel.app',
    summary: 'Zero-downtime website migrations, security hardening, bug fixing, and ongoing performance maintenance.',
    highlights: [
      'Zero-downtime domain, DNS & SSL configuration',
      'Malware & security hardening + automated backups',
      'Fast troubleshooting & plugin conflict resolution',
    ],
  },
  {
    id: 'forge-studio',
    name: 'API & Forms',
    slug: 'forge-studio',
    tagline: 'Lead generation, JetFormBuilder & API integrations',
    stack: 'REST APIs · Webhooks · JetFormBuilder · SMTP',
    repo: 'sujon-portfolio.vercel.app',
    summary: 'Connecting websites with CRMs, WhatsApp, payment gateways, and automated lead-generation pipelines.',
    highlights: [
      'Custom lead-capture & booking workflows',
      'Reliable SMTP & webhook delivery',
      'Third-party API & payment gateway integration',
    ],
  },
];
