// Backward-compatible API for callers of the original chat example.
import {fileURLToPath} from 'node:url'
import {readProject} from '../../skills/design-studio/scripts/project.mjs'
import {createRounds} from '../../skills/design-studio/scripts/rounds.mjs'
import chatMixes from './combine.mjs'

const project=readProject(fileURLToPath(new URL('.',import.meta.url)))
export const {prepare,readFeedback}=createRounds(project,chatMixes)
