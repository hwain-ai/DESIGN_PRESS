import {readProject} from '../../skills/design-studio/scripts/project.mjs'
import {fileURLToPath} from 'node:url'
import {createMixer} from '../../skills/design-studio/scripts/combine.mjs'

const menu=n=>[1,5,6].includes(n)?'top':[2,4].includes(n)?'rail':'list'
function score(mix,constraints){
  const [layout,nav,,type,answer,composer]=mix
  const history=mix.reduce((sum,n,i)=>sum+(constraints[i].scores?.[n]??0),0)
  // Preserve menu footprint and leave room for photos next to a document pane.
  const cramped=[2,7,9].includes(layout)&&[0,4].includes(answer)
  const fit=layout===nav?3:menu(layout)===menu(nav)?2:0
  return history*10+fit+2*(type===answer)+(answer===composer)-3*cramped
}

const {catalog,axes}=readProject(fileURLToPath(new URL('.',import.meta.url)))
const chatMixes=createMixer({size:catalog.length,axisCount:axes.length,score,diversity:[0,4]})
export default chatMixes
