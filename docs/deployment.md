# Deploy the static site

1. Publish the source to the entrant's intended repository or upload the source archive to an entrant-owned Drive folder. Exclude `node_modules`, `.next`, `out`, browser caches and test results.
2. Import the repository into Vercel. Use Node.js 22 or later and `npm ci` for installation. The checked-in configuration uses `npm run build` and publishes `out/` as a static site.
3. Set `SITE_URL` to the final public HTTPS origin for social previews. A Vercel-provided deployment URL may populate previews on the first build. Rebuild after setting the public origin.
4. Verify the homepage scroll line, a direct programme URL, mobile navigation, downloadable exports, microphone permission and the service worker on the deployed HTTPS origin. Both `/sw.js` and `/offline-manifest.js` should revalidate. Keep fingerprinted `/_next/static/` files cacheable.
5. Record the walkthrough and put its shareable link together with the deployment, source and supporting folder links into the submission dossier.

For another static host, serve directory `index.html` files and return `404.html` with a 404 status. Keep `.txt` files and nested `__next.*` payload files accessible. Publish the complete output from the same build atomically. Run `npm run preview` locally to serve the export.

## Preflight commands

Run these from the project directory. After installing dependencies, use `npx playwright install chromium` to get the test browser or set `PLAYWRIGHT_CHANNEL=chrome` to use an installed copy of Chrome.

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm audit --omit=dev
```

[Vercel static project configuration](https://vercel.com/docs/project-configuration/vercel-json) · [Next.js static export guide](https://nextjs.org/docs/app/guides/static-exports)
