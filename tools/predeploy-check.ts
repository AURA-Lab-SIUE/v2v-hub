// Pre-merge check for the GitHub Pages deploy. Run it before opening any pull request:
//
//   quarto run tools/predeploy-check.ts              full render, then check docs/
//   quarto run tools/predeploy-check.ts --no-render  check the docs/ already rendered
//   add --no-outside to leave out the look at links to other sites (warnings only, about 10 seconds)
//
// It exits nonzero when any check fails. CI runs the same script with --no-render on
// every pull request (.github/workflows/pr-check.yml) after rendering the site.
//
// Checks:
//   1. Size budget: the whole Pages artifact (docs/) and every single file in it.
//   2. Every RevealJS deck is self-contained, so it opens offline in the classroom:
//      no stylesheet, script, image, or font fetched over the network.
//   3. Every deck embeds the three AURA faces (Archivo, Newsreader, Spline Sans Mono)
//      and none of the unused Source Sans Pro faces (decks/strip-unused-fonts.ts).
//   4. No two decks of one course repeat each other: shared content-slide titles under 35
//      percent and shared slide text under 20 percent (tools/deck-overlap.ts; added 2026-11-12
//      after MC 451's Thursday deck repeated Tuesday's).
//   5. Every file students download (.qmd, .R, .Rmd, .md, .txt in docs/) links with full
//      addresses on one host, so its links open from a local copy
//      (tools/absolute-download-links.ts).
//   6. The course layer ran (tools/course-layer.ts, 2026-11-14): the Pagefind search index
//      exists and both course homes list their weeks.
//   7. No page has an <a> with aria-label but no href or role (axe aria-prohibited-attr,
//      WCAG 4.1.2; added 2026-11-25 after Quarto 1.11.9 wrote one on every code line of
//      every deck). CI pins Quarto to 1.9.38 for this reason.
//   8. No page or script loads a script from another site (tools/outside-scripts.ts, 2026-12-24).
//      The check first proves itself on known-bad and known-good pages.
//   9. Archived assignment pages (archive/, 2026-12-24) are unchanged since they were frozen, are marked
//      as past-term pages, and every link on them still opens (tools/archive-check.ts).
//  10. Every link inside the site opens a page, file, section, or slide that is there, with the same
//      capital letters (tools/link-check.js, 2026-12-25). The check first proves itself on planted faults.
//      Links to other sites are looked at too, but only as warnings: they never stop a publish.
//
// Budgets (2026-11-06). The artifact was 238 MB, 194 MB of it in 44 decks that each
// carried about 3 MB of unused Source Sans Pro. With that stripped the site is about
// 107 MB and the largest file is 2.3 MB (search.json). The budgets leave about 40 percent
// headroom for the rest of the term and fail if the fonts come back:
//   total 150 MB  (with the fonts back: about 238 MB)
//   file    4 MB  (a deck with the fonts back: 4.6 to 5.2 MB)
// Raise a budget only on purpose, in this file, with the reason beside it.

import { downloads, findDownloadLinkProblems } from "./absolute-download-links.ts";
import { checkArchive } from "./archive-check.ts";
import { checkCourses } from "./deck-overlap.ts";
import { checkLinks, printWarnings, readSettings } from "./link-check.js";
import { outsideScriptsInHtml, outsideScriptsInJs, selfTest } from "./outside-scripts.ts";

const TOTAL_BUDGET_MB = 150;
const FILE_BUDGET_MB = 4;
const OUT_DIR = Deno.args.find((a: string) => a.startsWith("--dir="))?.slice(6) ?? "docs"; // --dir= checks another folder
const REQUIRED_FAMILIES = ["Archivo", "Newsreader", "Spline Sans Mono"];
const FORBIDDEN_FAMILIES = ["Source Sans Pro"];

const MB = 1e6;
const args = new Set(Deno.args);
const failures: string[] = [];

async function render(): Promise<void> {
  const quarto = Deno.env.get("QUARTO_BIN_PATH")
    ? `${Deno.env.get("QUARTO_BIN_PATH")}/quarto${Deno.build.os === "windows" ? ".exe" : ""}`
    : "quarto";
  console.log(`Rendering the whole site (${quarto} render). This takes several minutes.`);
  const { code } = await new Deno.Command(quarto, { args: ["render"], stdout: "inherit", stderr: "inherit" })
    .output();
  if (code !== 0) {
    console.error(`quarto render failed with exit code ${code}.`);
    Deno.exit(code);
  }
}

async function* walk(dir: string): AsyncGenerator<string> {
  for await (const e of Deno.readDir(dir)) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory) yield* walk(p);
    else if (e.isFile) yield p;
  }
}

