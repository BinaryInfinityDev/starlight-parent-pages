---
title: Getting Started
description: Install starlight-parent-pages and make a page the parent of other pages.
---

## Install

```sh
npm install @binary-infinity-dev/starlight-parent-pages
```

## Add the plugin

```js
// astro.config.mjs
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import starlightParentPages from "@binary-infinity-dev/starlight-parent-pages";

export default defineConfig({
  integrations: [
    starlight({
      title: "My Docs",
      plugins: [starlightParentPages()],
    }),
  ],
});
```

## Make a page a parent

In the `sidebar` config, make a group. List the parent page first and mark it with
`attrs: { "data-parent-page": true }`:

```js
{
  label: "Fruit",
  items: [
    { label: "Fruit", slug: "examples/fruit", attrs: { "data-parent-page": true } },
    { label: "Apples", slug: "examples/fruit/apples" },
    { label: "Pears", slug: "examples/fruit/pears" },
  ],
},
```

That is the whole setup. See [Configuration](/configuration/) for the details.
