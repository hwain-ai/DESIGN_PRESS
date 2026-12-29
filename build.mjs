import {fileURLToPath} from 'node:url'
import {render} from './skills/design-studio/scripts/render.mjs'

const local = path => fileURLToPath(new URL(path, import.meta.url))
const demos = [
  ['chat-apps', 'Chat-App-Studio.html', ['screens.js']],
  ['source-chat', 'Source-Chat-Studio.html', []],
  ['ai-chat', 'AI-Chat-Studio.html', ['art.js','chat.js']],
  ['reading-list', 'Reading-List-Studio.html', []],
]
for (const [name, file, extra] of demos) {
  for (const dest of [file, 'skills/design-studio/assets/' + file]) {
    render(local('examples/' + name), local(dest), extra, {legacy: ['ai-chat','reading-list'].includes(name)})
  }
}
