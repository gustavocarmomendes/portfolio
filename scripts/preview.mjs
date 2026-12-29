import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
const port = Number(process.env.PORT || 4173)
const root = resolve('out')
const base = process.env.NEXT_PUBLIC_BASE_PATH || ''
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.json': 'application/json',
  '.txt': 'text/plain',
}
export const server = createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://127.0.0.1')
    if (pathname === base) {
      res.writeHead(308, { Location: base + '/' }).end()
      return
    }
    if (!pathname.startsWith(base + '/')) throw new Error()
    const file = resolve(
      root,
      decodeURIComponent(pathname.slice(base.length + 1)) + (pathname.endsWith('/') ? 'index.html' : ''),
    )
    if (!file.startsWith(root + sep)) throw new Error()
    const data = await readFile(file)
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Content-Length': data.length,
    })
    res.end(req.method === 'HEAD' ? undefined : data)
  } catch {
    res.writeHead(404).end('404')
  }
})

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  server.listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + base + '/'))
}
