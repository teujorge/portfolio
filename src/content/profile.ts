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
  hero: {
    eyebrow: string[];
    headline: string;
    headlineAccent: string;
    /** Rendered bold in front of the lede. */
    ledeLead: string;
    lede: string;
    earthNote: string;
  };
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
  hero: {
    eyebrow: ["Full-stack engineer", "Web, mobile, backend"],
    headline: "I build web and mobile products",
    headlineAccent: "end to end.",
    ledeLead: "Matheus Jorge.",
    lede: "4+ years shipping with TypeScript, React, Next.js and React Native, from the UI down to the APIs, database and deploy. Now at Chargebacks911.",
    earthNote: "Works across any US time zone.",
  },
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
