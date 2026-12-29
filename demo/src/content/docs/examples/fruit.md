---
title: Fruit
description: A parent page nested inside an ordinary group.
---

A parent page nested inside an ordinary group. **Apples** and **Pears** sit under it in the sidebar.

:::note

This page is a parent page because its sidebar item is marked with the `data-parent-page` attribute:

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

:::

Try it:

- Click the caret beside **Fruit** to collapse the list, then open another page. The list stays collapsed.
- Click **Fruit** while you are on this page. The list expands or collapses.
