import {readProject,readSources} from '../../skills/design-studio/scripts/project.mjs'
import {fileURLToPath} from 'node:url'
import {readCriteria} from '../../skills/design-studio/scripts/criteria.mjs'

// Keep the original import for existing consumers. Ranking is now portable project data.
const folder=fileURLToPath(new URL('.',import.meta.url))
export default readCriteria(folder,readProject(folder),readSources(folder)).mixer
