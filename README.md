# starlight-parent-pages

A [Starlight](https://starlight.astro.build) plugin that lets a page be the parent of other pages in the sidebar.

The package is published to npm as `@binary-infinity-dev/starlight-parent-pages`. The package and its user documentation
are in [`packages/starlight-parent-pages`](packages/starlight-parent-pages/README.md).

## Repository layout

| Path                              | What it is                                                                |
| --------------------------------- | ------------------------------------------------------------------------- |
| `packages/starlight-parent-pages` | The plugin, as published to npm                                           |
| `demo`                            | A Starlight site that uses the plugin: its documentation and test fixture |
| `tests/unit`                      | Unit tests for the HTML rearranging (Vitest)                              |
| `tests/e2e`                       | Browser tests for clicks and remembered state (Playwright)                |

## Working on it

The repository is an npm workspace. Node.js 26 is pinned in `.nvmrc`.

```sh
npm install
npm run dev          # demo site with live reload
npm run test:unit    # unit tests
npm run test:e2e     # builds the demo site and runs the browser tests
npm run format       # Prettier
```

The browser tests use Playwright's Chromium. Install it once with `npx playwright install chromium`, or set
`PW_CHANNEL=chrome` to use an installed Google Chrome.

After a Starlight upgrade, run both test suites. They are what shows whether Starlight's sidebar markup still has the
shape the plugin relies on.

## License

MIT
