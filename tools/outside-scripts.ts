// Finds scripts a page would load from another site. The course site shares its web address with
// the student Workspace (aura-lab.siue.edu/workspace/), and a script from another site that runs
// on any page here could act on the Workspace as the student who is signed in.
//
// tools/predeploy-check.ts runs this on every page and script in docs/, so a pull request fails.
// It reads files, so it catches:
//   - a <script src>, a <base>, a preload, a modulepreload, or an import map that points to another site
//   - an inline script, an embedded data: script, or a .js file that names a script on another
//     site (this is how RevealJS loads MathJax)
// It cannot see an address a script builds from pieces or keeps in a variable, unless the address
// ends in .js or is on the LOADERS list. An <iframe> is not a problem:
// the other site's code stays inside its own frame.

const OWN_HOSTS = new Set(["aura-lab.siue.edu"]);

// Addresses that are only text inside a script and are never loaded: [address start, reason].
const NOT_LOADED: Array<[string, string]> = [];

const REMOTE = String.raw`(?:https?:)?\/\/[\w.-]+\.[a-z]{2,}(?::\d+)?(?:\/[^\s"'\x60<>\\)]*)?`;

function outside(url: string): boolean {
  if (NOT_LOADED.some(([start]) => url.startsWith(start))) return false;
  try {
    return !OWN_HOSTS.has(new URL(url, "https://aura-lab.siue.edu/").hostname);
  } catch {
    return false;
  }
}

// Loaders whose address has no .js ending. Named anywhere in a script, they count.
const LOADERS = /["'\x60]((?:https?:)?\/\/(?:www\.youtube\.com\/(?:iframe_api|player_api)|www\.googletagmanager\.com\/gt(?:ag|m))[^"'\x60\s]*)["'\x60]/gi;

