import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname } from 'node:path'

// Smoke проверяет production dist по HTTP, не заменяет браузерный сценарий.
test('smoke: сборка отдаёт HTML, JS, CSS и локальные ресурсы', async () => {
  const root = resolve('dist')
  const server = createServer(async (req, res) => {
    try {
      const target = resolve(root, '.' + (req.url === '/' ? '/index.html' : req.url))
      if (!target.startsWith(root + '/')) { res.writeHead(403).end(); return }
      const data = await readFile(target)
      res.writeHead(200).end(data)
    } catch { res.writeHead(404).end() }
  })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    const base = `http://127.0.0.1:${server.address().port}/`
    const response = await fetch(base)
    assert.equal(response.status, 200)
    const html = await response.text()
    assert.match(html, /id="root"/)
    const assets = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(match => match[1]).filter(path => !path.startsWith('http'))
    assert.ok(assets.some(path => extname(path) === '.js'))
    assert.ok(assets.some(path => extname(path) === '.css'))
    for (const asset of assets) {
      const result = await fetch(new URL(asset, base))
      assert.equal(result.status, 200, asset)
      assert.ok((await result.arrayBuffer()).byteLength > 0, asset)
    }
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)) }
})
