// Past-term assignment pages stay as they were on the day they were frozen, and their links keep working.
//
//   quarto run tools/archive-check.ts            check archive/ and the rendered docs/archive/
//   quarto run tools/archive-check.ts --write TERM   record a newly frozen term (archive/TERM/SHA256SUMS);
//                                                refused when that term already has its sums
//
// tools/predeploy-check.ts runs checkArchive() on every pull request. It fails when:
//   1. a term in FROZEN is gone, or a frozen file changed, went missing, or was added (the sums ignore line endings);
//   2. an archived page is not marked: no archive bar, no noindex, or it is in the search index;
//   3. a link from an archived page, or from a worksheet or template it hands out, to this site opens nothing, or its #section is gone. A guide or help
//      page that moves needs a redirect at its old address (Quarto's `aliases:`), which passes.

const HOST = /^https?:\/\/(?:aura-lab\.siue\.edu|aura-lab-siue\.github\.io)\/v2v-hub\//i;
const SUMS = "SHA256SUMS";
const FROZEN = ["fall-2026"]; // every term ever frozen; add the new one here

async function* walk(dir: string): AsyncGenerator<string> {
  for await (const e of Deno.readDir(dir)) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory) yield* walk(p);
    else if (e.isFile) yield p;
  }
}

async function sum(path: string): Promise<string> {
  const raw = await Deno.readFile(path);
  const bytes = raw.filter((b, i) => !(b === 13 && raw[i + 1] === 10)); // a Windows checkout may add CR
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return [...hash].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sums(term: string): Promise<Map<string, string>> {
  const files: string[] = [];
  for await (const f of walk(term)) if (!f.endsWith(`/${SUMS}`)) files.push(f);
  const out = new Map<string, string>();
  for (const f of files.sort()) out.set(f.slice(term.length + 1), await sum(f));
  return out;
}

async function terms(root: string): Promise<string[]> {
  const out: string[] = [];
  try {
    for await (const e of Deno.readDir(root)) if (e.isDirectory) out.push(`${root}/${e.name}`);
  } catch { /* no archive yet */ }
  return out.sort();
}

function normalize(path: string): string {
  const out: string[] = [];
  for (const p of path.split("/")) {
    if (p === "..") out.pop();
    else if (p !== "." && p !== "") out.push(p);
  }
  return out.join("/") + (path.endsWith("/") ? "/" : "");
}

// Where a redirect page made by Quarto's `aliases:` sends a reader, or null when the page is not one.
function redirectOf(html: string, frag: string | undefined): string | null {
  const map = html.match(/var redirects = (\{.*?\});/);
  if (map) {
    const to = JSON.parse(map[1]) as Record<string, string>;
    return frag && to[frag] ? to[frag] : (to[""] ?? "/") + (frag ? `#${frag}` : "");
  }
  return html.match(/http-equiv="refresh"[^>]*url='?([^'">]+)/i)?.[1] ?? null;
}

async function linkProblem(page: string, href: string, docs: string, hops = 0): Promise<string | null> {
  const local = href.replace(HOST, "/");
  if (/^[a-z][a-z0-9+.-]*:/i.test(local)) return null; // another site
  const [path, frag] = local.replace(/\?[^#]*/, "").split("#");
  const from = page.slice(docs.length + 1);
  let to = path === "" ? from : path.startsWith("/") ? normalize(path) : normalize(from.replace(/[^/]*$/, "") + path);
  if (to === "" || to.endsWith("/")) to += "index.html";
  let html: string;
  try {
    const st = await Deno.stat(`${docs}/${to}`);
    if (!st.isFile) return "is a folder";
    if (!to.endsWith(".html")) return null;
    html = await Deno.readTextFile(`${docs}/${to}`);
  } catch {
    return "opens nothing";
  }
  const next = redirectOf(html, frag);
  if (next !== null) return hops > 4 ? "redirects in a loop" : await linkProblem(`${docs}/${to}`, next, docs, hops + 1);
  const id = frag ? decodeURIComponent(frag) : "";
  return !id || html.includes(` id="${id}"`) ? null : `has no section #${id}`;
}

export async function checkArchive(root = "archive", docs = "docs"): Promise<{ pages: number; links: number; failures: string[] }> {
  const failures: string[] = [];
  let pages = 0, links = 0;
  const checkLinks = async (page: string, hrefs: string[]) => {
    for (const href of new Set(hrefs)) {
      const problem = await linkProblem(page, href, docs);
      links++;
      if (problem) failures.push(`${page}: the link ${href} ${problem}. Students resubmitting work still use it: leave a redirect (aliases:) at the old address`);
    }
  };
  const present = await terms(root);
  for (const t of FROZEN) if (!present.includes(`${root}/${t}`)) failures.push(`${root}/${t}/ is gone; it was frozen for resubmissions`);
  for (const term of present) {
    if (!FROZEN.includes(term.slice(root.length + 1))) failures.push(`${term}/ is not in FROZEN (tools/archive-check.ts); add it`);
    const now = await sums(term);
    const then = new Map<string, string>();
    try {
      for (const line of (await Deno.readTextFile(`${term}/${SUMS}`)).split(/\r?\n/)) {
        const m = line.match(/^([0-9a-f]{64})  (.+)$/);
        if (m) then.set(m[2], m[1]);
      }
    } catch { failures.push(`${term}/${SUMS} is missing: quarto run tools/archive-check.ts --write ${term.slice(root.length + 1)}`); }
    for (const [f, h] of then) {
      if (!now.has(f)) failures.push(`${term}/${f} is gone; it was frozen for resubmissions`);
      else if (now.get(f) !== h) failures.push(`${term}/${f} changed; it was frozen for resubmissions. Restore it`);
    }
    if (then.size) for (const f of now.keys()) if (!then.has(f)) failures.push(`${term}/${f} is not in ${SUMS}; a frozen term takes no new files`);

    for (const f of now.keys()) {
      if (!/^[^/]+\.qmd$/.test(f)) continue;
      const page = `${docs}/archive/${term.slice(root.length + 1)}/${f.replace(/\.qmd$/, ".html")}`;
      let html: string;
      try { html = await Deno.readTextFile(page); } catch { failures.push(`${page} was not rendered`); continue; }
      pages++;
      if (!html.includes('class="v2v-archivebar"')) failures.push(`${page}: no archive bar (tools/course-layer.ts)`);
      if (!html.includes('<meta name="robots" content="noindex">')) failures.push(`${page}: no noindex tag (tools/course-layer.ts)`);
      if (html.includes("data-pagefind-body")) failures.push(`${page}: the site search would list it`);
      await checkLinks(page, [...html.matchAll(/<(?:a|link)\b[^>]*\shref="([^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&")));
    }
    // The worksheets and templates, as served: tools/absolute-download-links.ts gave them full addresses.
    for (const f of now.keys()) {
      if (!/^files\/.*\.(qmd|R|md|txt)$/.test(f)) continue;
      const page = `${docs}/archive/${term.slice(root.length + 1)}/${f}`;
      let body: string;
      try { body = await Deno.readTextFile(page); } catch { failures.push(`${page} was not copied (resources: in _quarto.yml)`); continue; }
      await checkLinks(page, [...body.matchAll(/https?:\/\/[^\s<>()"'`\]]+/g)].map((m) => m[0].replace(/[.,;:]+$/, "")).filter((u) => HOST.test(u)));
    }
  }
  return { pages, links, failures };
}

if (import.meta.main) {
  const w = Deno.args.indexOf("--write");
  if (w >= 0) {
    const term = `archive/${Deno.args[w + 1] ?? ""}`;
    if (!(await terms("archive")).includes(term)) { console.error("--write needs the folder name of a term in archive/, such as fall-2026"); Deno.exit(2); }
    try {
      await Deno.stat(`${term}/${SUMS}`);
      console.error(`${term}/${SUMS} exists, so ${term} is already frozen. Nothing was written. Delete that file first if the change is meant.`);
      Deno.exit(2);
    } catch (e) { if (!(e instanceof Deno.errors.NotFound)) throw e; }
    const now = await sums(term);
    await Deno.writeTextFile(`${term}/${SUMS}`, [...now].map(([f, h]) => `${h}  ${f}\n`).join(""));
    console.log(`${term}/${SUMS}: ${now.size} files`);
  } else {
    const r = await checkArchive();
    console.log(`Archived pages checked: ${r.pages}, links: ${r.links}`);
    for (const f of r.failures) console.error(`  - ${f}`);
    if (r.failures.length) Deno.exit(1);
  }
}
