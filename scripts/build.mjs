import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { loadCatalog } from './catalog.mjs'
import { positions, radii, ratingBit, sets } from './diagram.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = join(root, 'site')
const output = join(root, '_site')
const read = name => readFileSync(join(source, name), 'utf8')
const images = readdirSync(join(source, 'art')).filter(f => f.endsWith('.svg'))
const jokes = loadCatalog(join(root, 'jokes'), images.map(f => f.slice(0, -4)))
const automatic = jokes.filter(joke => joke.auto)
for (const joke of automatic) console.log('自動分類 ' + joke.id + ' ' + joke.title + ' → ' + joke.tags.join('、'))
const data = { jokes, sets, positions, radii, ratingBit }

// One payload for the entire deck. Text from contributors must never close the script tag.
function embed(html, payload) {
  const json = JSON.stringify(payload).replaceAll('<', '\\u003c')
  return html.replace('<!-- catalog -->', () => '<script type="application/json" id="catalog">' + json + '</script>')
}

mkdirSync(join(output, 'art'), { recursive: true })
mkdirSync(join(output, 'downloads'), { recursive: true })
const posters = ['png', 'pdf', 'svg'].map(ext => 'downloads/joke-overlaps.' + ext)
for (const file of ['style.css', 'jokes.js', 'preview.png', ...posters, ...images.map(f => 'art/' + f)]) {
  copyFileSync(join(source, file), join(output, file))
}
const template = read('index.html')
writeFileSync(join(output, 'index.html'), embed(template, data))

// Bundle the same deck with its illustrations for the single-file download.
// External resources (posters and references) still point to their online locations.
const artwork = Object.fromEntries(images.map(file => [
  file.slice(0, -4), 'data:image/svg+xml;base64,' + readFileSync(join(source, 'art', file)).toString('base64')
]))
const offline = template
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + read('style.css') + '</style>')
  .replaceAll(/"(?:art\/)([\w-]+)\.svg"/g, (_, name) => '"' + artwork[name] + '"')
  .replaceAll('"downloads/', '"https://tmt514.github.io/venn-diagram-examples/downloads/')
  .replace('<script src="jokes.js"></script>', () => '<script>' + read('jokes.js') + '</script>')
writeFileSync(join(output, 'downloads/joke-intersections.html'), embed(offline, { ...data, artwork }))
console.log('已驗證並合併 ' + jokes.length + ' 則笑話，完成 _site/ 和離線版。')
