import { once } from 'node:events'
import { server } from '../scripts/preview.mjs'

// Run the preview in-process, so cleanup doesn't depend on taskkill on Windows.
export default async function setup() {
  server.listen(4174, '127.0.0.1')
  await once(server, 'listening')
  return async () => {
    server.close()
    server.closeAllConnections()
    await once(server, 'close')
  }
}
