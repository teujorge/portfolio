/**
 * Everything about Matheus lives here: the site, the /resume page and the PDF all render from this file.
 * Edit copy here, not in components.
 *
 * It deliberately holds more than any one page shows (exact dates, long and short versions,
 * older roles, schools and projects) so the whole history stays in one place.
 * Use `show` to pick where an entry appears; it defaults to everywhere.
 */

/** A place on the earth. Listed once even when he lived there more than once. */
export type Location = {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
};

/** One period living somewhere, in order. The earth's route follows these. */
export type Stay = {
  /** Location id. */
  place: string;
  /** Year he moved there. */
  year: number;
  /** Year he left, when known. */
  end?: number;
  /** Jobs or schools from that period. Remote jobs attach to where he lived. */
  refs?: { type: "experience" | "education"; id: string }[];
};

/** A stay resolved for the globe: where, when, and what he was doing there. */
export type RouteStop = {
  place: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  year: number;
  /** Companies or schools from that period, e.g. "DTEK.ai, Sharpify (remote)". */
  note?: string;
  /** The last stay, where he lives now. */
  current: boolean;
};

export type Link = {
  label: string;
  href: string;
  /** Kept for the record but not rendered, e.g. a repo that is private now. */
  private?: boolean;
};

export type YearMonth = {
  year: number;
  /** 1 to 12. Leave out when only the year is known. */
  month?: number;
};

/** Where an entry appears. Anything left out counts as true. */
export type Visibility = {
  site?: boolean;
  resume?: boolean;
};

export type Experience = {
  id: string;
  role: string;
  company: string;
  companyUrl?: string;
  /** Where he worked from, as the resume shows it. */
  location: string;
  workMode: "onsite" | "remote";
  /** Where the company is based, when different from location. */
  companyLocation?: string;
  start: YearMonth;
  /** null means current role. */
  end: YearMonth | null;
  /** One line for the site's experience list. */
  summary: string;
  /** Full bullets for the resume. */
  highlights: string[];
  /** Older wording and extra detail, e.g. from the previous site. Not shown anywhere. */
  notes?: string[];
  show?: Visibility;
};

export type Project = {
  id: string;
  name: string;
  /** "Own product", or the company it was built at. */
  context: string;
  stack: string[];
  /** One or two lines. */
  summary: string;
  /** Full description, used on the resume. */
  description: string;
  /** Store pages, repo, site. Empty when not public yet. */
  links: Link[];
  /** When known. */
  start?: YearMonth;
  end?: YearMonth | null;
  show?: Visibility;
};

export type Education = {
  id: string;
  school: string;
  url?: string;
  location: string;
  /** Leave out for schools before university. */
  degree?: string;
  minor?: string;
  start: number;
  end: number;
  description?: string;
  show?: Visibility;
};

export type SkillGroup = {
  id: string;
  label: string;
  /** Full list for the resume. */
  items: string[];
  /** Short list for the site's stack section. */
  summary: string;
  show?: Visibility;
};

/** Short case-study cards for "Selected work". Each one points at the experience or project it comes from. */
export type CaseStudy = {
  id: string;
  title: string;
  kind: string;
  summary: string;
  tags: string[];
  /** Glow color for the card. */
  accent: string;
  /** Makes the whole card a link. */
  href?: string;
  /** Shown in Selected work. Keep it to four. */
  featured: boolean;
  source: { type: "experience"; id: string } | { type: "project"; id: string };
};

/**
 * Another full wording of the resume, aimed at one kind of role. Kept so nothing he wrote is lost
 * and a tailored resume can be built from it later. Not shown anywhere.
 */
export type ResumeVariant = {
  id: string;
  /** Where it came from. */
  source: string;
  title: string;
  summary: string;
  /** Bullets per experience id. Jobs left out use the main highlights. */
  highlights: Record<string, string[]>;
  skills: { label: string; items: string[] }[];
};

