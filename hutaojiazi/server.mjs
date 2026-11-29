import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const game = fileURLToPath(new URL('.', import.meta.url));
const ink = path.resolve(game, '../node_modules/@shapeshift-labs/ink-studio');
const types = {
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
};
const port = Number(process.env.PORT || 4176);
http
  .createServer(async (req, res) => {
    try {
      const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const library = url.startsWith('/ink/');
      const root = library ? ink : game;
      const file = path.resolve(
        root,
        '.' + (library ? url.slice(4) : url === '/' ? '/index.html' : url),
      );
      if (!file.startsWith(path.resolve(root) + path.sep) || !types[path.extname(file)]) throw Error();
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] + '; charset=utf-8' }).end(data);
    } catch {
      res.writeHead(404).end('Resource unavailable');
    }
  })
  .listen(port, '127.0.0.1', () => console.log('音乐盒已打开 http://127.0.0.1:' + port));
