import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { IncomingMessage } from 'node:http';

/**
 * Serves /api/* in `vite dev` with the exact same handlers Netlify runs in production,
 * so the whole app works locally without the Netlify CLI.
 */
function localApi(): Plugin {
  return {
    name: 'bemine-local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next();
        try {
          const { route } = await server.ssrLoadModule('/netlify/lib/handlers.ts');
          const body = await readBody(req);
          const request = new Request(new URL(req.url, 'http://localhost'), {
            method: req.method,
            headers: req.headers as Record<string, string>,
            body: body.length && req.method !== 'GET' && req.method !== 'HEAD' ? new Uint8Array(body) : undefined,
          });
          const response: Response = await route(request);
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (err) {
          server.config.logger.error(String(err));
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'internal' }));
        }
      });
    },
  };
}

function readBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

/** Social crawlers need an absolute og:image URL. Netlify exposes the site URL as `URL` at build time. */
function siteUrl(): Plugin {
  return {
    name: 'bemine-site-url',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', (process.env.URL ?? '').replace(/\/$/, '')),
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApi(), siteUrl()],
  resolve: { alias: { '@': '/src' } },
});
