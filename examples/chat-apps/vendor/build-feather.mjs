// Keep the offline map byte-for-byte reproducible from the official npm archive.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const version = '4.29.2'
const integrity = 'sha512-0TaCFTnBTVCz6U+baY2UJNKne5ifGh7sMG4ZC2LoBWCZdIyPa+y6UiR4lEYGws1JOFWdee8KAsAIvu0VcXqiqA=='
const path = file => fileURLToPath(new URL(file, import.meta.url))
const archive = path('feather-icons-' + version + '.tgz')
const digest = createHash('sha512').update(readFileSync(archive)).digest('base64')
if ('sha512-' + digest !== integrity) throw Error('Feather npm archive does not match its published integrity value.')
const read = file => execFileSync('tar', ['-xOf', archive, 'package/' + file], {encoding:'utf8'}).replaceAll('\r\n','\n')
const icons = JSON.parse(read('dist/icons.json'))
const license = read('LICENSE').trim()
if (Object.keys(icons).length !== 287 || !icons.menu || !icons['message-square']) throw Error('Unexpected icon list.')
const output = [
  '/*! Feather Icons ' + version + ' · https://github.com/feathericons/feather',
  ' * Source: https://registry.npmjs.org/feather-icons/-/feather-icons-' + version + '.tgz (package/dist/icons.json)',
  license, '*/',
  'const featherIcons = ' + JSON.stringify(icons, null, 2) + ';', ''
].join('\n')
if (/<\/(script|style)\b/i.test(output)) throw Error('Unexpected inline closing tag.')
writeFileSync(path('feather.js.tmp'), output)
renameSync(path('feather.js.tmp'), path('feather.js'))
console.log('Feather ' + version + ' · ' + Object.keys(icons).length + ' icons')
