import { readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";

const root = "out";
const pages = ["/", "/programmes/", "/experiences/", "/experiences/market/", "/experiences/pitch/", "/experiences/admack/", "/passport/", "/community/table/", "/offline/"];
const media = [
  "/media/megaphone.webp", "/media/megaphone-small.webp", "/media/interactup-official.png",
  "/media/interactup-mark.webp", "/media/documentary-triptych.webp", "/media/janpath-diorama.webp", "/manifest.webmanifest",
  "/media/district-market.webp", "/media/district-arena.webp", "/media/district-immersion.webp",
  "/media/district-campus.webp", "/media/district-map.webp",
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