// Addresses a script gives to an image, a video, or an iframe, which run nothing in this page.
const NOT_A_SCRIPT = /\.(?:png|jpe?g|gif|svg|webp|avif|ico|mp3|mp4|m4a|ogg|wav|webm|vtt|pdf|html?)(?:[?#]|$)|\/embed\/|player\.vimeo\.com\/video\//i;

/** Scripts on other sites named by JavaScript source. Comments are read too: telling one from a string takes a parser. */
export function outsideScriptsInJs(js: string): string[] {
  const quoted = String.raw`["'\x60](${REMOTE})["'\x60]`;
  const files = [
    ...js.matchAll(new RegExp(String.raw`["'\x60](${REMOTE}\.m?js(?:[?#][^"'\x60\s]*)?)["'\x60]`, "gi")),
    ...js.matchAll(new RegExp(String.raw`\b(?:import|from|importScripts)\s*\(?\s*${quoted}`, "gi")),
    ...js.matchAll(LOADERS),
  ].map((m) => m[1]);
  const sources = [
    ...js.matchAll(new RegExp(String.raw`\bsrc["']?\s*[=:]\s*${quoted}`, "gi")),
    ...js.matchAll(new RegExp(String.raw`setAttribute\(\s*["']src["']\s*,\s*${quoted}`, "gi")),
  ].map((m) => m[1]).filter((u) => !NOT_A_SCRIPT.test(u));
  return [...new Set([...files, ...sources])].filter(outside);
}

function attribute(tag: string, name: string): string {
  const m = tag.match(new RegExp(String.raw`\s${name}\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))`, "i"));
  return (m?.[1] ?? m?.[2] ?? m?.[3] ?? "").trim();
}

function dataScript(uri: string): string {
  const comma = uri.indexOf(",");
  const body = uri.slice(comma + 1);
  try {
    return /;base64/i.test(uri.slice(0, comma)) ? atob(body) : decodeURIComponent(body);
  } catch {
    return body;
  }
}

/** Scripts on other sites that an HTML page loads. */
export function outsideScriptsInHtml(html: string): string[] {
  const found: string[] = [];
  const isRemote = (url: string) => /^(?:https?:)?\/\//i.test(url) && outside(url);
  for (const m of html.matchAll(/<script\b((?:"[^"]*"|'[^']*'|[^>"'])*)>([\s\S]*?)<\/script\s*>/gi)) {
    const src = attribute(` ${m[1]}`, "src");
    if (isRemote(src)) found.push(src);
    else if (/^data:/i.test(src)) found.push(...outsideScriptsInJs(dataScript(src)));
    const type = attribute(` ${m[1]}`, "type");
    if (/importmap/i.test(type)) {
      found.push(...[...m[2].matchAll(/"((?:https?:)?\/\/[^"\s]+)"/gi)].map((u) => u[1]).filter(outside));
    } else if (!/json/i.test(type)) found.push(...outsideScriptsInJs(m[2]));
  }
  // A <base> on another site turns every relative script address into one of that site's.
  for (const [tag] of html.matchAll(/<base\b[^>]*>/gi)) if (isRemote(attribute(tag, "href"))) found.push(attribute(tag, "href"));
  // Code in an event attribute, such as onerror="...".
  for (const m of html.matchAll(/<[a-z][^<>]*?\son[a-z]+\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    found.push(...outsideScriptsInJs((m[1] ?? m[2]).replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")));
  }
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    const rel = attribute(tag, "rel").toLowerCase();
    const loadsScript = rel === "modulepreload" || (rel === "preload" && attribute(tag, "as").toLowerCase() === "script");
    if (loadsScript && isRemote(attribute(tag, "href"))) found.push(attribute(tag, "href"));
  }
  return [...new Set(found)];
}

/** Known-bad and known-good pages. Returns a line for each one the check gets wrong. */
export function selfTest(): string[] {
  const b64 = (s: string) => `data:application/javascript;base64,${btoa(s)}`;
  const bad = [
    `<script src="https://cdn.jsdelivr.net/npm/x.js"></script>`,
    `<script async src='//cdn.example.org/x'></script>`,
    `<script src=https://cdn.example.org/x.js></script>`,
    `<script>Reveal.initialize({ math: { mathjax: 'https://cdn.jsdelivr.net/npm/mathjax@2.7.9/MathJax.js' } });</script>`,
    `<script>const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api";</script>`,
    `<script type="module">import x from "https://esm.sh/react";</script>`,
    `<script src="${b64(`load("https://cdn.example.org/a.js")`)}"></script>`,
    `<script>i.accept="image/*";s.src="https://cdn.example.org/a.js";/* c */</script>`,
    `<script>const u="https://www.youtube.com/iframe_api"; s.src=u;</script>`,
    `<script>s.setAttribute("src","https://www.googletagmanager.com/gtag/js?id=1")</script>`,
    `<script>s.setAttribute("src","https://cdn.example.org/lib")</script>`,
    `<script type="importmap">{"imports":{"react":"https://esm.sh/react"}}</script>`,
    `<base href="https://cdn.example.org/"><script src="a.js"></script>`,
    `<img src="x.png" onerror="import('https://cdn.example.org/a.js')">`,
    `<link rel="modulepreload" href="https://cdn.example.org/a.js">`,
    `<link rel="preload" as="script" href="https://cdn.example.org/a.js">`,
  ];
  const good = [
    `<script src="../../site_libs/quarto.js"></script>`,
    `<script src="https://aura-lab.siue.edu/v2v-hub/a.js"></script>`,
    `<script>/* https://cdn.example.org/a.js */ go(); // see https://cdn.example.org/b.js\n</script>`,
    `<script type="application/json">{"u":"https://cdn.example.org/a.js"}</script>`,
    `<iframe src="https://www.youtube-nocookie.com/embed/x"></iframe>`,
    `<script>f.src="https://www.youtube-nocookie.com/embed/x"; img.src="https://i.ytimg.com/a.png"</script>`,
    `<a href="https://cdn.example.org/a.js">a link to a script</a>`,
    `<link rel="stylesheet" href="https://fonts.googleapis.com/css2">`,
  ];
  return [
    ...bad.filter((h) => outsideScriptsInHtml(h).length === 0).map((h) => `missed: ${h}`),
    ...good.filter((h) => outsideScriptsInHtml(h).length > 0).map((h) => `false alarm: ${h}`),
  ];
}
