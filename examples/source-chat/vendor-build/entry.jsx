import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import Example0 from "./registry/default/particles/p-composer-8.tsx";
import Example1 from "./registry/default/particles/p-composer-4.tsx";
import Example2 from "./registry/default/particles/p-composer-9.tsx";
import Example3 from "./registry/default/particles/p-composer-11.tsx";
import Example4 from "./registry/default/particles/p-composer-1.tsx";
import Example5 from "./registry/default/particles/p-composer-10.tsx";
import Example6 from "./registry/default/particles/p-composer-6.tsx";
import Example7 from "./registry/default/particles/p-composer-5.tsx";
import Example8 from "./registry/default/particles/p-composer-2.tsx";
import Example9 from "./registry/default/particles/p-composer-12.tsx";

const examples = new Map([
  ["p-composer-8", Example0],
  ["p-composer-4", Example1],
  ["p-composer-9", Example2],
  ["p-composer-11", Example3],
  ["p-composer-1", Example4],
  ["p-composer-10", Example5],
  ["p-composer-6", Example6],
  ["p-composer-5", Example7],
  ["p-composer-2", Example8],
  ["p-composer-12", Example9],
]);

window.mountComposer = function mountComposer(root, id) {
  const Example = examples.get(id);
  if (!Example) throw new Error("Unknown composer: " + id);
  const app = createRoot(root);
  flushSync(() => app.render(<Example />));
  return () => app.unmount();
};