export type Profile = {
  name: string;
  title: string;
  location: string;
  email: string;
  links: {
    site: string;
    github: string;
    linkedin: string;
    resume: string;
  };
  /** Long summary, for the resume. */
  summary: string;
  /** One or two lines, for places with little room. */
  summaryShort: string;
  /** Longer personal note in his own words (his LinkedIn About, Nov 2026). Not shown. */
  about: string;
  /** The personal note from the previous site. Not shown. */
  aboutOld: string;
  /** Industries he has shipped in. Not shown yet. */
  industries: string[];
  hero: {
    eyebrow: string[];
    headline: string;
    headlineAccent: string;
    /** Rendered bold in front of the lede. */
    ledeLead: string;
    lede: string;
    /** Optional line under the globe. */
    earthNote?: string;
  };
  contact: {
    headline: string;
    headlineAccent: string;
  };
  lab: {
    headline: string;
    lede: string;
  };
  experience: Experience[];
  projects: Project[];
  education: Education[];
  skills: SkillGroup[];
  /** Order of skill groups in the site's stack section. */
  stackOrder: string[];
  caseStudies: CaseStudy[];
  locations: Location[];
  stays: Stay[];
  /** Other wordings of the resume. Not shown. */
  variants: ResumeVariant[];
};

export const profile = {
  name: "Matheus Jorge",
  title: "Full-Stack Software Engineer, Web and Mobile Apps",
  location: "Clearwater, FL",
  email: "mrljorge@outlook.com",
  links: {
    site: "https://mjorge.me",
    github: "https://github.com/teujorge",
    linkedin: "https://linkedin.com/in/matheus-jorge",
    resume: "/Matheus_Jorge_Resume.pdf",
  },
  summary:
    "Full-stack software engineer with 5+ years of software development experience, including end-to-end ownership of web and mobile applications. Hands-on across TypeScript, React / Next.js, backend services, and databases, with ownership spanning UI/UX, APIs, database migrations, and production delivery. Experienced in payment-disputes software and lean teams, translating business needs into working products while collaborating closely on architecture, scope, and implementation trade-offs.",
  summaryShort:
    "Full-stack engineer with 5+ years building web and mobile apps end to end, from the UI to the APIs, database and release.",
  about:
    "I'm a software engineer who builds mobile and web apps. At Chargebacks911 I work mostly in React and React Native. Right now I'm helping modernize a large legacy PHP/Twig app using React islands, while also building out a shared design system. Before that I owned the React Native app and contributed heavily to the Next.js app for Intelihub, a medical documentation platform used by clinicians, and worked on the merchant portal for managing chargebacks and disputes. Before Chargebacks911 I was at Sharpify, working across the front end and back end of a prediction platform in React, TypeScript, Python and FastAPI. Small team, so I worked pretty closely with the CEO to take it from MVP forward. I worked on FastAPI authentication and implemented client-side encryption so predictions could be verified later without being read or altered before maturity. At DTEK.ai I worked on retail applications and prototypes, including AI product recognition and the web tools behind them. My background is in Mechanical Engineering with a CS minor from UVM, plus about a year and a half at Honeywell as a Test Software Engineer on inertial navigation systems before I moved into product work.",
  aboutOld:
    "Whether I'm designing and building fun games or working on complex web apps, I'm constantly pushing myself to develop my software skills and take on new challenges. I believe that software engineering is more than just a job, it's a passion.",
  industries: ["Healthcare", "Fintech", "Retail"],
  hero: {
    eyebrow: ["Full-stack engineer", "Web, mobile, backend"],
    headline: "I build web and mobile products",
    headlineAccent: "end to end.",
    ledeLead: "Matheus Jorge.",
    lede: "5+ years shipping with TypeScript, React, Next.js and React Native, from the UI down to the APIs, database and deploy. Now at Chargebacks911.",
  },
  contact: {
    headline: "Let's build",
    headlineAccent: "something.",
  },
  lab: {
    headline: "Small things I build for fun.",
    lede: "Boids, Snake, Monty Hall, Sierpinski. This flock is the boids one, running live. Move your cursor through it.",
  },
  experience: [
    {
      id: "chargebacks911",
      role: "Software Engineer",
      company: "Chargebacks911",
      companyUrl: "https://chargebacks911.com",
      location: "Clearwater, FL",
      workMode: "onsite",
      start: { year: 2025, month: 6 },
      end: null,
      summary: "Modernizing a legacy chargebacks app across frontend, backend, APIs and database.",
      highlights: [
        "Modernize CPO, a legacy chargebacks application, owning features across frontend design, backend services, APIs, database changes, and release delivery, while collaborating with the team on technical decisions and sharing implementation knowledge.",
        "Owned Intelihub's React Native (Expo) mobile app as sole developer: user flows, REST API integrations, push notifications (FCM/APNs), Sentry monitoring, and App Store and Google Play releases with frequent EAS builds.",
        "Contributed to Intelihub's Next.js web app, used by clinicians for medical documentation, and its backend services, partnering with the VP/tech lead on UX, API design, and implementation trade-offs.",
        "Built PDSC Academy, a payment-disputes certification platform, end to end with Next.js/TypeScript, Prisma/MySQL on AWS RDS, Cognito authentication, and ECS deployment.",
        "Use AI daily to accelerate debugging, refactoring, and delivery across unfamiliar languages and frameworks, including custom Swift/Kotlin modules for background execution and audio streaming.",
      ],
      notes: [
        "CPO is the Chargebacks911 client portal, a large legacy PHP/Twig app.",
        "Started on the merchant portal, building React workflows for merchants to manage chargebacks and dispute operations.",
        "Then moved to the Intelihub team and took ownership of the Expo mobile app. Its Next.js web app is used by clinicians in a medical documentation workflow.",
        "Now (late 2026): modernizing the legacy PHP/Twig app with React islands, while building out a shared design system.",
        "Works mostly in React and React Native.",
        "Drives frontend architecture, UX decisions, API integrations and release readiness across mobile and web, partnering closely with the tech lead.",
        "Adds native Swift and Kotlin code only when platform edge cases need it.",
      ],
    },
    {
      id: "sharpify",
      role: "Software Developer",
      company: "Sharpify",
      companyUrl: "https://sharpify.ai",
      location: "Remote",
      workMode: "remote",
      companyLocation: "Potomac, MD",
      start: { year: 2024, month: 7 },
      end: { year: 2025, month: 6 },
      summary: "Led full-stack development of a secure prediction platform with the CEO.",
      highlights: [
        "Led full-stack development for a secure prediction platform, building the React/TypeScript frontend and contributing Python/FastAPI backend services.",
        "Implemented authentication, encryption, and hashing to protect user data and predictions, collaborating directly with the CEO on MVP scope and delivery.",
        "Reduced frontend load times by roughly 70% through architecture and performance optimization, improving responsiveness for end users.",
      ],
      notes: [
        "Small Agile team. Worked closely with the CEO to define the MVP roadmap and take it from MVP forward.",
        "Worked on FastAPI authentication.",
        "Implemented client-side encryption so predictions could be verified later without being read or altered before maturity.",
      ],
    },
    {
      id: "dtek",
      role: "Frontend Developer",
      company: "DTEK.ai",
      companyUrl: "https://dtek.ai",
      location: "Remote",
      workMode: "remote",
      companyLocation: "Dubai, UAE",
      start: { year: 2023, month: 4 },
      end: { year: 2024, month: 7 },
      summary: "Admin tools, kiosk and AI shopping-assistant experiences for retail.",
      highlights: [
        "Built React and Next.js admin tools for retail operations, including product management, payments, tenants, and AI-training workflows.",
        "Developed customer-facing kiosk and AI shopping-assistant experiences for product recognition and retail discovery.",
        "Led rapid R&D prototyping, turning stakeholder feedback into polished, iterative product improvements.",
      ],
      notes: [
        "Built a web dashboard that made inventory management much faster for Zid store owners.",
        "Led development and deployment of Co Pilot, a web platform that connects people with freelance professionals.",
        "Worked on Dtek Swift, the AI and computer-vision checkout product.",
        "Built Flutter kiosk experiences and admin workflows for grocery retail.",
        "Built web tools for products, tenants, sales and AI-training workflows.",
        "Built an AI shopping assistant for product discovery, recipes and shopping lists.",
        "Built dashboards for inventory and product management.",
        "The SWIFT kiosk app is an AI-driven product recognition system that speeds up shopping.",
        "Designed and deployed BackPortal, the web app for managing retail operations, products and payments.",
        "Led rapid prototyping of R&D projects in React and Next.js, refining them with user feedback.",
        "Standardized IDE extensions and added spell checkers and formatters to the codebase for a better developer experience.",
      ],
    },
    {
      id: "honeywell",
      role: "Test Software Engineer",
      company: "Honeywell Aerospace",
      companyUrl: "https://aerospace.honeywell.com",
      location: "Clearwater, FL",
      workMode: "onsite",
      start: { year: 2020, month: 10 },
      end: { year: 2022, month: 3 },
      summary: "Modernized aerospace test software used on the factory floor.",
      highlights: [
        "Modernized aerospace test software with clearer operator interfaces, automated alerts, digital logging, and production bug fixes in collaboration with technicians and engineers.",
      ],
      notes: [
        "Coded and tested software changes from design specs, cutting testing time per unit by 5%.",
        "Maintained and updated factory equipment, cutting equipment downtime by about 10%.",
        "The products under test were inertial navigation systems, tested to aerospace safety standards.",
        "Modernized the test platform software, making test workflows about 15% more efficient.",
        "Worked with cross-functional teams to find and fix critical bugs.",
      ],
    },
    {
      id: "bendixking",
      role: "Systems Engineer Intern",
      company: "BendixKing",
      companyUrl: "https://www.bendixking.com",
      location: "Albuquerque, NM",
      workMode: "onsite",
      start: { year: 2019 },
      end: { year: 2019 },
      summary: "Integration testing for avionics software builds.",
      highlights: [
        "Developed and executed integration test plans for iterative software builds, reducing software defects by about 15%.",
        "Programmed automated test processes, improving testing rigor and efficiency by about 20%.",
      ],
      show: { site: false, resume: false },
    },
    {
      id: "uvm-fablab",
      role: "Fabrication Laboratory Tech",
      company: "University of Vermont",
      companyUrl: "https://www.uvm.edu",
      location: "Burlington, VT",
      workMode: "onsite",
      start: { year: 2018 },
      end: { year: 2020 },
      summary: "Part-time lab tech helping students build their projects.",
      highlights: [
        "Assisted student projects with 3D printers, 3D scanners, the laser cutter and soldering tools.",
        "Maintained the equipment used in the lab.",
      ],
      notes: ["Part-time, while studying."],
      show: { site: false, resume: false },
    },
  ],
  projects: [
    {
      id: "nofii",
      name: "Nofii",
      context: "Own product",
      stack: ["Expo", "React Native", "Next.js", "Prisma", "PostgreSQL"],
      summary: "Inventory operations app on the App Store and Google Play, built and published alone.",
      description:
        "Built and published a cross-platform inventory-operations product end to end: Expo/React Native app, Next.js admin tooling, backend, PostgreSQL database, and marketing site. Live on the App Store and Google Play, covering stock verification, XML receipt workflows, discrepancy tracking, and PostHog product analytics.",
      links: [
        { label: "about.nofii.app", href: "https://about.nofii.app" },
        { label: "App Store", href: "https://apps.apple.com/br/app/nofii/id6743251151" },
        { label: "Google Play", href: "https://play.google.com/store/apps/details?id=app.nofii" },
      ],
    },
    {
      id: "moviematter",
      name: "MovieMatter",
      context: "Own product",
      stack: ["Flutter", "Dart", "TMDb API"],
      summary: "Movie and TV discovery app on iOS and Android.",
      description:
        "Cross-platform mobile app published on iOS and Android with media recommendations, filtering, watchlists, and personalized discovery.",
      links: [
        { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.mjorge.MovieMatter" },
        { label: "App Store", href: "https://apps.apple.com/br/app/moviematter/id1631748579" },
        { label: "GitHub", href: "https://github.com/teujorge/MovieMatter", private: true },
      ],
    },
    {
      id: "pollist",
      name: "Pollist",
      context: "Own product",
      stack: ["Next.js", "React", "Supabase", "Clerk"],
      summary: "Social app for creating, sharing and voting on polls.",
      description:
        "Social app built around polls: create, share and vote on any topic, with an endless feed, live results, comments, likes, follows and notifications. Profiles show created polls and voting history, with private votes for sensitive topics.",
      links: [
        { label: "Website", href: "https://pollist.org" },
        { label: "GitHub", href: "https://github.com/teujorge/pollist" },
      ],
      show: { site: false, resume: false },
    },
    {
      id: "dtek-swift",
      name: "Dtek Swift",
      context: "DTEK.ai",
      stack: ["Flutter", "Firebase"],
      summary: "AI and computer-vision checkout for retail stores.",
      description:
        "Retail checkout product that uses AI, computer vision and analytics to cut waiting times, catch stock problems and give store owners insight into their operations. Plug-and-play setup so stores keep running while it goes in.",
      links: [{ label: "Website", href: "https://dtek.ai" }],
      start: { year: 2023 },
      end: { year: 2024 },
      show: { site: false, resume: false },
    },
    {
      id: "co-pilot",
      name: "Co Pilot",
      context: "DTEK.ai",
      stack: [],
      summary: "Web platform that connects people with freelance professionals.",
      description: "Led the development and deployment of Co Pilot, a web platform that connects people with freelance professionals.",
      links: [],
      start: { year: 2023 },
      end: { year: 2024 },
      show: { site: false, resume: false },
    },
    {
      id: "zid-dashboard",
      name: "Zid inventory dashboard",
      context: "DTEK.ai",
      stack: [],
      summary: "Web dashboard that made editing products much faster for Zid store owners.",
      description:
        "Built a web dashboard for Zid store owners that streamlined inventory management and made editing products much faster.",
      links: [],
      start: { year: 2023 },
      end: { year: 2024 },
      show: { site: false, resume: false },
    },
  ],
  education: [
    {
      id: "uvm",
      school: "University of Vermont",
      url: "https://www.uvm.edu",
      location: "Burlington, VT",
      degree: "BS Mechanical Engineering",
      minor: "Computer Science",
      start: 2016,
      end: 2020,
      description:
        "Hands-on engineering program. Worked in the university's fabrication lab, and spent the rest of the time skiing and hiking.",
    },
    {
      id: "asf",
      school: "American School Foundation",
      url: "https://www.asf.edu.mx",
      location: "Mexico City, Mexico",
      start: 2015,
      end: 2016,
      description: "Last year of high school.",
      show: { site: false, resume: false },
    },
    {
      id: "acs",
      school: "American Community School",
      url: "https://www.acs.sch.ae",
      location: "Abu Dhabi, UAE",
      start: 2008,
      end: 2015,
      description: "Middle and high school.",
      show: { site: false, resume: false },
    },
  ],
  skills: [
    {
      id: "backend",
      label: "Backend and data",
      items: ["TypeScript", "Node.js", "REST APIs", "Python", "FastAPI", "Prisma", "MySQL", "PostgreSQL"],
      summary: "REST APIs, Python, FastAPI, Prisma, PostgreSQL, MySQL",
    },
    {
      id: "frontend",
      label: "Frontend",
      items: ["React", "Next.js", "JavaScript", "HTML", "CSS", "Tailwind CSS", "UI/UX"],
      summary: "React, Next.js, TypeScript, Tailwind CSS",
    },
    {
      id: "cloud",
      label: "Cloud and delivery",
      items: ["AWS (RDS, ECS, Cognito)", "Docker", "CI/CD", "GitHub", "Authentication and Security", "Sentry"],
      summary: "AWS (RDS, ECS, Cognito), Docker, CI/CD, Sentry",
    },
    {
      id: "mobile",
      label: "Mobile",
      items: [
        "React Native",
        "Expo",
        "EAS Build",
        "iOS and Android",
        "App Store and Google Play publishing",
        "Push Notifications (FCM/APNs)",
        "Native Modules (Swift/Kotlin)",
      ],
      summary: "React Native, Expo, EAS Build, Swift and Kotlin modules",
    },
    {
      id: "older",
      label: "Earlier work",
      items: ["Flutter", "Dart", "Firebase"],
      summary: "Flutter, Dart, Firebase",
      show: { site: false, resume: false },
    },
  ],
  stackOrder: ["frontend", "backend", "mobile", "cloud"],
  caseStudies: [
    {
      id: "nofii",
      title: "Nofii",
      kind: "Own product · App Store + Google Play",
      summary:
        "Inventory operations app I built and published alone: mobile app, admin tooling, backend, database and marketing site.",
      tags: ["Expo", "React Native", "Next.js", "Prisma", "PostgreSQL"],
      accent: "#8b6cff",
      featured: true,
      href: "https://about.nofii.app",
      source: { type: "project", id: "nofii" },
    },
    {
      id: "cpo",
      title: "Client portal (CPO)",
      kind: "Chargebacks911 · Legacy modernization",
      summary:
        "Modernizing the legacy portal merchants use to manage chargebacks and disputes, with React islands and a shared design system. I own features from the UI through the APIs and database to release.",
      tags: ["React", "PHP / Twig", "Design system", "APIs"],
      accent: "#ff7a4d",
      featured: true,
      source: { type: "experience", id: "chargebacks911" },
    },
    {
      id: "intelihub",
      title: "Intelihub",
      kind: "Chargebacks911 · Mobile owner",
      summary:
        "Owned the iOS and Android app, including custom Swift and Kotlin modules for background work and audio streaming.",
      tags: ["React Native", "Expo", "Swift", "Kotlin"],
      accent: "#21c6c0",
      featured: true,
      source: { type: "experience", id: "chargebacks911" },
    },
    {
      id: "sharpify",
      title: "Prediction platform",
      kind: "Sharpify · Full-stack lead",
      summary: "Built the frontend and backend services with encryption and hashing. Cut frontend load time by about 70%.",
      tags: ["React", "TypeScript", "Python", "FastAPI"],
      accent: "#e84b9c",
      featured: true,
      source: { type: "experience", id: "sharpify" },
    },
    {
      id: "pdsc-academy",
      title: "PDSC Academy",
      kind: "Chargebacks911 · Built end to end",
      summary: "Took it from nothing to production: app, data model, auth and deployment on AWS.",
      tags: ["Next.js", "TypeScript", "MySQL / RDS", "Cognito", "ECS"],
      accent: "#ff7a4d",
      featured: false,
      source: { type: "experience", id: "chargebacks911" },
    },
  ],
  locations: [
    { id: "san-diego", name: "San Diego", country: "USA", lat: 32.72, lon: -117.16 },
    { id: "salvador", name: "Salvador", country: "Brazil", lat: -12.97, lon: -38.5 },
    { id: "bogota", name: "Bogotá", country: "Colombia", lat: 4.71, lon: -74.07 },
    { id: "quito", name: "Quito", country: "Ecuador", lat: -0.18, lon: -78.47 },
    { id: "abu-dhabi", name: "Abu Dhabi", country: "UAE", lat: 24.45, lon: 54.38 },
    { id: "mexico-city", name: "Mexico City", country: "Mexico", lat: 19.43, lon: -99.13 },
    { id: "boston", name: "Boston", country: "USA", lat: 42.36, lon: -71.06 },
    { id: "burlington", name: "Burlington", country: "USA", lat: 44.48, lon: -73.21 },
    { id: "albuquerque", name: "Albuquerque", country: "USA", lat: 35.08, lon: -106.65 },
    { id: "clearwater", name: "Clearwater", country: "USA", lat: 27.97, lon: -82.8 },
  ],
  stays: [
    { place: "san-diego", year: 1997, end: 1999 },
    { place: "salvador", year: 1999, end: 2000 },
    { place: "bogota", year: 2000, end: 2004 },
    { place: "quito", year: 2004, end: 2008 },
    { place: "abu-dhabi", year: 2008, end: 2015, refs: [{ type: "education", id: "acs" }] },
    { place: "mexico-city", year: 2015, end: 2016, refs: [{ type: "education", id: "asf" }] },
    { place: "boston", year: 2016, end: 2017 },
    { place: "burlington", year: 2017, end: 2020, refs: [{ type: "education", id: "uvm" }] },
    { place: "albuquerque", year: 2019, end: 2019, refs: [{ type: "experience", id: "bendixking" }] },
    { place: "clearwater", year: 2020, end: 2022, refs: [{ type: "experience", id: "honeywell" }] },
    {
      place: "salvador",
      year: 2022,
      end: 2025,
      refs: [
        { type: "experience", id: "dtek" },
        { type: "experience", id: "sharpify" },
      ],
    },
    { place: "clearwater", year: 2025, refs: [{ type: "experience", id: "chargebacks911" }] },
  ],
  variants: [
    {
      id: "mobile",
      source: "Mobile-focused resume from June 2026 (written before the CPO work, so it has no CPO bullet).",
      title: "Full-Stack Engineer · React Native & Expo · Mobile + Web",
      summary:
        "Frontend-leaning full-stack engineer with 4+ years building cross-platform mobile and web products end to end. Strongest in React Native / Expo on mobile and React / Next.js on the web, all in TypeScript, with hands-on REST API integration, authentication, and AWS-backed backend work. Comfortable taking sole ownership of an app, shipping and maintaining it on the Apple App Store and Google Play, and turning lean-team ambiguity into polished, reliable releases.",
      highlights: {
        chargebacks911: [
          "Sole developer of the React Native (Expo) mobile app within the Intelihub platform, building user flows, REST API integrations, push notifications (FCM/APNs), Sentry monitoring, and cross-platform debugging across iOS and Android.",
          "Partner with the VP/tech lead across the mobile app, the Next.js web app clinicians use for medical documentation, and backend services, contributing to UX, API design, implementation trade-offs, and release readiness in a lean product team.",
          "Built PDSC Academy, a payment-disputes certification platform, as solo full-stack developer with Next.js and TypeScript, Prisma ORM, MySQL on AWS RDS, Cognito authentication, and ECS-hosted deployment.",
          "Support App Store and Google Play release readiness with frequent EAS builds, writing custom native Swift and Kotlin modules for background execution and audio streaming where Expo's JS layer fell short, and using AI tooling daily for debugging, refactoring, and cross-stack delivery.",
        ],
      },
      skills: [
        {
          label: "Mobile",
          items: [
            "React Native",
            "Expo",
            "EAS Build",
            "iOS & Android",
            "App Store & Google Play publishing",
            "Push Notifications (FCM/APNs)",
            "Native Modules (Swift/Kotlin)",
          ],
        },
        {
          label: "Frontend",
          items: ["TypeScript", "JavaScript", "React", "Next.js", "HTML", "CSS", "Tailwind CSS", "UI/UX"],
        },
        { label: "Backend", items: ["Node.js", "REST APIs", "Python", "FastAPI", "Prisma", "MySQL", "PostgreSQL"] },
        {
          label: "Cloud & Tooling",
          items: [
            "AWS (RDS, ECS, Cognito)",
            "Docker",
            "GitHub",
            "CI/CD",
            "Authentication & Security",
            "Agile/Scrum",
            "AI-assisted development",
          ],
        },
      ],
    },
  ],
} satisfies Profile;

/** Entries meant for the site. */
export function onSite<T extends { show?: Visibility }>(items: T[]): T[] {
  return items.filter((i) => i.show?.site !== false);
}

/** Entries meant for the resume. */
export function onResume<T extends { show?: Visibility }>(items: T[]): T[] {
  return items.filter((i) => i.show?.resume !== false);
}

/** Resolves stays into ordered stops for the globe. Unknown place ids are skipped. */
export function routeStops(p: Pick<Profile, "locations" | "stays" | "experience" | "education">): RouteStop[] {
  const stops: RouteStop[] = [];
  p.stays.forEach((stay, i) => {
    const loc = p.locations.find((l) => l.id === stay.place);
    if (!loc) return;
    const linked = (stay.refs ?? []).flatMap((ref) => {
      if (ref.type === "education") {
        const school = p.education.find((e) => e.id === ref.id);
        return school ? [{ name: school.school, remote: false }] : [];
      }
      const job = p.experience.find((e) => e.id === ref.id);
      return job ? [{ name: job.company, remote: job.workMode === "remote" }] : [];
    });
    const allRemote = linked.length > 0 && linked.every((l) => l.remote);
    const note = !linked.length
      ? undefined
      : allRemote
        ? `${linked.map((l) => l.name).join(", ")} (remote)`
        : linked.map((l) => (l.remote ? `${l.name} (remote)` : l.name)).join(", ");
    stops.push({
      place: loc.id,
      name: loc.name,
      country: loc.country,
      lat: loc.lat,
      lon: loc.lon,
      year: stay.year,
      note,
      current: i === p.stays.length - 1,
    });
  });
  return stops;
}

/** stopLabel split into pieces, so the globe caption can animate only the piece that changes. */
export function stopLabelParts(stop: RouteStop): string[] {
  return [stop.current ? "Now" : String(stop.year), " · ", `${stop.name}, ${stop.country}`];
}

/** "1997 · San Diego, USA", or "Now · Clearwater, USA" for where he lives today. */
export function stopLabel(stop: RouteStop): string {
  return stopLabelParts(stop).join("");
}

/** placesSummary split into pieces (numbers and words apart), for the same reason. */
export function placesSummaryParts(stops: RouteStop[]): string[] {
  const places = new Set(stops.map((s) => s.place)).size;
  const countries = new Set(stops.map((s) => s.country)).size;
  return [String(places), places === 1 ? " city, " : " cities, ", String(countries), countries === 1 ? " country." : " countries."];
}

/** "10 cities, 6 countries." counted from unique places. */
export function placesSummary(stops: RouteStop[]): string {
  return placesSummaryParts(stops).join("");
}

/** "2025 – now", "2024 – 2025", or "2020" when it starts and ends the same year. */
export function yearRange(start: YearMonth, end: YearMonth | null): string {
  if (!end) return `${start.year} – now`;
  if (end.year === start.year) return `${start.year}`;
  return `${start.year} – ${end.year}`;
}

/** Links a visitor can open (drops private ones). */
export function publicLinks(links: Link[]): Link[] {
  return links.filter((l) => !l.private);
}

/** Strips the protocol for display, e.g. "github.com/teujorge". */
export function displayUrl(href: string): string {
  return href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/** Skill groups in the order the site's stack section shows them. */
export function stackGroups(p: Pick<Profile, "skills" | "stackOrder">): SkillGroup[] {
  return p.stackOrder
    .map((id) => p.skills.find((s) => s.id === id))
    .filter((s): s is SkillGroup => s !== undefined);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Jun 2025", or "2019" when the month is unknown. */
export function monthYear(date: YearMonth): string {
  return date.month ? `${MONTHS[date.month - 1]} ${date.year}` : `${date.year}`;
}

/** "Jun 2025 – Present" or "Jul 2024 – Jun 2025", for the resume. */
export function monthRange(start: YearMonth, end: YearMonth | null): string {
  return `${monthYear(start)} – ${end ? monthYear(end) : "Present"}`;
}
