export interface Project {
  id: number;
  title: string;
  description: string;
  image: string;
  screenshots?: { src: string; label: string; alt: string }[];
  tags: string[];
  demoLink?: string;
  githubLink?: string;
  featured: boolean;
  year: string;
  updatedYear?: string;
  duration: string;
  color: string;
  isHackathonProject?: boolean;
  slug: string;
  detailedDescription: string;
  challenges: string[];
  videoUrl?: string;
  category: "AI" | "Others";
  impact?: {
    kicker: string;
    metric: string;
    metricLabel: string;
    body: string;
  };
}

export const projects: Project[] = [
  {
    id: 1,
    title: "MemContext",
    description:
      "Persistent memory layer for AI. Used by enterprises — one company built their AI support on it, and it now handles 80% of their tickets.",
    image:
      "https://1kf0b6y5pd.ufs.sh/f/whL3sWlbNOAPuFUBv7VILjGC7RxNs1WqaPXeldA0nz3E968k",
    tags: [
      "TypeScript",
      "Hono",
      "Next.js",
      "React",
      "TailwindCSS",
      "Drizzle",
      "Neon",
      "PostgreSQL",
      "MCP",
      "Turborepo",
      "Upstash Redis",
      "OpenRouter",
      "Vercel AI SDK",
    ],
    demoLink: "https://memcontext.in",
    githubLink: "https://github.com/CyberBoyAyush/memcontext",
    featured: true,
    year: "2026",
    duration: "2 Months",
    color: "from-violet-600 to-indigo-600",
    slug: "memcontext",
    detailedDescription:
      "MemContext solves one of the biggest gaps in AI-assisted development: agents lose user preferences, project context, and prior decisions between sessions. I built it as a persistent memory layer that plugs into MCP-compatible tools so assistants can save, retrieve, and evolve context instead of starting from zero every time. The hosted product is designed to be simple to adopt, connect an API key, add the MCP config, and your assistant starts remembering across sessions.\n\nIt is used by enterprises and companies in production — not just as a coding-agent plugin. One company built their AI support on MemContext; that system now handles 80% of their support tickets, powered by the same memory layer.\n\nThe system combines a Hono API, MCP server, Next.js dashboard, public docs, and marketing site inside a Turborepo monorepo. Under the hood it uses hybrid retrieval with vector embeddings and PostgreSQL full-text search, relation-aware memory updates, temporal expiry, feedback-aware ranking, and project-scoped organization. That makes the memory layer useful not only for one agent, but across Claude, Cursor, OpenCode, Codex CLI, Windsurf, custom apps via REST, and production support workloads.",
    challenges: [
      "Combining vector embeddings, PostgreSQL full-text search, and query-variant retrieval into a memory layer that surfaces relevant context instead of noisy matches.",
      "Designing evolving memory flows so entries can be saved, updated, extended, expired, and ranked by feedback without creating duplicate context.",
      "Building MCP-native integrations that work reliably across multiple coding agents, transports, and setup styles.",
      "Structuring a monorepo that shares types cleanly across the API, MCP server, dashboard, docs, and website while keeping deployments independent.",
    ],
    category: "AI",
    impact: {
      kicker: "Used by enterprises & companies",
      metric: "80%",
      metricLabel: "of support tickets handled",
      body: "A company built their AI support on MemContext. It now handles 80% of tickets without a human in the loop — powered by MemContext.",
    },
  },
  {
    id: 2,
    title: "Zenox",
    description:
      "Agent orchestration plugin for OpenCode with specialized subagents, background tasks, and fast multi-agent workflows.",
    image:
      "https://res.cloudinary.com/dyetf2h9n/image/upload/v1768073623/ZENOX_e4boob.png",
    tags: ["TypeScript", "OpenCode", "AI Agents", "MCP", "Bun"],
    demoLink: "https://www.npmjs.com/package/zenox",
    githubLink: "https://github.com/CyberBoyAyush/zenox",
    featured: true,
    year: "2026",
    duration: "5 Days",
    color: "from-cyan-600 to-blue-600",
    slug: "zenox",
    detailedDescription:
      "Zenox extends OpenCode with a team-of-agents model instead of a single monolithic assistant. I designed four specialized agents: Explorer for codebase search, Librarian for external docs and examples, Oracle for strategy and reviews, and UI Planner for frontend work. The goal was to make agent delegation feel fast, practical, and built for real engineering workflows.\n\nThe plugin adds background task execution, keyword-triggered deep research modes, configurable reasoning profiles, and bundled MCP support for Exa, GitHub search, and sequential thinking. It turns OpenCode into a more scalable orchestration environment where agents can research and act in parallel instead of serially.",
    challenges: [
      "Designing delegation rules that route work to the right agent without making the system feel unpredictable.",
      "Implementing background execution and result retrieval so independent research can run in parallel and still surface coherently.",
      "Balancing aggressive automation with clear developer control over when agents should search, review, or escalate.",
      "Integrating multiple MCP tools into one plugin while keeping prompts, modes, and output quality consistent.",
    ],
    category: "AI",
  },
  {
    id: 3,
    title: "Plnr",
    description:
      "AI planning and security CLI for codebases that turns architecture context into concrete implementation plans.",
    image:
      "https://1kf0b6y5pd.ufs.sh/f/whL3sWlbNOAPipbvM9fLSeCsIaE1NktK9ur3Tyv6x4QMqg8z",
    tags: ["TypeScript", "OpenRouter", "Node.js", "MCP", "Exa AI"],
    demoLink: "https://www.npmjs.com/package/plnr",
    githubLink: "https://github.com/CyberBoyAyush/plnr",
    featured: true,
    year: "2025",
    duration: "7 Days",
    color: "from-indigo-600 to-purple-600",
    slug: "plnr",
    detailedDescription:
      "Plnr is a CLI built for the phase before implementation starts: understanding the codebase, mapping the architecture, and turning ambiguity into an actionable plan. It inspects frameworks, dependencies, code patterns, and security risks, then combines that context with modern LLMs to produce implementation guidance that is grounded in the repo instead of generic advice.\n\nI also built dedicated planning, chat, and security flows so it can answer architecture questions, generate step-by-step execution plans, and run OWASP-style audits from the terminal. The project is especially strong for backend-heavy repositories where context gathering and risk reduction matter before code gets written.",
    challenges: [
      "Fitting rich codebase context into model windows without losing the signals that matter for planning.",
      "Building prompt flows that can switch between chat, planning, and security review while still staying context-aware.",
      "Integrating live docs and web search through MCP so generated plans are based on current library behavior.",
      "Designing a CLI UX that feels fast and readable even when analysis spans many files and multiple reasoning steps.",
    ],
    category: "AI",
    videoUrl: "https://www.youtube.com/embed/8VMi3AoLEz4?si=b5JoXW31UPcFPfLj",
  },
  {
    id: 4,
    title: "CappyChat",
    description:
      "Production AI chat workspace with multi-model routing, realtime sync, tool calling, and a local-first UX.",
    image:
      "https://res.cloudinary.com/dyetf2h9n/image/upload/v1759138327/AV_1_zztl3w.png",
    tags: [
      "Next.js",
      "TypeScript",
      "Appwrite",
      "OpenRouter",
      "Zustand",
      "Upstash Redis",
      "TailwindCSS",
    ],
    demoLink: "https://cappychat.com",
    githubLink: "https://github.com/cyberboyayush/CappyChat",
    featured: true,
    year: "2025",
    duration: "15 Days",
    color: "from-indigo-600 to-purple-600",
    slug: "cappychat",
    detailedDescription:
      "CappyChat is my take on a serious AI chat product, not just a thin wrapper over one model. It supports 30+ models, realtime sync, a local-first architecture, voice input, file uploads, image generation, and collaborative workflows. The product is optimized around responsiveness so users can switch models, recover prior context, and keep working without the interface feeling slow or fragile.\n\nThe later versions pushed the system much further with plan mode, AI artifacts, model-driven tool calling, web search, logging, and production hardening. That meant solving not only for prompt quality but also for rate limits, synchronization, bundle size, state management, and the UX details required to make a real AI application feel fast in everyday use.",
    challenges: [
      "Building a local-first chat experience that stays responsive while still syncing reliably across devices through Appwrite Realtime.",
      "Supporting many model providers and capabilities without turning the interface into configuration overload.",
      "Adding tool calling, artifacts, and web search in a way that keeps responses useful instead of noisy.",
      "Hardening the product for production with logging, rate limiting, and performance work across a rapidly evolving feature set.",
    ],
    videoUrl: "https://www.youtube.com/embed/vP5HSx9GxjI?si=SwFiZUV4No-Ji8pV",
    category: "AI",
  },
  {
    id: 5,
    title: "BucketBuddy",
    description:
      "Browse, preview and share files across Amazon S3, Cloudflare R2 and other S3-compatible buckets in one file manager.",
    image: "https://aysh.me/images/work/bucket-buddy-share.jpg?v=0cbccf2c",
    updatedYear: "2026",
    screenshots: [
      {
        src: "/images/work/bucket-buddy.webp?v=946902e2",
        label: "Overview",
        alt: "BucketBuddy homepage with an image preview beside a list of files.",
      },
      {
        src: "/images/work/bucket-buddy-files.webp?v=1da98946",
        label: "File browser",
        alt: "Studio assets in list view with folders, file sizes and last modified dates.",
      },
      {
        src: "/images/work/bucket-buddy-grid.webp?v=6a336586",
        label: "Grid view",
        alt: "The same bucket in grid view with thumbnails for images and icons for other file types.",
      },
      {
        src: "/images/work/bucket-buddy-buckets.webp?v=6315899c",
        label: "All buckets",
        alt: "Searchable list of connected buckets showing providers, regions and members.",
      },
    ],
    tags: ["Next.js", "Prisma", "Postgres", "AWS SDK", "TailwindCSS", "Better Auth"],
    demoLink: "https://bucketbuddy.aysh.me/",
    githubLink: "https://github.com/cyberboyayush/bucketbuddy",
    featured: true,
    year: "2025",
    duration: "7 Days",
    color: "from-indigo-600 to-purple-600",
    slug: "bucket-buddy",
    detailedDescription:
      "I built BucketBuddy so I could work with files on Amazon S3 and Cloudflare R2 without switching between cloud consoles. A searchable overview shows each bucket’s provider and region, so it’s easy to check where an upload will land.\n\nInside a bucket, the list view makes it easy to compare file sizes and modification dates. Switch to the grid to find an image by sight, preview it and share a link.",
    challenges: [
      "Handling cloud credentials securely while still making multi-provider setup approachable for non-expert users.",
      "Designing file operations, previews, and bulk actions for large object stores without making the UI feel bloated.",
      "Normalizing provider-specific behavior across AWS S3 and S3-compatible services.",
      "Keeping uploads, browsing, and search responsive while working through remote storage APIs.",
    ],
    category: "Others",
  },
  {
    id: 6,
    title: "TuduAI",
    description:
      "Write a task in plain English. TuduAI picks out the deadline and urgency, then organizes your board by date or priority.",
    image: "https://aysh.me/images/work/tuduai-share.jpg?v=dcdda827",
    updatedYear: "2026",
    screenshots: [
      {
        src: "/images/work/tuduai.webp?v=1ea12670",
        label: "Task entry",
        alt: "TuduAI highlights the task, deadline and urgency in a sentence about sending a deck to Priya.",
      },
      {
        src: "/images/work/tuduai-priority.webp?v=a2527daa",
        label: "By priority",
        alt: "Seven tasks grouped into high, medium and low priority columns in light mode.",
      },
      {
        src: "/images/work/tuduai-tasks.webp?v=3f71308d",
        label: "By date",
        alt: "Dark task board with columns for today and overdue tasks, the next seven days and upcoming work.",
      },
      {
        src: "/images/work/tuduai-insights.webp?v=0a0cdaaf",
        label: "Weekly insights",
        alt: "Weekly report showing the completion rate and a breakdown of completed, overdue and open tasks.",
      },
    ],
    tags: [
      "React",
      "JavaScript",
      "TailwindCSS",
      "Appwrite",
      "OpenAI API",
      "Express",
    ],
    demoLink: "https://tuduai.aysh.me/",
    githubLink: "https://github.com/cyberboyayush/tuduai",
    featured: true,
    year: "2025",
    duration: "15 Days",
    color: "from-indigo-600 to-purple-600",
    slug: "tuduai",
    detailedDescription:
      "Type “Send the deck to Priya on Friday at 3pm, urgent” and TuduAI separates the task from its deadline and priority. If a detail is missing, the composer asks for it. You can switch between date and priority views without maintaining two lists.\n\nI used Appwrite for sign-in and shared workspaces. Teammates can comment on a task, set reminders and check the weekly report to see what’s still open.",
    challenges: [
      "Making natural-language task creation reliable enough to be useful in real planning, not just in demos.",
      "Designing collaboration flows on top of Appwrite without slowing down the core single-user experience.",
      "Balancing a minimal interface with enough structure for deadlines, comments, and workspace membership.",
      "Handling fuzzy date and intent parsing from natural language without creating confusing task output.",
    ],
    category: "AI",
  },
  {
    id: 7,
    title: "QuickBang",
    description: "Type “!gh vite” in the address bar to search GitHub for Vite. Choose from 13,000+ shortcuts or add your own.",
    image: "https://aysh.me/images/work/quickbang-share.jpg?v=9e4257584428",
    updatedYear: "2026",
    screenshots: [
      {
        src: "/images/work/quickbang.webp?v=ef3cdc1f",
        label: "Search",
        alt: "QuickBang search box, popular shortcuts and browser setup beside an orange exclamation key.",
      },
      {
        src: "/images/work/quickbang-directory.webp?v=0e46aba4",
        label: "Bang directory",
        alt: "Searchable directory of 13,569 shortcuts with site names, domains and bang codes.",
      },
      {
        src: "/images/work/quickbang-custom.webp?v=117afab1",
        label: "Custom bangs",
        alt: "Shortcut editor beside saved searches for MDN, npm and DEV Community.",
      },
      {
        src: "/images/work/quickbang-dark.webp?v=7fc2f14b",
        label: "Dark mode",
        alt: "QuickBang search and browser setup in the dark theme.",
      },
    ],
    tags: ["TypeScript", "Vite", "PWA"],
    demoLink: "https://quickbang.aysh.me/",
    githubLink: "https://github.com/cyberboyayush/quickbang",
    featured: false,
    year: "2025",
    duration: "5 Days",
    color: "from-indigo-600 to-purple-600",
    slug: "quickbang",
    detailedDescription:
      "QuickBang works as a browser search engine. A short code called a bang tells it where to send your query. Swap !gh for !yt to look up the same topic on YouTube, or leave off the shortcut to use your default search engine.\n\nI built a searchable directory around DuckDuckGo’s bangs. Pick a site to try its shortcut, or save a custom one for a tool you use every day. Custom shortcuts stay in your browser and take precedence over built-in ones.",
    challenges: [
      "Building shortcut parsing that feels instant and predictable across different query patterns.",
      "Preserving punctuation, spaces and non-English characters when building search URLs.",
      "Handling browser-specific behavior around search engines and search bar integrations.",
      "Keeping custom shortcuts consistent when two tabs edit the same entry.",
    ],
    category: "Others",
  },
  {
    id: 10,
    title: "PortDev",
    description: "Built in early 2025, PortDev helps developers create portfolios with dynamic skill visuals, templates, and real-time content management.",
    image:
      "https://1kf0b6y5pd.ufs.sh/f/whL3sWlbNOAPiVdP9VfLSeCsIaE1NktK9ur3Tyv6x4QMqg8z",
    tags: ["React", "Firebase", "TailwindCSS", "Framer Motion"],
    demoLink: "https://portdevv.vercel.app/",
    githubLink: "https://github.com/cyberboyayush/portdev",
    featured: false,
    year: "2025",
    duration: "1.5 Months",
    color: "from-rose-600 to-pink-600",
    slug: "portdev",
    detailedDescription:
      "PortDev is a portfolio builder made specifically for developers who want something more tailored than generic website builders. It focuses on technical profiles, project showcases, skill sections, and live content management, with a UI designed to help users publish quickly without having to assemble everything from scratch.\n\nOne of the more interesting parts of the product is the dynamic skill visualization and logo fetching flow, which makes technical stacks look richer without burdening users with manual setup for every icon or skill asset.",
    challenges: [
      "Designing templates that feel useful for different developer profiles without becoming too restrictive.",
      "Building dynamic skill and icon presentation so portfolios feel polished with minimal manual input.",
      "Using Firebase for auth, storage, and content sync while keeping the editing flow straightforward.",
      "Balancing visual polish with a fast path to publication for users who just want to get online quickly.",
    ],
    category: "Others",
  },
  {
    id: 11,
    title: "React Portfolio",
    description: "Earlier portfolio built with React, Framer Motion, and custom interaction details for a stronger personal web presence.",
    image:
      "https://1kf0b6y5pd.ufs.sh/f/whL3sWlbNOAPIh52zvSq8BcalUnAK51orufTp2SNkO7GxHzm",
    tags: ["React", "TailwindCSS", "Framer Motion", "Particles.js"],
    demoLink: "https://cyberboyayush.vercel.app/",
    githubLink: "https://github.com/cyberboyayush/React-Portfolio",
    featured: false,
    year: "2024",
    duration: "5 Days",
    color: "from-indigo-600 to-purple-600",
    slug: "react-portfolio",
    detailedDescription:
      "This was my earlier portfolio system built in React to sharpen how I present projects, skills, and experience online. It leaned into motion, scroll-based interactions, dark mode, and custom effects to create a stronger personal brand than a plain static site.\n\nThe project mattered less as a product and more as a proving ground for interaction design, responsive behavior, and the kind of front-end craft that later fed into more polished product work.",
    challenges: [
      "Getting animations, scroll behavior, and visual effects to feel smooth without dragging down performance.",
      "Balancing a visually expressive interface with mobile responsiveness and readability.",
      "Designing a personal site that felt distinctive while still keeping the content easy to scan.",
      "Managing motion-heavy UI choices without turning the portfolio into a distraction from the work itself.",
    ],
    category: "Others",
  },
];

export const getFeaturedProjects = (): Project[] => {
  return projects.filter((project) => project.featured);
};

export const getAllProjects = (): Project[] => {
  return projects;
};

export const getProjectById = (id: number): Project | undefined => {
  return projects.find((project) => project.id === id);
};

export const getProjectBySlug = (slug: string): Project | undefined => {
  return projects.find((project) => project.slug === slug);
};
