import {fileURLToPath} from 'node:url'

// Only resolve the locations of built-in samples. Their ranking rules travel with the project.
const folder=name=>fileURLToPath(new URL(name,import.meta.url))
export const examples=new Map([
  ['lumi-image',{folder:folder('./image-chat')}],
  ['chat-apps',{folder:folder('./chat-apps')}],
  ['reading-list',{folder:folder('./reading-list'),legacy:true}]
])
