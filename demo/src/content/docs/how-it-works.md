---
title: How It Works
description: What starlight-parent-pages changes in the sidebar and what it depends on.
---

## No copy of Starlight's sidebar

The plugin sets Starlight's `Sidebar` component override to a wrapper around Starlight's own sidebar. The wrapper
renders the stock sidebar to HTML and then rearranges it. Rearranging rendered HTML is the technique Starlight's own
`<Tabs>` component uses.

No Starlight markup or styling is copied into the plugin, so changes in new Starlight releases keep flowing through.

## What is rearranged

Starlight renders a group like this:

```html
<li>
  <details>
    <summary><span class="group-label">Fruit</span><svg class="caret" /></summary>
    <ul>
      <li><a href="/examples/fruit/" data-parent-page="true">Fruit</a></li>
      <li><a href="/examples/fruit/apples/">Apples</a></li>
    </ul>
  </details>
</li>
```

The plugin moves the marked link out of the list and puts it in front of the `<details>`:

```html
<li class="parent-page">
  <a href="/examples/fruit/" data-parent-page="true" class="sidebar-page large">Fruit</a>
  <details>
    <summary><span class="group-label sr-only">Fruit</span><svg class="caret" /></summary>
    <ul>
      <li><a href="/examples/fruit/apples/" class="sidebar-page">Apples</a></li>
    </ul>
  </details>
</li>
```

The moved link gets `large`, the class Starlight gives a group's label, so a parent page looks like a heading. Every
link in the sidebar gets `sidebar-page`. A few lines of CSS place the caret at the end of the link's row. See
[Theming](/configuration/theming/) for how to style entries with these classes.

## Why the link is not inside the summary

Browsers expand or collapse a `<details>` on any click inside its `<summary>`, links included. A link placed there would
toggle the list every time it was followed. Beside the `<summary>`, the link only opens the page and the caret only
toggles.

A small script adds one rule: a click on the page you are already on toggles its list. It does that by clicking the
`<summary>`, because Starlight records a list's open or closed state from clicks there and restores it on the next page.

## What it depends on

The rearranging depends on the shape of Starlight's sidebar markup: `<li>`, `<details>`, `<summary>`, `.group-label` and
`<ul>`. If a Starlight release changes that shape, the build fails with a message that names this plugin. A wrong
sidebar is never shipped quietly.

The plugin is tested against the Starlight version in this repository's lockfile.
