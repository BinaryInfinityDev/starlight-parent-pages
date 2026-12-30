# starlight-parent-pages

A [Starlight](https://starlight.astro.build) plugin that lets a page be the parent of other pages in the sidebar.

Starlight's sidebar groups are headings: they expand and collapse, but they are not pages. With this plugin a group can
be headed by a real page instead. The page's link takes the place of the heading and the other items nest under it.

## Install

```sh
npm install @binary-infinity-dev/starlight-parent-pages
```

## Use

Add the plugin in `astro.config.mjs`:

```js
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

Then make a group in the `sidebar` config and mark its first item:

```js
{
  label: "Fruit",
  items: [
    { label: "Fruit", slug: "fruit", attrs: { "data-parent-page": true } },
    { label: "Apples", slug: "fruit/apples" },
    { label: "Pears", slug: "fruit/pears" },
  ],
},
```

The marked item must be the first item of its group, and the group must have at least one other item. Otherwise the
build fails with a message that names the plugin.

An item is only made a parent page when `data-parent-page` is `true`. Leave the attribute out, or set it to `false`, and
the item keeps Starlight's default behaviour.

The group's own `label` is required by Starlight. It is not shown; screen readers use it as the name of the caret.
Putting the child pages in a folder named after the parent (`fruit.md`, `fruit/apples.md`) makes their addresses nest
the same way.

## Behaviour

- A click on the parent page opens it. The list under it stays as it was, open or closed.
- A click on the parent page while you are already on it expands or collapses the list.
- A click on the caret always expands or collapses the list.
- Previous and next links, search and the remembered open/closed state work as in stock Starlight.

## Theming

The plugin sets no font, colour or decoration. A parent page looks like a heading because its link carries `large`, the
class Starlight gives a group's label. For your own CSS, the plugin adds two classes:

- `sidebar-page` on every link that is an item of the sidebar: whatever opens a page.
- `parent-page` on the `<li>` of a group headed by a parent page.

For example, to underline every entry that opens a page, so that a parent page reads as an underlined heading:

```css
.sidebar-page {
  text-decoration: underline;
}
```

`.parent-page > .sidebar-page` selects parent pages only, and `:not(.parent-page) > .sidebar-page` plain pages only. The
plugin's own CSS is layout only and has no specificity, so a rule of yours that names one of these classes replaces it.

## How it works

The plugin sets Starlight's `Sidebar` component override to a wrapper around Starlight's own sidebar. The wrapper
renders the stock sidebar, then moves each marked link out of its list and puts it in front of the group's `<details>`.
Rearranging rendered HTML is the technique Starlight's own `<Tabs>` component uses. No Starlight markup or styling is
copied, so Starlight upgrades keep flowing through.

The link is kept out of the `<summary>` on purpose. Browsers expand or collapse a `<details>` on any click inside its
`<summary>`, links included, so a link placed there would toggle the list every time it was followed.

The rearranging depends on the shape of Starlight's sidebar markup (`<li>`, `<details>`, `<summary>`, `.group-label`,
`<ul>`). If that shape changes, the build fails with a message that names this plugin. A wrong sidebar is never shipped
quietly.

## Sites with their own Sidebar override

If the site already sets its own `Sidebar` override, the plugin stays out of the way and logs a warning. Wrap that
sidebar in the plugin's component to get the same behaviour:

```astro
---
import Default from "@astrojs/starlight/components/Sidebar.astro";
import ParentPages from "@binary-infinity-dev/starlight-parent-pages/components/ParentPages.astro";
---

<ParentPages>
  <Default />
</ParentPages>
```

## Compatibility

Developed and tested with Starlight 0.43 on Astro 7.

## License

MIT
