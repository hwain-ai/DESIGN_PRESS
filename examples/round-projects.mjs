import {fileURLToPath} from 'node:url'

// Built-in samples retain their original file associations and ranking behavior.
const folder=name=>fileURLToPath(new URL(name,import.meta.url))
export const examples=new Map([
  ['chat-apps',{folder:folder('./chat-apps'),loadMixer:async()=> (await import('./chat-apps/combine.mjs')).default}],
  ['reading-list',{folder:folder('./reading-list'),legacy:true}]
])
