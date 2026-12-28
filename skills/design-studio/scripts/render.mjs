import {mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const shared = fileURLToPath(new URL('../assets/shared/', import.meta.url))
const read = (folder, name) => readFileSync(join(folder, name), 'utf8').replaceAll('\r\n','\n')

// Only use reviewed local project code. The generated page executes these scripts.
export function render(folder, destination, extraScripts = []) {
  if (!destination.endsWith('.html') || extraScripts.some(name => !/^[\w-]+\.js$/.test(name))) {
    throw new Error('출력 HTML 경로와 프로젝트 안의 추가 스크립트 파일명을 확인하세요.')
  }
  const js = [
    read(shared, 'icons.js'), ...extraScripts.map(name => read(folder, name)),
    read(folder, 'example.js'), read(shared, 'studio.js')
  ].join('\n')
  const css = read(shared, 'studio.css') + '\n' + read(folder, 'example.css')
  if (/<\/script\b/i.test(js) || /<\/style\b/i.test(css)) throw new Error('닫는 태그를 소스 코드에서 이스케이프하세요.')
  const html = read(shared, 'layout.html')
    .replace('/*STYLE*/', () => css)
    .replace('/*SCRIPT*/', () => js)
  mkdirSync(dirname(destination), {recursive:true})
  writeFileSync(destination + '.tmp', html)
  renameSync(destination + '.tmp', destination)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , folder, target, ...extras] = process.argv
  if (!folder || !target) throw new Error('node render.mjs <예제 폴더> <출력.html> [추가.js ...]')
  render(resolve(folder), resolve(target), extras)
}
