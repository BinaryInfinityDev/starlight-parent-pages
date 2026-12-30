# CLAUDE.md

## What This Repository Is

`starlight-parent-pages` is a Starlight plugin that lets a page be the parent of other pages in the sidebar. The repo is
an npm workspace: the published package is in `packages/starlight-parent-pages`, and `demo` is a Starlight site that is
both the plugin's documentation and the fixture the browser tests run against.

The npm name is `@binary-infinity-dev/starlight-parent-pages` (BamaPookie's npm org). The plugin's own name, in its log
and error messages and in the repo, stays `starlight-parent-pages`.

## Merging, `main` and Publishing — Owner Only

The owner of this repository is BamaPookie. In a fork, read "the owner" as the owner of that fork.

- **Never merge.** Do not merge a pull request, enable auto-merge, or merge any branch into `main`.
- **Never push to `main`.** Work goes on a branch and reaches `main` only through a pull request that the owner merges.
- **Never publish.** Do not run `npm publish` or `npm stage publish`, create a GitHub Release, push a tag or approve a
  staged version. A release is the owner's to make: the owner publishes a GitHub Release,
  `.github/workflows/release.yaml` stages the version on npm, and the owner approves it there. Preparing a release (the
  version bump, on a pull request) is fine when the owner asks for it.
- **Report accurately.** Never write "I merged". If a PR is merged, say that it was merged on GitHub.

## Commands

```sh
npm install
npm run dev          # demo site with live reload
npm run build        # build the demo site
npm run test:unit    # Vitest
npm run test:e2e     # builds the demo, then Playwright (PW_CHANNEL=chrome uses an installed Chrome)
npm run format       # Prettier, including .astro files
```

Releasing is described in `README.md` ("Releasing"). npm identifies the release workflow by its filename, so
`release.yaml` must not be renamed without changing the trusted publisher on npm.

## How the Plugin Works

- `index.ts` sets Starlight's `Sidebar` override to `overrides/Sidebar.astro`, unless an override is already set.
- `overrides/Sidebar.astro` renders Starlight's own sidebar inside `components/ParentPages.astro`.
- `components/ParentPages.astro` renders its slot to HTML, passes it through `libs/nest-parent-pages.ts`, and adds the
  click script and the CSS.
- `libs/nest-parent-pages.ts` moves each link marked `data-parent-page` out of its list and in front of the group's
  `<details>`. It throws when the markup does not have the expected shape. It also adds the two theming classes:
  `parent-page` on that group's `<li>` and `sidebar-page` on every sidebar link.

The plugin must not copy Starlight's sidebar markup or styles. It only rearranges what Starlight renders. It sets no
font, color or decoration: a parent page looks like a heading through Starlight's own `large` class, and anything more
is for a site's CSS, through the two classes. The plugin's CSS is layout only, with `:where()` selectors so that a
site's rules win.

## Rules for Changes

- A change in behavior needs a test: `tests/unit` for the rearranging, `tests/e2e` for anything a click does.
- The demo site's sidebar is used by the browser tests. If it changes, update `tests/e2e/sidebar.spec.ts` with it.
- Keep `packages/starlight-parent-pages/README.md` and the demo site's pages in step with the behavior.
- Commit messages: imperative title, body explaining the why.
- Spelling: American English (`color`, `behavior`), in code, documentation, commit messages and pull requests.
