---
title: Behaviour
description: What each click on a parent page and its caret does.
---

| Click                               | Result                                                            |
| ----------------------------------- | ----------------------------------------------------------------- |
| The parent page, from another page  | Opens the page. The list under it stays as it was, open or closed |
| The parent page, when already on it | Expands or collapses the list                                     |
| The caret beside it                 | Always expands or collapses the list                              |

The open or closed state of each list is remembered from page to page in the same way as any other Starlight group.
Starlight restores that state on desktop-width screens only.

Previous and next links, search and the current-page highlight work as in stock Starlight. The parent page keeps its
place in the page order, ahead of its children.

Without JavaScript, a click on the parent page you are already on reloads the page. Everything else works the same.
