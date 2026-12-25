// Rebuild the printable PDF of each R cheat sheet from its page.
//
//   quarto run tools/cheat-sheet-pdfs.ts            all sheets
//   quarto run tools/cheat-sheet-pdfs.ts ggplot2    one sheet
//
// Run it after any edit to a .qmd or picture in resources/cheat-sheets/. The site render does not
// build these files, so a sheet that is edited and not rebuilt keeps its old words in the PDF.
//
// The PDF/UA setting tags the file, gives it a language, and shows its title in the window. It also
// stops the build when a picture has no description or a heading level is skipped.

import { basename, fromFileUrl, join } from "stdlib/path";
import { copySync } from "stdlib/fs";

const dir = join(fromFileUrl(new URL("..", import.meta.url)), "resources", "cheat-sheets");
const quarto = Deno.env.get("QUARTO_BIN_PATH")
  ? join(Deno.env.get("QUARTO_BIN_PATH")!, Deno.build.os === "windows" ? "quarto.exe" : "quarto")
  : "quarto";
const asked = Deno.args.map((a) => basename(a).replace(/\.(qmd|pdf)$/, ""));
const sheets = [...Deno.readDirSync(dir)].map((e) => e.name)
  .filter((n) => n.endsWith(".qmd") && n !== "index.qmd").map((n) => n.slice(0, -4)).sort();
const unknown = asked.filter((a) => !sheets.includes(a));
if (unknown.length) {
  console.error(`No such sheet: ${unknown.join(", ")}. Sheets: ${sheets.join(", ")}`);
  Deno.exit(1);
}

let failed = 0;
for (const name of asked.length ? asked : sheets) {
  // A folder of its own, so the site's project settings do not apply.
  const tmp = Deno.makeTempDirSync({ prefix: `sheet-${name}-` });
  copySync(join(dir, "images"), join(tmp, "images"));
  Deno.copyFileSync(join(dir, `${name}.qmd`), join(tmp, `${name}.qmd`));
  Deno.writeTextFileSync(
    join(tmp, "_quarto.yml"),
    "project:\n  type: default\nlang: en-US\nformat:\n  typst:\n    papersize: us-letter\n    pdf-standard: ua-1\n",
  );
  const run = new Deno.Command(quarto, {
    args: ["render", `${name}.qmd`, "--to", "typst"], cwd: tmp, stdout: "piped", stderr: "piped",
  }).outputSync();
  if (run.success) {
    Deno.copyFileSync(join(tmp, `${name}.pdf`), join(dir, `${name}.pdf`));
    console.log(`built ${name}.pdf`);
  } else {
    failed++;
    console.error(`FAILED ${name}\n${new TextDecoder().decode(run.stderr).trim().split("\n").slice(-6).join("\n")}`);
  }
  Deno.removeSync(tmp, { recursive: true });
}
Deno.exit(failed ? 1 : 0);
