---
title: Plain Page
description: An ordinary page in an ordinary group.
---

An ordinary page in an ordinary group. The **Examples** heading above it in the sidebar is a stock Starlight group: it
expands and collapses, and it is not a page.

:::note

This page keeps Starlight's default behaviour, because its sidebar item is not marked as a parent page. To keep the
default behaviour for an item, leave the `data-parent-page` attribute out or set it to `false`:

```js
{ label: "Plain Page", slug: "examples/plain" },
{ label: "Plain Page", slug: "examples/plain", attrs: { "data-parent-page": false } },
```

This site uses the second form for this page, as an example. Its other ordinary pages leave the attribute out.

:::
