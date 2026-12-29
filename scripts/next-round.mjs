// Repository entry point. The installed skill also works independently with --project.
import {main} from '../skills/design-studio/scripts/next-round.mjs'
import {examples} from '../examples/round-projects.mjs'

await main(examples)
