import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { createGzip } from "node:zlib";

const root = resolve("out");
const types = { ".html":"text/html; charset=utf-8", ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".webmanifest":"application/manifest+json", ".png":"image/png", ".jpg":"image/jpeg", ".webp":"image/webp", ".svg":"image/svg+xml", ".woff2":"font/woff2", ".txt":"text/plain; charset=utf-8", ".xml":"application/xml; charset=utf-8" };
export function createPreviewServer() {
  return createServer(async (req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
    catch { res.writeHead(400).end(); return; }
    let file = resolve(root, "." + pathname);
    if (!(file === root || file.startsWith(root + sep))) { res.writeHead(403).end(); return; }
    let status = 200;
    try {
      if ((await stat(file)).isDirectory()) file = resolve(file, "index.html");
      await stat(file);
    } catch {
      file = resolve(root, "404.html");
      status = 404;
    }
    const type = types[extname(file)] || "application/octet-stream";
    const compress = /^(text\/|application\/(json|manifest))/i.test(type) && /(?:^|,\s*)gzip(?:,|$)/i.test(req.headers["accept-encoding"] ?? "");
    res.writeHead(status, {
      "Content-Type": type,
      "Vary": "Accept-Encoding",
      ...(compress ? { "Content-Encoding": "gzip" } : {}),
      "Cache-Control": pathname.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "no-cache",
  });
  if (req.method === "HEAD") { res.end(); return; }
  const stream = createReadStream(file);
  stream.on("error", () => res.end());
  if (compress) stream.pipe(createGzip()).pipe(res);
  else stream.pipe(res);
  });
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const port = Number(process.env.PORT || 3000);
  createPreviewServer().listen(port, process.env.HOST || "127.0.0.1", () => console.log("Static build available on port", port));
}
