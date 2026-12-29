import { readFileSync, mkdirSync, writeFileSync, renameSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
if (!process.argv[2]) {
  console.log("npx --ignore-scripts shadcn@4.24.1 view @coss/chat @coss/avatar > registry.download.json");
  console.log("node refresh.mjs registry.download.json");
} else {
  const registry = JSON.parse(readFileSync(process.argv[2], "utf8").replace(/^\uFEFF/, ""));
  const files = registry.flatMap(item => item.files);
  const paths = [
    "chat/chat-bubble.tsx",
    "chat/chat-conversation.tsx",
    "chat/chat-jump-to-latest-button.tsx",
    "chat/chat-message-bubble.tsx",
    "chat/chat-message-layout.tsx",
    "chat/chat-message-text.tsx",
    "chat/chat-message.tsx",
    "chat/hooks/use-chat-scroll.ts",
    "ui/avatar.tsx",
  ].map(name => "registry/default/" + name);
  const source = paths.map(path => {
    const file = files.find(entry => entry.path === path);
    if (!file?.content) throw new Error("Missing registry entry " + path);
    return [path, file.content.replaceAll("\r\n", "\n").trimEnd() + "\n"];
  });
  for (const [path, content] of source) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path + ".tmp", content);
    renameSync(path + ".tmp", path);
  }
  console.log("Selected", source.length, "official coss source files");
}
