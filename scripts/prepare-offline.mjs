import { copyFile, readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join, relative, sep } from "node:path";

const root = "out";

// The static client requests dotted segment paths. Some exports store those segments in directories.
for (const file of await readdir(root, { recursive: true, withFileTypes: true })) {
  if (!file.isFile() || !file.name.endsWith(".txt")) continue;
  const source = join(file.parentPath, file.name);
  const parts = relative(root, source).split(sep);
  const segment = parts.findIndex((part) => part.startsWith("__next."));
  if (segment < 0 || segment === parts.length - 1) continue;
  const alias = join(root, ...parts.slice(0, segment), parts.slice(segment).join("."));
  await copyFile(source, alias);
}

const pages = ["/", "/programmes/", "/experiences/", "/experiences/market/", "/experiences/pitch/", "/experiences/admack/", "/passport/", "/community/table/", "/offline/"];
const media = [
  "/media/interactup-official.png", "/media/interactup-mark.webp", "/media/delhi.webp", "/manifest.webmanifest",
  "/media/district-market.webp", "/media/janpath-textile-cart.glb", "/media/district-arena.webp", "/media/district-immersion.webp",
  "/media/district-campus.webp", "/media/district-workshop.webp", "/media/district-library.webp", "/media/hero-library.webp",
  "/media/district-welcome.webp", "/media/district-map.webp",
  "/media/district-opening-wide.webp", "/media/district-opening-portrait.webp", "/media/district-opening-compact.webp",
];
const staticFiles = (await readdir(join(root, "_next/static"), { recursive: true, withFileTypes: true }))
  .filter((file) => file.isFile() && !file.name.endsWith(".map"))
  .map((file) => "/" + join(file.parentPath, file.name).slice(root.length + 1).replaceAll("\\", "/")).sort();
const urls = [...pages, ...media, ...staticFiles];
const hash = createHash("sha256");
for (const url of urls) hash.update(await readFile(join(root, url, url.endsWith("/") ? "index.html" : "")));
hash.update(await readFile(join(root, "sw.js")));
const data = { version: hash.digest("hex").slice(0, 16), urls };
await writeFile(join(root, "offline-manifest.js"), "self.INTERACTUP_OFFLINE = " + JSON.stringify(data) + ";\n");
console.log(`Offline shell prepared with ${urls.length} resources.`);
