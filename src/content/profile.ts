/**
 * Everything the site says about Matheus lives here.
 * Sections and the resume page render from this object, so edit copy here, not in components.
 */

export type City = {
  name: string;
  country: string;
  /** Year he moved there. */
  year: number;
  lat: number;
  lon: number;
};

export type Link = {
  label: string;
  href: string;
};

export type YearMonth = {
  year: number;
  /** 1 to 12 */
  month: number;
};

export type Experience = {
  id: string;
  role: string;
  company: string;
  location: string;
  start: YearMonth;
  /** null means current role. */
  end: YearMonth | null;
  /** One line for the site's experience list. */
  summary: string;
  /** Full bullets for the resume. */
  highlights: string[];
};

export type Project = {
  id: string;
  name: string;
  stack: string[];
  description: string;
  /** Store pages, repo, site. Empty when not public yet. */
  links: Link[];
};

export type Education = {
  school: string;
  location: string;
  degree: string;
  minor?: string;
  year: number;
};

export type SkillGroup = {
  id: string;
  label: string;
  /** Full list for the resume. */
  items: string[];
  /** Short list for the site's stack section. */
  summary: string;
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
  source: { type: "experience"; id: string } | { type: "project"; id: string };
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
  summary: string;
  hero: {
    eyebrow: string[];
    headline: string;
    headlineAccent: string;
    /** Rendered bold in front of the lede. */
    ledeLead: string;
    lede: string;
    earthNote: string;
  };
  contact: {
    headline: string;
    headlineAccent: string;
  };
  lab: {
    headline: string;
    lede: string;
  };
  /** Copy for the "Where I've lived" section, shown when the earth is not in the hero. */
  places: {
    label: string;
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
  cities: City[];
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
    "Full-stack software engineer with 4+ years of software development experience, including end-to-end ownership of web and mobile applications. Hands-on across TypeScript, React / Next.js, backend services, and databases, with ownership spanning UI/UX, APIs, database migrations, and production delivery. Experienced in payment-disputes software and lean teams, translating business needs into working products while collaborating closely on architecture, scope, and implementation trade-offs.",
  hero: {
    eyebrow: ["Full-stack engineer", "Web, mobile, backend"],
    headline: "I build web and mobile products",
    headlineAccent: "end to end.",
    ledeLead: "Matheus Jorge.",
    lede: "4+ years shipping with TypeScript, React, Next.js and React Native, from the UI down to the APIs, database and deploy. Now at Chargebacks911.",
    earthNote: "Works across any US time zone.",
  },
  contact: {
    headline: "Let's build",
    headlineAccent: "something.",
  },
  lab: {
    headline: "Small things I build for fun.",
    lede: "Boids, Snake, Monty Hall, Sierpinski. This flock is the boids one, running live. Move your cursor through it.",
  },
  places: {
    label: "Where I've lived",
    headline: "Grew up moving around.",
    lede: "The Americas, the Middle East and back. Drag the globe to spin it.",
  },
  experience: [
    {
      id: "chargebacks911",
      role: "Software Engineer",
      company: "Chargebacks911",
      location: "Clearwater, FL",
      start: { year: 2025, month: 6 },
      end: null,
      summary: "Modernizing a legacy chargebacks app across frontend, backend, APIs and database.",
      highlights: [
        "Modernize CPO, a legacy chargebacks application, owning features across frontend design, backend services, APIs, database changes, and release delivery, while collaborating with the team on technical decisions and sharing implementation knowledge.",
        "Owned Intelihub's React Native (Expo) mobile app and contributed to its Next.js web app and backend services, partnering with the VP/tech lead on UX, API design, implementation trade-offs, and production releases across web, iOS, and Android.",
        "Built PDSC Academy end to end with Next.js/TypeScript, Prisma/MySQL on AWS RDS, Cognito authentication, and ECS deployment.",
        "Use AI daily to accelerate debugging, refactoring, and delivery across unfamiliar languages and frameworks, including custom Swift/Kotlin modules for background execution and audio streaming.",
      ],
    },
    {
      id: "sharpify",
      role: "Software Developer",
      company: "Sharpify",
      location: "Remote",
      start: { year: 2024, month: 7 },
      end: { year: 2025, month: 6 },
      summary: "Led full-stack development of a secure prediction platform with the CEO.",
      highlights: [
        "Led full-stack development for a secure prediction platform, building the React/TypeScript frontend and contributing Python/FastAPI backend services.",
        "Implemented authentication, encryption, and hashing to protect user data and predictions, collaborating directly with the CEO on MVP scope and delivery.",
        "Reduced frontend load times by roughly 70% through architecture and performance optimization, improving responsiveness for end users.",
      ],
    },
    {
      id: "dtek",
      role: "Frontend Developer",
      company: "DTEK.ai",
      location: "Remote",
      start: { year: 2023, month: 4 },
      end: { year: 2024, month: 7 },
      summary: "Admin tools, kiosk and AI shopping-assistant experiences for retail.",
      highlights: [
        "Built React and Next.js admin tools for retail operations, including product management, payments, tenants, and AI-training workflows.",
        "Developed customer-facing kiosk and AI shopping-assistant experiences for product recognition and retail discovery.",
        "Led rapid R&D prototyping, turning stakeholder feedback into polished, iterative product improvements.",
      ],
    },
    {
      id: "honeywell",
      role: "Test Software Engineer",
      company: "Honeywell Aerospace",
      location: "Clearwater, FL",
      start: { year: 2020, month: 10 },
      end: { year: 2022, month: 3 },
      summary: "Modernized aerospace test software used on the factory floor.",
      highlights: [
        "Modernized aerospace test software with clearer operator interfaces, automated alerts, digital logging, and production bug fixes in collaboration with technicians and engineers.",
      ],
    },
  ],
  projects: [
    {
      id: "nofii",
      name: "Nofii",
      stack: ["Expo", "React Native", "Next.js", "Prisma", "PostgreSQL"],
      description:
        "Built and published a cross-platform inventory-operations product end to end: Expo/React Native app, Next.js admin tooling, backend, PostgreSQL database, and marketing site. Live on the App Store and Google Play, covering stock verification, XML receipt workflows, discrepancy tracking, and PostHog product analytics.",
      links: [],
    },
    {
      id: "moviematter",
      name: "MovieMatter",
      stack: ["Flutter", "Dart", "TMDb API"],
      description:
        "Cross-platform mobile app published on iOS and Android with media recommendations, filtering, watchlists, and personalized discovery.",
      links: [
        { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.mjorge.MovieMatter" },
        { label: "App Store", href: "https://apps.apple.com/br/app/moviematter/id1631748579" },
        { label: "GitHub", href: "https://github.com/teujorge/MovieMatter" },
      ],
    },
  ],
  education: [
    {
      school: "University of Vermont",
      location: "Burlington, VT",
      degree: "BS Mechanical Engineering",
      minor: "Computer Science",
      year: 2020,
    },
  ],
  skills: [
    {
      id: "backend",
      label: "Backend and data",
      items: ["TypeScript", "REST APIs", "Python", "FastAPI", "Prisma", "MySQL", "PostgreSQL"],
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
      items: ["React Native", "Expo", "EAS Build", "iOS and Android", "Native Modules (Swift/Kotlin)"],
      summary: "React Native, Expo, EAS Build, Swift and Kotlin modules",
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
      source: { type: "project", id: "nofii" },
    },
    {
      id: "pdsc-academy",
      title: "PDSC Academy",
      kind: "Chargebacks911 · Built end to end",
      summary: "Took it from nothing to production: app, data model, auth and deployment on AWS.",
      tags: ["Next.js", "TypeScript", "MySQL / RDS", "Cognito", "ECS"],
      accent: "#ff7a4d",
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
      source: { type: "experience", id: "chargebacks911" },
    },
    {
      id: "sharpify",
      title: "Prediction platform",
      kind: "Sharpify · Full-stack lead",
      summary: "Built the frontend and backend services with encryption and hashing. Cut frontend load time by about 70%.",
      tags: ["React", "TypeScript", "Python", "FastAPI"],
      accent: "#e84b9c",
      source: { type: "experience", id: "sharpify" },
    },
  ],
  cities: [
    { name: "San Diego", country: "USA", year: 1997, lat: 32.72, lon: -117.16 },
    { name: "Salvador", country: "Brazil", year: 1999, lat: -12.97, lon: -38.5 },
    { name: "Bogotá", country: "Colombia", year: 2000, lat: 4.71, lon: -74.07 },
    { name: "Quito", country: "Ecuador", year: 2004, lat: -0.18, lon: -78.47 },
    { name: "Abu Dhabi", country: "UAE", year: 2008, lat: 24.45, lon: 54.38 },
    { name: "Mexico City", country: "Mexico", year: 2015, lat: 19.43, lon: -99.13 },
    { name: "Boston", country: "USA", year: 2016, lat: 42.36, lon: -71.06 },
    { name: "Burlington", country: "USA", year: 2017, lat: 44.48, lon: -73.21 },
    { name: "Clearwater", country: "USA", year: 2020, lat: 27.97, lon: -82.8 },
    { name: "Salvador", country: "Brazil", year: 2022, lat: -12.97, lon: -38.5 },
  ],
} satisfies Profile;

export function cityLabel(city: City): string {
  return `${city.year} · ${city.name}, ${city.country}`;
}

export function placesSummary(cities: City[]): string {
  const names = new Set(cities.map((c) => c.name)).size;
  const countries = new Set(cities.map((c) => c.country)).size;
  return `${names} cities, ${countries} countries.`;
}

/** "2025 – now", "2024 – 2025", or "2020" when it starts and ends the same year. */
export function yearRange(start: YearMonth, end: YearMonth | null): string {
  if (!end) return `${start.year} – now`;
  if (end.year === start.year) return `${start.year}`;
  return `${start.year} – ${end.year}`;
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

/** "Jun 2025" */
export function monthYear(date: YearMonth): string {
  return `${MONTHS[date.month - 1]} ${date.year}`;
}

/** "Jun 2025 – Present" or "Jul 2024 – Jun 2025", for the resume. */
export function monthRange(start: YearMonth, end: YearMonth | null): string {
  return `${monthYear(start)} – ${end ? monthYear(end) : "Present"}`;
}
