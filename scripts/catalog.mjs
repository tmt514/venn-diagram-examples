import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { maskFor, tags } from './diagram.mjs'
import { inferTags } from './classify.mjs'

const required = ['title', 'setup', 'punchline', 'explanation']
const optional = ['highlight', 'author', 'art', 'variantOf']
const fields = [...required, ...optional, 'tags', 'sources']
const isText = value => typeof value === 'string' && value.trim().length > 0
const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu, '')
const signature = ({ setup, punchline }) => normalize(setup + punchline)

function validSource(source) {
  if (!isText(source?.label) || !isText(source.url) || Object.keys(source).length !== 2) return false
  try {
    const url = new URL(source.url)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch {
    return false
  }
}

export function buildCatalog(records, illustrations) {
  const catalog = new Map()
  const originals = new Map()
  for (const [id, item] of records) {
    const fail = message => { throw new Error('jokes/' + id + '.json — ' + message) }
    if (!/^(?:[A-X]|[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(id) || /^[a-x]$/.test(id)) {
      fail('新檔名請用小寫英文字母、數字和連字號，並保留 A 到 X 給精選範例')
    }
    if (!item || typeof item !== 'object' || Array.isArray(item)) fail('每個檔案請放一則 JSON 物件')
    for (const field of Object.keys(item)) {
      if (!fields.includes(field)) fail('不認得欄位 ' + field)
    }
    for (const field of [...required, ...optional.filter(field => field in item)]) {
      if (!isText(item[field])) fail(field + ' 請填入文字')
    }
    const auto = !('tags' in item)
    const labels = auto ? inferTags(item) : item.tags
    if (auto && !labels.length) fail('情境線索不足，請補充 explanation 或明確填寫 tags')
    if (!Array.isArray(labels) || !labels.length || labels.some(tag => !tags.includes(tag))) {
      fail('tags 請至少選一項，可選 ' + tags.join('、'))
    }
    if (new Set(labels).size !== labels.length) fail('tags 有重複分類')
    if (item.highlight && !item.punchline.includes(item.highlight)) fail('highlight 必須出現在 punchline 裡')
    if (item.art && !illustrations.includes(item.art)) fail('找不到插圖 ' + item.art)
    if ('sources' in item && (!Array.isArray(item.sources) || !item.sources.every(validSource))) {
      fail('sources 每筆請填 label 和有效的 HTTPS 網址 url')
    }
    if (!item.author && !item.sources?.length) fail('請提供署名 author 或出處 sources')
    const key = signature(item)
    if (!item.variantOf) {
      if (originals.has(key)) fail('台詞與 ' + originals.get(key) + ' 重複。若要比較不同情境，請參考 variantOf')
      originals.set(key, id)
    }
    catalog.set(id, { ...item, id, tags: labels, auto, mask: maskFor(labels) })
  }

  // Check variants after all files are read, independent of filename order.
  const contexts = new Set()
  for (const item of catalog.values()) {
    const key = signature(item)
    const context = JSON.stringify([key, normalize(item.explanation)])
    if (item.variantOf && item.variantOf !== originals.get(key)) {
      throw new Error('jokes/' + item.id + '.json — variantOf 必須指向台詞相同的原始範例')
    }
    if (contexts.has(context)) throw new Error('jokes/' + item.id + '.json — 相同台詞需說明不同情境')
    contexts.add(context)
  }
  return [...catalog.values()]
}

export function loadCatalog(directory, illustrations) {
  const entries = readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.name !== '.DS_Store')
    .sort((a, b) => {
      const curated = entry => Number(/^[A-X]\.json$/.test(entry.name))
      return curated(b) - curated(a) || a.name.localeCompare(b.name, 'en')
    })
  const records = entries.map(entry => {
    if (!entry.isFile() || !entry.name.endsWith('.json')) throw new Error('jokes/ 只接受 JSON 檔案，請檢查 ' + entry.name)
    try {
      return [entry.name.slice(0, -5), JSON.parse(readFileSync(join(directory, entry.name), 'utf8'))]
    } catch (error) {
      throw new Error('jokes/' + entry.name + ' — ' + error.message)
    }
  })
  for (const id of 'ABCDEF') {
    if (!records.some(([key]) => key === id)) throw new Error('找不到原始範例 ' + id)
  }
  return buildCatalog(records, illustrations)
}
