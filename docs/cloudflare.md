# Cloudflare Workers builds

Connect each Worker to the main branch of dnyxgroup/dnyx-draft. In Settings → Build, use the matching app directory. Leave the workspace lockfile at the repository root.

| Worker | Root directory | Build command | Deploy command |
| --- | --- | --- | --- |
| dnyx-draft | apps/web | pnpm run build:vinext | pnpm exec wrangler deploy |
| dnyx-draft-landing | apps/landing | pnpm run build:vinext | pnpm exec wrangler deploy |

The Vite plugin generates dist/server/wrangler.json and redirects Wrangler to it. Run the build before deployment. From the repository root, verify the editor without uploading anything.

```sh
pnpm install --frozen-lockfile
pnpm --filter web build:vinext
pnpm --filter web exec wrangler deploy --dry-run
```

Substitute landing for web to verify the product site. Confirm the intended domain in the app's wrangler.jsonc before publishing. Worker memory is ephemeral. Snapshot and live room data require a shared backend for reliable multi-instance hosting.
