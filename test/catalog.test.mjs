import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { buildCatalog, loadCatalog } from '../scripts/catalog.mjs'
import { maskFor, positions, radii, ratingBit, sets } from '../scripts/diagram.mjs'

const images = readdirSync('site/art').filter(x => x.endsWith('.svg')).map(x => x.slice(0, -4))
const sample = {
  title: '飯後散步', setup: '為什麼飯後要散步？', punchline: '因為走路比較慢。',
  explanation: '回答繞開了問題，大家都沉默了。', author: '匿名', tags: ['冷笑話']
}
const validate = changes => buildCatalog([['after-dinner', { ...sample, ...changes }]], images)

test('the six original share IDs keep their default readings', () => {
  const catalog = loadCatalog('jokes', images)
  const lookup = new Map(catalog.map(item => [item.id, item.mask]))
  assert.deepEqual(Array.from('ABCDEF', id => lookup.get(id)), [7, 3, 1, 2, 17, 31])
  assert.equal(lookup.get('F') & ~ratingBit, 23)
})

test('a submission can use just a byline or just a reference', () => {
  assert.equal(validate({})[0].mask, 2)
  const { author, ...anonymous } = sample
  const sources = [{ label: '原作', url: 'https://example.org' }]
  assert.equal(buildCatalog([['source', { ...anonymous, sources }]], images)[0].id, 'source')
  assert.throws(() => buildCatalog([['source', anonymous]], images), /署名/)
})

test('rejects malformed records, paths, invalid links and unknown tags', () => {
  for (const invalid of [
    { title: '' }, { tags: [] }, { tags: ['unknown'] }, { tags: ['冷笑話', '冷笑話'] },
    { tags: '冷笑話' }, { art: '../mark' }, { highlight: '不在台詞裡' }, { typo: true },
    { sources: [{ label: '來源', url: 'javascript:alert(1)' }] },
    { sources: [{ label: '來源', url: 'https://user@example.org' }] }
  ]) assert.throws(() => validate(invalid), /after-dinner.json/)
  for (const id of ['a', '../x', 'two words', 'a--b']) {
    assert.throws(() => buildCatalog([[id, sample]], images), /新檔名/)
  }
})

test('duplicate text needs an explicit, different context even if spelling and punctuation vary', () => {
  const original = ['first', { ...sample, setup: '１！' }]
  const duplicate = { ...sample, setup: '1 ', explanation: '這次換成球場上的互嗆。' }
  assert.throws(() => buildCatalog([original, ['other', duplicate]], images), /重複/)
  assert.throws(() => validate({ variantOf: 'missing' }), /variantOf/)
  assert.throws(() => buildCatalog([original, ['other', { ...original[1], variantOf: 'first' }]], images), /不同情境/)
  const variant = ['other', { ...duplicate, variantOf: 'first' }]
  assert.equal(buildCatalog([variant, original], images).length, 2)
})

test('the pin fits in all 31 intersections and the unclassified area', () => {
  function region(x, y) {
    return maskFor(sets.filter(([, , cx, cy, degrees]) => {
      const angle = degrees * Math.PI / 180
      const dx = x - cx, dy = y - cy
      const u = dx * Math.cos(angle) + dy * Math.sin(angle)
      const v = dy * Math.cos(angle) - dx * Math.sin(angle)
      return (u / radii.rx) ** 2 + (v / radii.ry) ** 2 <= 1
    }).map(([label]) => label))
  }
  assert.equal(positions.length, 2 ** sets.length)
  for (const [index, [x, y, scale = .94]] of positions.entries()) {
    assert.equal(region(x, y), index)
    for (let i = 0; i < 360; i++) {
      const t = i * Math.PI / 180
      assert.equal(region(x + 30 * scale * Math.cos(t), y + 30 * scale * Math.sin(t)), index)
    }
  }
})

test('the contribution guide includes a working example', () => {
  const guide = readFileSync('CONTRIBUTING.md', 'utf8')
  const example = JSON.parse(guide.split('~~~json')[1].split('~~~')[0])
  assert.equal(buildCatalog([['example', example]], images).length, 1)
})
