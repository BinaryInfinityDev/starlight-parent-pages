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

## Releasing

Releases start from GitHub. Publishing a GitHub Release runs [`release.yaml`](.github/workflows/release.yaml), which
runs every test and then **stages** the version on npm. A staged version is held by npm and is not public until a
maintainer approves it with two-factor authentication.

1. Set the new version in `packages/starlight-parent-pages/package.json`, run `npm install` so the lockfile follows, and
   merge that change to `main`.
2. On GitHub, create a release whose tag is `v` plus that version (for example `v0.2.0`), targeting `main`, and publish
   it.
3. Wait for the **Release** workflow to finish. It stops without staging anything if the tag does not match the version,
   if the tagged commit is not on `main`, or if a test fails.
4. Approve the staged version under **Staged Packages** on npmjs.com, or with `npm stage list` and
   `npm stage approve <stage-id>`. It is public from that moment.

A version such as `1.0.0-beta.1` gets the npm tag `next`; any other version gets `latest`.

### npm setup

The workflow signs in to npm with [trusted publishing](https://docs.npmjs.com/trusted-publishers), so no npm token is
stored in the repository. npm only lets a trusted publisher be added to a package that already exists, so the first
release needs a token once.

**First release only**

1. On npmjs.com, create a granular access token: permission **Read and write (stage only)**, limited to the
   `@binary-infinity-dev` scope, with a short expiry. It does not need to bypass two-factor authentication.
2. Add it to this repository as an Actions secret named `NPM_TOKEN`.
3. Release as above. Staging a package that does not exist yet makes npm publish a public placeholder version,
   `0.0.0-stage`, until the real version is approved.
4. Delete the `NPM_TOKEN` secret and the token. While the secret exists the workflow uses it instead of trusted
   publishing.

**Every later release**

Add the trusted publisher on npmjs.com, in the package's **Settings**, under **Trusted publishing**, with the **GitHub
Actions** button:

| Field                | Value                    |
| -------------------- | ------------------------ |
| Organization or user | `BinaryInfinityDev`      |
| Repository           | `starlight-parent-pages` |
| Workflow filename    | `release.yaml`           |
| Environment name     | leave empty              |

Leave the allowed actions at staging only. A new trusted publisher expires if no release uses it within two days, so add
it when the next release is about to go out, not earlier.

npm does not attach provenance to a package published from a private repository. It starts doing so by itself once this
repository is public.

## License

MIT
