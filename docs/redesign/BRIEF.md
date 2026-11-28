# Portfolio rebuild brief

Temporary working doc for the rebuild. Delete `docs/redesign/` before the final PR is merged.

## Goal

Rebuild mjorge.me so a hiring manager understands in 5 seconds that Matheus is a full-stack engineer (web, mobile, backend) moving from mid to senior, and remembers the site. Minimal, fast, one signature moment (the earth). Not over-engineered.

## Ground rules

- Work only on branch `claude/project-thread-k8fv53`. Never push to `main`. Do not open a PR (the orchestrating thread does that).
- Commit in small, clear steps and push after each phase.
- Fresh rebuild in this same repo: remove the old app code, keep git history. Old code stays readable with `git show main:<path>`.
- Keep the dev server running on `localhost:3000` while you work. Matheus is watching it.
- No model names or AI tool names in code, comments, commits or docs.
- Do not add Matheus's phone number anywhere (public repo). Do not show an "open to work" style badge. Both are waiting on his answer.
- If something here is unclear or blocked, report back instead of guessing on anything a visitor would see.

## Stack

- Latest stable Next.js (App Router), React, TypeScript strict. Check versions with `npm view` rather than assuming.
- Tailwind CSS v4. shadcn/ui as the base where a primitive is needed.
- Animate UI (animate-ui.com, built on Motion) for effects where it fits the calm tone: theme toggle, text reveal, button and card micro-interactions. It is optional. Skip any piece that feels flashy or heavy.
- `next-themes`: follow the system theme by default, small toggle in the nav, choice persisted.
- Earth and boids in plain Canvas 2D. No three.js, no Spline, no GSAP, no bubbles-bg.
- Keep `@vercel/analytics` and `@vercel/speed-insights`. Hosting is Vercel, domain mjorge.me.
- Fonts via `next/font/google`: Bricolage Grotesque (display), Geist (body), Geist Mono (labels and meta).

## Design reference

Open `docs/redesign/mockup-v2.html` in a browser. It is self-contained and approved by Matheus ("almost perfect"). Match its layout, tokens, type scale, copy and both themes. Its inline script has working earth and boids code to port into React components.

`docs/redesign/land-dots.json` is the earth's land data: a flat array of `[lat, lon, lat, lon, ...]` pairs.

Changes he asked for on top of the mockup:

1. Glows a little weaker than the mockup (roughly 20 to 25% less opacity), with a very slow, subtle drift. Respect `prefers-reduced-motion`.
2. Build `<Earth />` and `<Boids />` as self-contained drop-in components. He wants to try boids in the hero versus the earth in the hero by eye. Default layout: earth in the hero as in the mockup, plus a very faint flock behind the hero. Make it a one-line change to swap to "boids in hero, earth in its own Where I've lived section lower down".
3. General cleanup and polish: spacing, hover and focus states, smooth theme switch, no layout shift.

## Single source of truth

`src/content/profile.ts`: one typed object with everything about Matheus (identity, links, summary, experience, projects, education, skills, cities lived). The site sections and the `/resume` page both render from it. Nothing about him is hard-coded in components.

Content (from his November 2026 resume):

- Name: Matheus Jorge. Title: Full-Stack Software Engineer, Web and Mobile Apps.
- Email: mrljorge@outlook.com. Site: https://mjorge.me. GitHub: https://github.com/teujorge. LinkedIn: https://linkedin.com/in/matheus-jorge.
- Resume location line: Clearwater, FL.
- Summary: Full-stack software engineer with 4+ years of software development experience, including end-to-end ownership of web and mobile applications. Hands-on across TypeScript, React / Next.js, backend services, and databases, with ownership spanning UI/UX, APIs, database migrations, and production delivery. Experienced in payment-disputes software and lean teams, translating business needs into working products while collaborating closely on architecture, scope, and implementation trade-offs.

Experience:

1. Software Engineer, Chargebacks911, Clearwater, FL. Jun 2025 to Present.
   - Modernize CPO, a legacy chargebacks application, owning features across frontend design, backend services, APIs, database changes, and release delivery, while collaborating with the team on technical decisions and sharing implementation knowledge.
   - Owned Intelihub's React Native (Expo) mobile app and contributed to its Next.js web app and backend services, partnering with the VP/tech lead on UX, API design, implementation trade-offs, and production releases across web, iOS, and Android.
   - Built PDSC Academy end to end with Next.js/TypeScript, Prisma/MySQL on AWS RDS, Cognito authentication, and ECS deployment.
   - Use AI daily to accelerate debugging, refactoring, and delivery across unfamiliar languages and frameworks, including custom Swift/Kotlin modules for background execution and audio streaming.
2. Software Developer, Sharpify, Remote. Jul 2024 to Jun 2025.
   - Led full-stack development for a secure prediction platform, building the React/TypeScript frontend and contributing Python/FastAPI backend services.
   - Implemented authentication, encryption, and hashing to protect user data and predictions, collaborating directly with the CEO on MVP scope and delivery.
   - Reduced frontend load times by roughly 70% through architecture and performance optimization, improving responsiveness for end users.
