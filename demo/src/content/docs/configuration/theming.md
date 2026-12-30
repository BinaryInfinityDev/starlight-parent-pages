---
title: Theming
description: The classes starlight-parent-pages adds to the sidebar, and how to style entries with them.
---

The plugin sets no font, colour or decoration of its own. It leaves the sidebar's look to Starlight and to your site's
CSS, and adds two classes for that CSS to use.

## What a parent page looks like

Starlight has two looks in the sidebar: a group's label is a heading, and a link is a page. A parent page is both, so
the plugin has to pick one. It gives the parent page's link `large`, the class Starlight itself gives a group's label.
Every entry that expands therefore looks like a heading, whether or not it is also a page.

## The classes

| Class          | Where                                         | What it marks                        |
| -------------- | --------------------------------------------- | ------------------------------------ |
| `sidebar-page` | Every link that is an item of the sidebar     | An entry that opens a page           |
| `parent-page`  | The `<li>` of a group headed by a parent page | A group whose heading is also a page |

Together they pick out each kind of entry:

| Selector                                   | Entries                      |
| ------------------------------------------ | ---------------------------- |
| `.sidebar-page`                            | Plain pages and parent pages |
| `.parent-page > .sidebar-page`             | Parent pages only            |
| `:not(.parent-page) > .sidebar-page`       | Plain pages only             |
| `.parent-page > details > summary`         | The caret of a parent page   |
| `li:not(.parent-page) > details > summary` | A group that only expands    |

## Example

To underline everything that opens a page, so that a parent page reads as an underlined heading, add this to a file
listed in Starlight's [`customCss`](https://starlight.astro.build/reference/configuration/#customcss):

```css
.sidebar-page {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
```

To give parent pages a colour of their own instead:

```css
.parent-page > .sidebar-page:not([aria-current="page"]) {
  color: var(--sl-color-text-accent);
}
```

## Overriding the plugin's own CSS

The plugin's CSS is layout only: it places the caret at the end of the parent page's row and gives that row the height
of a heading. Its selectors have no specificity, so any rule of yours that names one of the classes above replaces it,
wherever it comes in the stylesheet.
