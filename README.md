# mjorge.me

Personal site of Matheus Jorge, full-stack engineer (web, mobile, backend). It's one page with a dotted globe that traces where he has lived and worked, a resume page that prints to one US Letter page, and a small lab of experiments.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS v4, shadcn/ui with Animate UI, and plain Canvas 2D for the globe and the flock. It's hosted on Vercel.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
```

Node 20 or newer.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Hero with the globe, selected work, experience, stack, lab teaser, contact |
| `/lab` | Boids, Snake, Monty Hall, Sierpinski and the bubbles background |
| `/resume` | ATS-friendly resume, black on white, one page when printed |

## Editing content

Everything about Matheus lives in [`src/content/profile.ts`](src/content/profile.ts). The home page, `/resume` and the PDF all render from it. Don't hard-code copy in components.

- **Jobs, projects, schools:** each one has a short line for the site and full bullets or a full description for the resume. Dates are stored as year and month. The site shows years and the resume shows month and year.
- **Visibility:** set `show: { site: false }` or `show: { resume: false }` on an entry to keep it in the file without showing it. Older roles, schools and projects are kept this way so the whole history stays in one place.
- **Selected work:** the cards come from `caseStudies`. Set `featured: true` on the four to show, and give a card an `href` to make the whole card a link.
- **The globe:** `locations` lists each place once and `stays` lists the moves in order. Each stay can link a job or school with `refs`. A remote job attaches to the city he lived in at the time. The last stay is shown as "Now".
- **Skills:** `skills` holds the full lists for the resume, and `stackOrder` picks the order on the site.

### Hero: globe or flock

One line in [`src/app/page.tsx`](src/app/page.tsx) picks what the hero shows:

```ts
const HERO_VISUAL = "earth" as HeroVisual; // or "boids"
```

With `"boids"` the flock fills the hero and the globe moves to its own "Where I've lived and worked" section further down.

## Resume PDF

`public/Matheus_Jorge_Resume.pdf` is committed so the latest copy is always on GitHub, and the site's Resume buttons link to it.

```bash
npm run resume:pdf
```

This prints `/resume` with Playwright Chromium to US Letter. If a server is already running on `http://localhost:3000` it uses that. Otherwise it builds the app, starts it on port 3123, and stops it afterwards. It fails if the PDF comes out longer than one page, and it leaves the file alone when only the PDF's internal timestamp would change.

On every push to `main`, [`.github/workflows/resume-pdf.yml`](.github/workflows/resume-pdf.yml) runs the same script and commits the PDF back if it changed. Pushes that only touch the PDF don't trigger it again. You can also run it by hand from the Actions tab.

The first local run may need the browser: `npx playwright install chromium`.

## Notes

- Canvases pause when they're off screen or the tab is hidden. With reduced motion turned on, the globe shows the finished route and nothing drifts.
- Theme follows the system by default. The toggle in the nav overrides it and the choice is saved.
- Vercel Analytics and Speed Insights only load on Vercel.
