import { readFileSync, writeFileSync, mkdirSync, readdirSync, renameSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";

const root = fileURLToPath(new URL(".", import.meta.url));
const common = "../../source-chat/vendor-build";
process.chdir(root);
const read = path => readFileSync(path,"utf8").replaceAll("\r\n","\n");
const shared = [
  "lib/composer-clipboard.ts", "lib/composer-document.ts", "lib/composer-editor.ts",
  "lib/composer-query.ts", "lib/utils.ts", "hooks/use-composer-editor.ts",
  "ui/composer.tsx", "ui/button.tsx", "ui/scroll-area.tsx", "ui/spinner.tsx",
];
for (const name of shared) {
  const source = "registry/default/" + name;
  mkdirSync(dirname(".shared/" + source), {recursive:true});
  writeFileSync(".shared/" + source, read(common + "/" + source));
}
const bundle = await build({
  entryPoints:["entry.jsx"], alias:{"@":join(root,".shared")}, bundle:true,
  jsx:"automatic", define:{"process.env.NODE_ENV":'"production"'}, minify:true,
  legalComments:"eof", charset:"utf8", target:"es2022", format:"iife", metafile:true, write:false
});
const styles = await postcss([tailwind({base:root,optimize:true})]).process(
  read(common+"/theme.css")+"\n"+read("conversation.css"), {from:join(root,"conversation.css"),map:false}
);
const notices = [
  "DESIGN_PRESS · coss Chat UI",
  "Source: https://github.com/cosscom/ui",
  "https://coss.com/ui/docs/chat · Minimal conversation (adapted for local demo)",
  "https://coss.com/ui/r/chat.json and https://coss.com/ui/r/avatar.json",
  "Shared composer and theme: examples/source-chat/vendor-build",
  read(common+"/coss.LICENSE"),
];
const included = new Set(["tailwindcss"]);
for (const path of Object.keys(bundle.metafile.inputs)) {
  const name=path.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1];
  if(name) included.add(name);
}
for(const name of [...included].sort()){
  const dir=join("node_modules",name);
  const pkg=JSON.parse(read(join(dir,"package.json")));
  const license=readdirSync(dir).find(file=>/^license(\.md|\.txt)?$/i.test(file));
  if(!license) throw new Error("Missing license for "+name);
  notices.push(name+" "+pkg.version+"\n"+read(join(dir,license)));
}
const notice=notices.map(s=>s.replace(/[ \t]+$/gm,"").trim()).join("\n\n")+"\n";
mkdirSync("dist",{recursive:true});
for (const [name,content] of Object.entries({
  "vendor.js":"/*!\n"+notice.replaceAll("*/","* /")+"*/\n"+bundle.outputFiles[0].text,
  "vendor.css":styles.css, "NOTICE.txt":notice
})){
  if(/<\/(?:script|style)\b/i.test(content))throw new Error("Unsafe inline tag in "+name);
  const file=join("dist",name);
  writeFileSync(file+".tmp",content.trimEnd()+"\n");
  renameSync(file+".tmp",file);
  console.log(name,Buffer.byteLength(content));
}
