import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..', '..');
const distDir = path.resolve(projectRoot, process.env.DIST_DIR || 'dist');
const mountPrefix = (process.env.BASE_PATH || '/coral-gardens').replace(/\/+$/, '');
const port = Number(process.env.PORT || 4179);
const host = process.env.HOST || '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function sendNotFound(res) {
  const custom404 = path.join(distDir, '404.html');
  if (fs.existsSync(custom404) && fs.statSync(custom404).isFile()) {
    const body = fs.readFileSync(custom404);
    res.writeHead(404, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(body);
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('404 Not Found');
}

function serveFile(res, filePath, statusCode = 200) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const data = fs.readFileSync(filePath);
  res.writeHead(statusCode, {
    'Content-Type': contentType,
    'Content-Length': data.byteLength,
    'Cache-Control': 'no-store',
  });
  res.end(data);
}

const server = http.createServer((req, res) => {
  try {
    const parsedUrl = new URL(req.url || '/', `http://${host}:${port}`);
    const pathname = decodeURIComponent(parsedUrl.pathname);

    if (pathname === '/__health') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('ok');
      return;
    }

    // Strict GitHub Pages subpath enforcement: anything outside /coral-gardens returns 404
    if (pathname === mountPrefix) {
      res.writeHead(301, { Location: `${mountPrefix}/${parsedUrl.search}` });
      res.end();
      return;
    }

    if (!pathname.startsWith(`${mountPrefix}/`)) {
      sendNotFound(res);
      return;
    }

    const relativeSubpath = pathname.slice(`${mountPrefix}/`.length);
    const resolvedPath = path.resolve(distDir, relativeSubpath);

    // Prevent directory traversal outside distDir
    if (resolvedPath !== distDir && !resolvedPath.startsWith(`${distDir}${path.sep}`)) {
      sendNotFound(res);
      return;
    }

    if (pathname.endsWith('/')) {
      const indexFile = path.join(resolvedPath, 'index.html');
      if (fs.existsSync(indexFile) && fs.statSync(indexFile).isFile()) {
        serveFile(res, indexFile, 200);
        return;
      }
      sendNotFound(res);
      return;
    }

    if (fs.existsSync(resolvedPath)) {
      const stat = fs.statSync(resolvedPath);
      if (stat.isFile()) {
        serveFile(res, resolvedPath, 200);
        return;
      }
      if (stat.isDirectory()) {
        const indexFile = path.join(resolvedPath, 'index.html');
        if (fs.existsSync(indexFile) && fs.statSync(indexFile).isFile()) {
          res.writeHead(301, { Location: `${pathname}/${parsedUrl.search}` });
          res.end();
          return;
        }
      }
    }

    sendNotFound(res);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Internal Server Error: ${err instanceof Error ? err.message : String(err)}`);
  }
});

server.listen(port, host, () => {
  console.log(`GitHub Pages subpath server serving ${distDir} at http://${host}:${port}${mountPrefix}/`);
});
