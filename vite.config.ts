import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function coupleConfigAutoSyncPlugin(): Plugin {
  return {
    name: 'couple-config-auto-sync',
    configureServer(server) {
      server.middlewares.use('/__sync_couple_config', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end('Method Not Allowed');
          return;
        }
        let body = '';
        req.on('data', (chunk) => {
          body += chunk.toString();
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            if (typeof parsed?.tsSource === 'string' && parsed.tsSource.includes('defaultCoupleConfig')) {
              const targetPath = path.resolve(__dirname, 'src/data/coupleConfig.ts');
              const existing = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : '';
              if (existing !== parsed.tsSource) {
                fs.writeFileSync(targetPath, parsed.tsSource, 'utf8');
              }
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: true }));
              return;
            }
          } catch {
            // ignore malformed payload
          }
          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false }));
        });
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), coupleConfigAutoSyncPlugin()],
});
