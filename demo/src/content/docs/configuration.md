---
title: Configuration
description: How to mark a parent page, and the rules the sidebar config has to follow.
---

This page is itself a parent page. Its entry in the sidebar is a link, and two pages sit under it.

:::note

The feature is turned on for this page with the `data-parent-page` attribute on its sidebar item:

```js
{ label: "Configuration", slug: "configuration", attrs: { "data-parent-page": true } },
```

:::

The plugin has no options. Everything is done in Starlight's own `sidebar` config.

## The marker

A parent page is the **first item** of a sidebar group, marked with `attrs: { "data-parent-page": true }`:

```js
{
  label: "Configuration",
  items: [
    { label: "Configuration", slug: "configuration", attrs: { "data-parent-page": true } },
    { label: "Behaviour", slug: "configuration/behaviour" },
    { label: "Existing Sidebar Override", slug: "configuration/existing-override" },
  ],
},
```

## Rules

- The marked item must be the first item of its group.
- The group must have at least one other item.
- The marked item can be a `slug` item or a `link` item.
- Groups can be at any depth, and a group can contain other groups with their own parent pages.

If a marked item breaks these rules, the build fails with a message that names the plugin.

## Ordinary pages

An item is only made a parent page when `data-parent-page` is `true`. Leave the attribute out, or set it to `false`, and
the item keeps Starlight's default behaviour. See [Plain Page](/examples/plain/) for an example.

## The group's label

Starlight requires every group to have a `label`. With a parent page the label is not shown. Screen readers use it as
the name of the caret that expands and collapses the list, so give it the same text as the page.

## Addresses

The plugin only changes the sidebar. To make the addresses nest as well, put the child pages in a folder named after the
parent: `fruit.md` with `fruit/apples.md` and `fruit/pears.md`, or `fruit/index.md` with the others beside it.
