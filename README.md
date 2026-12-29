<div align="center">
  <img src="assets/logo_trans.png" width="80" alt="Dnyx Draft" />
  <h1>Dnyx Draft</h1>
  <p>Write Markdown in your browser, preview diagrams and math, and keep your working files on your device.</p>
  <p><a href="https://app.draft.dnyxgroup.com"><strong>Open the editor</strong></a> · <a href="https://draft.dnyxgroup.com">Product overview</a> · <a href="docs/workspace-guide.md">Workspace guide</a> · <a href="https://github.com/dnyxgroup/dnyx-draft/releases/latest">Latest release</a></p>
</div>

Dnyx Draft is an open-source, local-first Markdown editor with live preview. You can write a README, a technical specification or a research note without an account. Draft stores your workspace in the current browser using IndexedDB.

## <img src="assets/readme/pencil.svg" width="21" alt=""> Write and review

| Task | Tools |
| --- | --- |
| Write Markdown | Editor, split and preview modes, slash commands, templates, tables, find and replace |
| Explain a system | Mermaid diagrams, mind maps, Vega-Lite charts and LaTeX equations rendered with KaTeX |
| Organize notes | Folders, tabs, favorites, wiki links, heading navigation and a configurable table of contents |
| Review changes | Comments, revision comparisons, automatic draft saves and recoverable trash |
| Work with other formats | CSV, JSON, YAML, XML, spreadsheets, notebooks, PDFs and ZIP archives |
| Deliver a document | Markdown, HTML, Word, JSON, PNG and PDF export. Choose Print for selectable PDF text. |

Try the [README builder](https://app.draft.dnyxgroup.com/readme-builder) or [SVG editor](https://app.draft.dnyxgroup.com/svg-editor) directly.

## <img src="assets/readme/folder.svg" width="21" alt=""> Move a workspace between browsers

1. Open **Export** and choose **Export ZIP**. Include locked documents explicitly if you need them.
2. Open Draft in the destination browser and select **Export → Restore a Dnyx backup**.
3. Confirm the document count. Draft restores into a new folder and keeps existing notes.

Backup restore requires the manifest introduced in [v1.3.0](CHANGELOG.md). Older archives can still be opened in the file viewer. See [backup limits, file linking and recovery](docs/workspace-guide.md).

## <img src="assets/readme/shield.svg" width="21" alt=""> Privacy and sharing

**Where are my files stored?** Drafts live in the current browser profile. Clearing site data can remove them. Keep a ZIP backup. In supported browsers, linked local files are written only when you choose **Save to original**.

**What does a document lock protect?** The current contents and attachments packaged by new locks are encrypted locally. Titles, older revisions, previous asset copies and files on disk may remain readable. Keep your password somewhere safe.

**When does Draft use the network?** GitHub import contacts GitHub. Optional AI actions send text to the provider you choose using your own API key. Remote diagrams, external media and some browser services may contact other providers.

**How do I collaborate?** Share a view-only or editable snapshot to keep the original independent. Use Live Share to work on the same note. Sharing sends content to the server. Access depends on the link and server availability. Rooms expire after six hours.

## <img src="assets/readme/terminal.svg" width="21" alt=""> Run locally

Use Node.js 22.20 or newer and pnpm 10.7.0. From a terminal, run

```sh
git clone https://github.com/dnyxgroup/dnyx-draft.git
cd dnyx-draft
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by the development server. For Docker, run `docker compose up --build` and visit [localhost:3000](http://localhost:3000).

| Command | Purpose |
| --- | --- |
| `pnpm dev:landing` | Run the product site |
| `pnpm dev:all` | Run both applications |
| `pnpm --filter web typecheck` | Check the editor’s TypeScript |
| `pnpm test` | Run unit and integration tests |
| `pnpm test:e2e` | Run browser tests with Playwright Chromium installed |
| `pnpm build` | Build the Next.js editor |
| `pnpm --filter web build:vinext` | Build the editor for Cloudflare Workers |

The monorepo contains [the editor](apps/web), [the product site](apps/landing) and [shared packages](packages). The apps use Next.js, React and TypeScript with Zustand and Dexie. [Cloudflare build settings](docs/cloudflare.md) are separate for each Worker.

## <img src="assets/readme/book.svg" width="21" alt=""> Project resources

[Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Report an issue](https://github.com/dnyxgroup/dnyx-draft/issues/new/choose) · [Security reports](SECURITY.md) · [Sponsor](https://github.com/sponsors/dnyxtech)

Dnyx Draft is released under the [MIT License](LICENSE). Copyright © 2026 Dnyx Tech. Dependencies and [Lucide icons](assets/LUCIDE-LICENSE.txt) retain their own licenses. See [third-party notices](THIRD_PARTY_NOTICES.md).