3. Frontend Developer, DTEK.ai, Remote. Apr 2023 to Jul 2024.
   - Built React and Next.js admin tools for retail operations, including product management, payments, tenants, and AI-training workflows.
   - Developed customer-facing kiosk and AI shopping-assistant experiences for product recognition and retail discovery.
   - Led rapid R&D prototyping, turning stakeholder feedback into polished, iterative product improvements.
4. Test Software Engineer, Honeywell Aerospace, Clearwater, FL. Oct 2020 to Mar 2022.
   - Modernized aerospace test software with clearer operator interfaces, automated alerts, digital logging, and production bug fixes in collaboration with technicians and engineers.

Projects:

- Nofii (Expo, React Native, Next.js, Prisma, PostgreSQL). Built and published a cross-platform inventory-operations product end to end: Expo/React Native app, Next.js admin tooling, backend, PostgreSQL database, and marketing site. Live on the App Store and Google Play, covering stock verification, XML receipt workflows, discrepancy tracking, and PostHog product analytics. Store and site links: not known yet, leave an optional `links` field empty.
- MovieMatter (Flutter, Dart, TMDb API). Cross-platform mobile app published on iOS and Android with media recommendations, filtering, watchlists, and personalized discovery. Links: https://play.google.com/store/apps/details?id=com.mjorge.MovieMatter , https://apps.apple.com/br/app/moviematter/id1631748579 , https://github.com/teujorge/MovieMatter

Education: University of Vermont, Burlington, VT. BS Mechanical Engineering, minor in Computer Science, 2020.

Skills:

- Backend and data: TypeScript, REST APIs, Python, FastAPI, Prisma, MySQL, PostgreSQL
- Frontend: React, Next.js, JavaScript, HTML, CSS, Tailwind CSS, UI/UX
- Cloud and delivery: AWS (RDS, ECS, Cognito), Docker, CI/CD, GitHub, Authentication and Security, Sentry
- Mobile: React Native, Expo, EAS Build, iOS and Android, Native Modules (Swift/Kotlin)

Cities lived (from the old site, pending his confirmation): San Diego 1997, Salvador 1999, Bogota 2000, Quito 2004, Abu Dhabi 2008, Mexico City 2015, Boston 2016, Burlington 2017, Clearwater 2020, Salvador 2022. Coordinates are in the mockup script.

The site's "Selected work" cards (Nofii, PDSC Academy, Intelihub, Sharpify prediction platform) are short case-study versions of the same facts. Model them in `profile.ts` too (a `caseStudies` list or a flag on projects and experience highlights) so the copy lives in one place. Use the mockup's card copy.

Writing voice for any new copy: casual, concise, plain words, short sentences, no buzzwords, no em-dashes.

## Pages

- `/` : nav, hero (pitch + earth), selected work, experience, stack, lab teaser, contact (email as selectable text with a copy button, GitHub, LinkedIn, resume link). No contact form.
- `/lab` : the old easter eggs, restyled to the new theme. Port from `main`: boids, snake game, Monty Hall, Sierpinski triangle (`src/app/(v1)/easter-eggs/*`). Drop the bubbles-bg one.
- `/resume` : resume rendered from `profile.ts`. ATS-friendly: real text, single column, semantic headings, no canvas or images, system-safe font stack, black on white regardless of theme. Print CSS for US Letter, fits one page. Reference for content and density: the resume text above. Include projects and skills.
- `not-found`, metadata, Open Graph image, favicon, `sitemap.ts`, `robots.ts`.

## Resume PDF in git

Matheus wants the PDF committed so the latest is always findable on GitHub.

- Script `npm run resume:pdf`: builds or starts the app, opens `/resume` with Playwright Chromium, prints to `public/Matheus_Jorge_Resume.pdf` (US Letter, backgrounds on).
- GitHub Action on push to `main` (ignore pushes that only touch the PDF): run the script and commit the PDF back if it changed, with a `[skip ci]` commit message. Also allow `workflow_dispatch`.
- The site's Resume buttons link to `/Matheus_Jorge_Resume.pdf`. Commit a first generated PDF so the link works from day one.

## Quality bar

- Lighthouse 95+ on performance, accessibility, best practices, SEO for `/`.
- Works from 360px wide up. No horizontal scroll. Canvases pause when off screen and when the tab is hidden.
- `prefers-reduced-motion`: earth shows a still frame with the full route, boids are still, glows do not drift.
- Keyboard focus visible everywhere. Color contrast AA in both themes.
- `npm run build` and `npm run lint` pass with no errors. TypeScript strict, no `any`.
- New README: what it is, how to run, how to edit `profile.ts`, how the resume PDF gets built.

## Phases (report back after each, with what is done and anything you need)

1. Scaffold, theme (system + toggle), fonts, tokens, nav, hero with `<Earth />`, glows. Dev server up.
2. Selected work, experience, stack, contact, all from `profile.ts`.
3. `/lab` with the ported easter eggs and `<Boids />` teaser. Hero swap option.
4. `/resume`, PDF script, GitHub Action, first PDF committed.
5. Polish pass, metadata, README, Lighthouse, remove `docs/redesign/`.
