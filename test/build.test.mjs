import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('one added file reaches the online and offline decks, with markup treated as text', t => {
  const dir = mkdtempSync(join(tmpdir(), 'venn-diagram-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  for (const name of ['site', 'jokes', 'scripts']) cpSync(name, join(dir, name), { recursive: true })
  const example = {
    title: '測試投稿', setup: '這個標籤怎麼唸？', punchline: '</script>！',
    tags: ['爛梗'], explanation: '這只是驗證用的範例。', author: '測試'
  }
  writeFileSync(join(dir, 'jokes', 'test-submission.json'), JSON.stringify(example))
  execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: dir })
  const deck = file => {
    const html = readFileSync(join(dir, '_site', file), 'utf8')
    const data = html.match(/<script type="application\/json" id="catalog">(.*?)<\/script>/s)
    return JSON.parse(data[1])
  }
  const web = deck('index.html')
  const offline = deck('downloads/joke-intersections.html')
  assert.deepEqual(web.jokes, offline.jokes)
  assert.equal(web.jokes.find(j => j.id === 'test-submission').punchline, example.punchline)
  assert.match(offline.artwork.mark, /^data:image\/svg\+xml;base64,/)
})
