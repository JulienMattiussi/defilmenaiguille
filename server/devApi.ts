import { existsSync } from 'node:fs'
import type { Plugin } from 'vite'

/** Serves api/*.ts under /api in `vite` dev, as Vercel does in production */
export function devApi(): Plugin {
  return {
    name: 'dev-api',
    configureServer(server) {
      // Vercel injects the token in production; locally it lives in .env.local
      if (existsSync('.env.local')) process.loadEnvFile('.env.local')
      server.middlewares.use(async (req, res, next) => {
        const route = /^\/api\/(\w+)$/.exec(req.url?.split('?')[0] ?? '')?.[1]
        if (!route) return next()
        try {
          const handlers = await server.ssrLoadModule(`/api/${route}.ts`)
          const handler = handlers[req.method ?? 'GET'] as
            ((request: Request) => Promise<Response>) | undefined
          if (!handler) {
            res.statusCode = 405
            return res.end()
          }
          const response = await handler(new Request(`http://localhost${req.url}`))
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          next(error)
        }
      })
    },
  }
}
