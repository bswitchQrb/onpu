import { build, createServer } from 'vite'
import { describe, expect, it } from 'vitest'

const BEACON = 'https://static.cloudflareinsights.com/beacon.min.js'

describe('Cloudflare Web Analytics の計測タグ', () => {
  it('本番ビルドの index.html に 1 つだけ入る', async () => {
    const result = await build({ logLevel: 'silent', build: { write: false } })
    const outputs = [result].flat().flatMap((r) => ('output' in r ? r.output : []))
    const html = outputs.find((o) => o.fileName === 'index.html')
    const source = html?.type === 'asset' ? String(html.source) : ''

    expect(source.split(BEACON)).toHaveLength(2)
    expect(source).toMatch(/data-cf-beacon=(["']).*token.*[0-9a-f]{32}.*\1/)
    expect(source).toContain('<div id="root"></div>')
  }, 60_000)

  it('開発サーバーの index.html には入らない', async () => {
    const server = await createServer({
      logLevel: 'silent',
      server: { middlewareMode: true, ws: false },
    })
    try {
      const html = await server.transformIndexHtml('/', '<html><head></head><body></body></html>')
      expect(html).not.toContain(BEACON)
    } finally {
      await server.close()
    }
  }, 60_000)
})
