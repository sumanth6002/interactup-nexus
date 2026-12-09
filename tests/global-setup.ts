import { access } from "node:fs/promises";
import { createPreviewServer } from "../scripts/serve.mjs";

export default async function startPreview() {
  await access("out/offline-manifest.js");
  const server = createPreviewServer();
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(4173, "127.0.0.1", resolve);
  });
  return async () => {
    const closed = new Promise<void>((resolve) => server.close(() => resolve()));
    server.closeAllConnections();
    await closed;
  };
}
