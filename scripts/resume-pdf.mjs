// Prints /resume to public/Matheus_Jorge_Resume.pdf with Playwright Chromium.
//
// If something already answers at RESUME_URL (default http://localhost:3000/resume),
// that server is used. Otherwise the app is built and started on port 3123 for the
// run and stopped at the end. Exits non-zero if the PDF is not exactly one page.

import { spawn } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outFile = path.join(root, "public", "Matheus_Jorge_Resume.pdf");
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const fallbackPort = 3123;

async function responds(url) {
  try {
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(5000) });
    return res.status === 200;
  } catch {
    return false;
  }
}

function run(args, label) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [nextBin, ...args], { cwd: root, stdio: "inherit" });
    child.on("error", reject);
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${label} exited with code ${code}`))));
  });
}

async function waitFor(url, child, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`next start exited early with code ${child.exitCode}`);
    if (await responds(url)) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function countPages(pdf) {
  const text = pdf.toString("latin1");
  const pages = text.match(/\/Type\s*\/Page(?![a-zA-Z])/g)?.length ?? 0;
  if (pages > 0) return pages;
  // Fallback for PDFs that keep page objects in compressed streams.
  const counts = [...text.matchAll(/\/Type\s*\/Pages\b[^>]*?\/Count\s+(\d+)/g)].map((m) => Number(m[1]));
  return counts.length ? Math.max(...counts) : 0;
}

/**
 * Chromium stamps creation and mod dates (and its Skia version as Producer), so mask those
 * before comparing two PDFs. Same content then means same file, and CI commits nothing new.
 */
function withoutDates(pdf) {
  return pdf.toString("latin1").replace(/\/(CreationDate|ModDate|Producer)\s*\([^)]*\)/g, "/$1()");
}

async function main() {
  const previous = await readFile(outFile).catch(() => null);
  let url = process.env.RESUME_URL ?? "http://localhost:3000/resume";
  let server = null;

  if (await responds(url)) {
    console.log(`Using running server at ${url}`);
  } else {
    console.log(`Nothing at ${url}. Building and starting the app on port ${fallbackPort}.`);
    await run(["build"], "next build");
    server = spawn(process.execPath, [nextBin, "start", "-p", String(fallbackPort)], {
      cwd: root,
      stdio: "inherit",
    });
    url = `http://localhost:${fallbackPort}/resume`;
    await waitFor(url, server);
  }

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.emulateMedia({ media: "print", colorScheme: "light" });
    const res = await page.goto(url, { waitUntil: "networkidle" });
    if (!res || res.status() !== 200) throw new Error(`GET ${url} returned ${res?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    // Report how full the page is (US Letter minus 0.5in margins is 7.5in x 10in = 720 x 960 CSS px),
    // so a two-page failure says by how much.
    await page.setViewportSize({ width: 720, height: 960 });
    const used = await page.evaluate(() => {
      const el = document.querySelector(".rs-page");
      return el ? Math.ceil(el.getBoundingClientRect().height) : null;
    });
    if (used !== null) console.log(`Content height: ${used}px of 960px (${960 - used}px to spare)`);
    await page.pdf({
      path: outFile,
      format: "Letter",
      printBackground: true,
      preferCSSPageSize: true,
    });
  } finally {
    await browser.close();
    if (server) server.kill();
  }

  let pdf = await readFile(outFile);
  if (previous && withoutDates(previous) === withoutDates(pdf)) {
    // Same content as before. Keep the old bytes so git sees no change.
    await writeFile(outFile, previous);
    pdf = previous;
    console.log("Content unchanged, kept the existing file.");
  }
  const pages = countPages(pdf);
  console.log(`Wrote ${path.relative(root, outFile)} (${(pdf.length / 1024).toFixed(1)} KB, ${pages} page${pages === 1 ? "" : "s"})`);
  if (pages !== 1) {
    throw new Error(`Resume must be exactly one page, got ${pages}. Tighten the print CSS in src/app/resume/resume.css.`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