function decodeQuietly(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

// The CSS Quarto embeds in a deck: percent-encoded data:text/css URIs plus <style> blocks.
function embeddedCss(html: string): string {
  const parts: string[] = [];
  for (const m of html.matchAll(/data:text\/css,([^"']*)/g)) parts.push(decodeQuietly(m[1]));
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) parts.push(m[1]);
  return parts.join("\n");
}

function faceFamilies(css: string): Set<string> {
  const fams = new Set<string>();
  for (const m of css.matchAll(/@font-face\s*\{[^}]*?font-family:\s*['"]?([^;'"}]+)/g)) fams.add(m[1].trim());
  return fams;
}

function checkDeck(path: string, html: string): void {
  // 2. offline: nothing loaded from the network
  const remote = [
    ...html.matchAll(/<(?:script|img|iframe|video|audio|source)\b[^>]*\ssrc="https?:\/\/[^"]*"/gi),
    ...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*href="https?:\/\/[^"]*"/gi),
    ...html.matchAll(/<link\b[^>]*href="https?:\/\/[^"]*"[^>]*rel="stylesheet"/gi),
  ].map((m) => m[0].slice(0, 120));
  const css = embeddedCss(html);
  for (const m of css.matchAll(/(?:@import\s+(?:url\()?|url\()\s*['"]?(https?:\/\/[^)'"\s]+)/g)) {
    remote.push(`css ${m[1].slice(0, 100)}`);
  }
  if (remote.length) failures.push(`${path}: loads ${remote.length} resource(s) over the network, so it will not open offline: ${remote[0]}`);

  // 3. fonts
  const fams = faceFamilies(css);
  for (const f of REQUIRED_FAMILIES) {
    if (!fams.has(f)) failures.push(`${path}: the ${f} font is not embedded (the deck would fall back to a system font offline)`);
  }
  for (const f of FORBIDDEN_FAMILIES) {
    if (fams.has(f)) failures.push(`${path}: still embeds ${f}; decks/strip-unused-fonts.ts did not run (is post-render in _quarto.yml?)`);
  }
}

// 7. An <a> with no href and no role may not carry aria-label (axe aria-prohibited-attr,
// WCAG 4.1.2). Quarto 1.11.9 writes one before every numbered code line in a deck; the CI
// pin to 1.9.38 in .github/workflows avoids it, and this check catches a version bump that
// does not. Runs on every page, decks and guides alike.
let ariaPages = 0;
function checkAriaAnchors(path: string, html: string): void {
  ariaPages++;
  const labeled = [...html.matchAll(/<a\b(?![^>]*\s(?:href|role)=)[^>]*\saria-label=["'][^"']*["'][^>]*>/gi)];
  if (labeled.length) failures.push(`${path}: ${labeled.length} link(s) with aria-label but no href, such as ${labeled[0][0].slice(0, 60)} (axe aria-prohibited-attr; check the Quarto version against the pin in .github/workflows/publish.yml)`);
}

// 8. Another site's script would run with this site's address, which the student Workspace shares.
function checkOutsideScripts(path: string, found: string[]): void {
  if (found.length) failures.push(`${path}: loads a script from another site: ${found.slice(0, 3).map((u) => u.slice(0, 100)).join(", ")} (see tools/outside-scripts.ts)`);
}

if (!args.has("--no-render")) await render();

try {
  await Deno.stat(OUT_DIR);
} catch {
  console.error(`${OUT_DIR}/ does not exist. Render first: quarto run tools/predeploy-check.ts`);
  Deno.exit(2);
}

failures.push(...selfTest().map((l) => `tools/outside-scripts.ts self-test, ${l}`));

let total = 0;
let decks = 0;
let scriptSources = 0;
const flaggedScripts: Array<[string, string[]]> = [];
const sizes: Array<[number, string]> = [];
for await (const f of walk(OUT_DIR)) {
  const { size } = await Deno.stat(f);
  total += size;
  sizes.push([size, f]);
  if (size > FILE_BUDGET_MB * MB) failures.push(`${f}: ${(size / MB).toFixed(2)} MB is over the ${FILE_BUDGET_MB} MB per-file budget`);
  if (f.endsWith(".html")) {
    const html = await Deno.readTextFile(f);
    checkAriaAnchors(f, html);
    scriptSources++;
    checkOutsideScripts(f, outsideScriptsInHtml(html));
    // decks/mc451/index.html and decks/mc501/index.html inherit the folder's revealjs format
    // but are listing pages, not class decks, and are not rendered self-contained.
    if (/<div class="reveal"/.test(html) && !f.endsWith("/index.html")) {
      decks++;
      checkDeck(f, html);
    }
  } else if (/\.m?js$/.test(f)) {
    const found = outsideScriptsInJs(await Deno.readTextFile(f));
    scriptSources++;
    if (found.length) flaggedScripts.push([f, found]);
  }
}
// A flagged .js file counts when a page or another script refers to it. Quarto copies RevealJS's
// math plugin, which names MathJax's address, into site_libs whether or not a deck uses math.
if (flaggedScripts.length) {
  const used = new Set<string>();
  // Library files are matched with their folder, because names such as math.js are common words.
  const tail = (p: string) => p.split("/").slice(p.includes("/site_libs/") ? -2 : -1).join("/");
  for await (const f of walk(OUT_DIR)) {
    if (!/\.(?:html|m?js)$/.test(f)) continue;
    const text = await Deno.readTextFile(f);
    for (const [js] of flaggedScripts) if (js !== f && text.includes(tail(js))) used.add(js);
  }
  for (const [js, found] of flaggedScripts) if (used.has(js)) checkOutsideScripts(js, found);
}
if (total > TOTAL_BUDGET_MB * MB) {
  failures.push(`${OUT_DIR}/ totals ${(total / MB).toFixed(1)} MB, over the ${TOTAL_BUDGET_MB} MB Pages artifact budget`);
}

sizes.sort((a, b) => b[0] - a[0]);
console.log(`\nPages artifact (${OUT_DIR}/): ${(total / MB).toFixed(1)} MB in ${sizes.length} files; budget ${TOTAL_BUDGET_MB} MB total, ${FILE_BUDGET_MB} MB per file.`);
console.log("Largest files:");
for (const [s, f] of sizes.slice(0, 10)) console.log(`  ${(s / MB).toFixed(2).padStart(6)} MB  ${f}`);
console.log(`Decks checked for offline use and fonts: ${decks}`);
console.log(`Pages and scripts checked for scripts from another site: ${scriptSources}`);
console.log(`Pages checked for code-line ARIA (aria-label without href): ${ariaPages}`);

if (decks === 0) failures.push(`no RevealJS decks found under ${OUT_DIR}/; the deck checks did not run`);

// 4. Two sessions of one course must not show the same slides (checked from the .qmd sources).
const overlap = await checkCourses(".");
console.log(`Deck pairs checked for repeated slides: ${overlap.results.length}`);
failures.push(...overlap.failures);

// 5. Downloaded files open from a student's own computer: no relative links, one host.
const downloadProblems = await findDownloadLinkProblems(OUT_DIR);
let downloadCount = 0;
for await (const _ of downloads(OUT_DIR)) downloadCount++;
console.log(`Downloaded files checked for full-address links: ${downloadCount}`);
failures.push(...downloadProblems);

// 6. The course layer: search index and the course homes' week lists.
try { await Deno.stat(`${OUT_DIR}/pagefind/pagefind.js`); }
catch { failures.push(`${OUT_DIR}/pagefind/pagefind.js is missing: the search page has no index (tools/course-layer.ts)`); }
for (const c of ["mc451", "mc501"]) {
  let home = "";
  try { home = await Deno.readTextFile(`${OUT_DIR}/${c}/index.html`); } catch { /* reported below */ }
  const weeks = (home.match(/class="v2v-week"/g) ?? []).length;
  console.log(`${c} course home: ${weeks} weeks listed`);
  if (weeks < 10) failures.push(`${OUT_DIR}/${c}/index.html lists ${weeks} weeks; the course layer did not build them`);
}

// 8. Past-term assignment pages, kept for resubmissions.
const archive = await checkArchive("archive", OUT_DIR);
console.log(`Archived pages checked: ${archive.pages}, links: ${archive.links}`);
failures.push(...archive.failures);

// 10. Links.
const askOutside = !args.has("--no-outside");
const links = await checkLinks(readSettings({ dir: OUT_DIR }), { alsoOutside: askOutside });
console.log(`Links inside the site: ${links.links} in ${links.files} files (${links.seconds.toFixed(1)} seconds)`);
if (askOutside) printWarnings(links);
failures.push(...links.failures);

if (failures.length) {
  console.error(`\nFAIL: ${failures.length} problem(s)`);
  for (const f of failures) console.error(`  - ${f}`);
  Deno.exit(1);
}
console.log("\nPASS: within budget, every deck is self-contained and embeds the AURA fonts, no page has an aria-label link without href, no page loads another site's script, and every link inside the site opens.");
