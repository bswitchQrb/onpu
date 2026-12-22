import type { Plugin } from 'vite'

/** Cloudflare Web Analytics の計測タグを入れる（本番ビルドのみ） */
export function webAnalytics(token: string): Plugin {
  return {
    name: 'web-analytics',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'script',
        attrs: {
          type: 'module',
          src: 'https://static.cloudflareinsights.com/beacon.min.js',
          'data-cf-beacon': JSON.stringify({ token }),
        },
        injectTo: 'head',
      },
    ],
  }
}
