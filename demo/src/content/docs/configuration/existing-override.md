---
title: Existing Sidebar Override
description: Using starlight-parent-pages on a site that already overrides Starlight's Sidebar component.
---

The plugin works by setting Starlight's `Sidebar` component override. If your site, or another plugin listed before this
one, already sets that override, the plugin leaves it alone and logs a warning at build time.

To get parent pages with your own sidebar, wrap it in the plugin's `ParentPages` component:

```astro
---
// src/components/Sidebar.astro
import Default from "@astrojs/starlight/components/Sidebar.astro";
import ParentPages from "@binary-infinity-dev/starlight-parent-pages/components/ParentPages.astro";
---

<ParentPages>
  <Default />
</ParentPages>
```

`ParentPages` rearranges whatever sidebar is rendered inside it, as long as its groups have the same HTML shape as
Starlight's own.
