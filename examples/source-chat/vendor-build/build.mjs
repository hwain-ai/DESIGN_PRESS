import { readFileSync, writeFileSync, mkdirSync, readdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";

const root = fileURLToPath(new URL(".", import.meta.url));
process.chdir(root);
const read = path => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const bundle = await build({
  entryPoints: ["entry.jsx"],
  alias: { "@": root },
  bundle: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  minify: true,
  legalComments: "eof",
  charset: "utf8",
  target: "es2022",
  format: "iife",
  metafile: true,
  write: false
});
const styles = await postcss([tailwind({base: root, optimize: true})])
  .process(read("theme.css"), { from: join(root,"theme.css"), map: false });
const sources = [
  "DESIGN_PRESS · official coss ui examples",
  "Source: https://github.com/cosscom/ui",
  "Components: https://coss.com/ui/docs/components/composer",
  "Registry snapshots from shadcn CLI 4.24.1, 2026-12-29",
  "Sources: https://coss.com/ui/r/{name}.json (see refresh-registry.mjs)",
  "Theme: packages/ui/src/styles/globals.css (theme/base, local source paths)",
  "Utility: apps/ui/registry/default/lib/utils.ts",
  read("coss.LICENSE"),
];
const included = new Set(["tailwindcss"]);
for (const path of Object.keys(bundle.metafile.inputs)) {
  const name = path.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)\//)?.[1];
  if (name) included.add(name);
}
for (const name of [...included].sort()) {
  const dir = join("node_modules", name);
  const pkg = JSON.parse(read(join(dir, "package.json")));
  const license = readdirSync(dir).find(s => /^license(\.md|\.txt)?$/i.test(s));
  if (!license) throw new Error("Missing license for " + name);
  sources.push(name + " " + pkg.version + "\n" + read(join(dir, license)));
}
const notice = sources.map(s=>s.replace(/[ \t]+$/gm,"").trim()).join("\n\n")+"\n";
const licenseComment = "/*!\n" + notice.replaceAll("*/", "* /") + "*/\n";
const output = {
  "vendor.js": licenseComment + bundle.outputFiles[0].text,
  "vendor.css": styles.css,
  "NOTICE.txt": notice
};
mkdirSync("dist", {recursive:true});
for (const [name, content] of Object.entries(output)) {
  const file = join("dist", name);
  if (/<\/(?:script|style)\b/i.test(content)) throw new Error("Unsafe inline markup in "+name);
  writeFileSync(file+".tmp", content.trimEnd()+"\n");
  renameSync(file+".tmp", file);
  console.log(name, Buffer.byteLength(content));
}
