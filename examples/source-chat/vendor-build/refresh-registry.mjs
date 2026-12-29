// Explicit, optional maintenance action. Offline builds use the reviewed snapshots as-is.
import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const members = [
  "p-composer-8",
  "p-composer-4",
  "p-composer-9",
  "p-composer-11",
  "p-composer-1",
  "p-composer-10",
  "p-composer-6",
  "p-composer-5",
  "p-composer-2",
  "p-composer-12",
  "composer",
  "composer-editor",
  "composer-query",
  "composer-clipboard",
  "composer-document",
  "use-composer-editor",
  "button",
  "spinner",
  "scroll-area"
];
const root = fileURLToPath(new URL(".", import.meta.url));
process.chdir(root);
if (!process.argv[2]) {
  const names = members.map(name => "@coss/" + name).join(" ");
  console.log("npx --ignore-scripts shadcn@4.24.1 view " + names + " > registry.download.json");
  console.log("node refresh-registry.mjs registry.download.json");
} else {
  const received = JSON.parse(readFileSync(process.argv[2], "utf8").replace(/^\uFEFF/, ""));
  const changes = new Map();
  for (const name of members) {
    const item = received.find(i => i.name === name);
    if (!item?.files?.length) throw new Error("No files for @coss/" + name);
    for (const file of item.files) {
      if (!/^registry\/default\/(particles|ui|hooks|lib|chat-demo)\/[a-z0-9-]+\.tsx?$/.test(file.path)) {
        throw new Error("Unexpected source path: " + file.path);
      }
      const path = resolve(root,file.path);
      const oldSource = readFileSync(path, "utf8").replaceAll("\r\n","\n");
      const nextSource = file.content.trimEnd().replaceAll("\r\n","\n")+"\n";
      if (nextSource !== oldSource) changes.set(path,nextSource);
    }
  }
  // Only update tracked source files after all input paths have passed validation.
  for (const [path,source] of changes) {
    writeFileSync(path + ".tmp", source, { flag: "wx" });
    renameSync(path + ".tmp",path);
  }
  console.log("Updated",changes.size,"registry sources. Review changes before rebuilding.");
}
