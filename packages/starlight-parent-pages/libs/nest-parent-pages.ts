import type { Element, ElementContent, Root } from "hast";
import { fromHtml } from "hast-util-from-html";
import { toHtml } from "hast-util-to-html";
import { visitParents } from "unist-util-visit-parents";

/** The attribute that marks the first item of a sidebar group as that group's parent page. */
export const PARENT_ATTR = "data-parent-page";
/** The same attribute as hast spells it. */
const PARENT_PROP = "dataParentPage";

const isElement = (node: ElementContent | undefined, tagName: string): node is Element =>
  node?.type === "element" && node.tagName === tagName;

const childElement = (node: Element, tagName: string): Element | undefined =>
  node.children.find((child): child is Element => isElement(child, tagName));

const classList = (node: Element): string[] =>
  Array.isArray(node.properties.className) ? node.properties.className.map(String) : [];

function addClass(node: Element, name: string): void {
  const classes = classList(node);
  if (!classes.includes(name)) node.properties.className = [...classes, name];
}

function isMarked(node: Element): boolean {
  const marker = node.properties[PARENT_PROP];
  return marker !== undefined && marker !== null && marker !== false && marker !== "false";
}

/**
 * Rearrange a rendered Starlight sidebar so that each marked parent page heads its group.
 *
 * Starlight renders a group as
 *   <li><details><summary><span class="group-label">…</span><svg class="caret"/></summary> … <ul><li><a>…</a></li>…</ul></details></li>
 * When the first link in that list is marked, it is moved out of the list and placed before the <details>:
 *   <li class="parent-page"><a>…</a><details><summary><span class="group-label sr-only">…</span><svg class="caret"/></summary> … <ul>…</ul></details></li>
 * The link is deliberately not put inside the <summary>: browsers expand or collapse a <details> on any click inside
 * its <summary>, links included. Kept apart, the link only opens the page and the caret only expands or collapses.
 * The group label stays in the <summary>, hidden from view, as the caret's name for screen readers.
 * Everything else, including Starlight's classes, scoped-style attributes and scripts, is left as rendered.
 *
 * Throws when a marked link is not the first item of a group with other items, or when the markup no longer has the
 * shape above (for example after a Starlight upgrade), so a problem stops the build instead of shipping a wrong sidebar.
 */
export function nestParentPages(html: string): string {
  const tree: Root = fromHtml(html, { fragment: true });
  let unplaced = 0;
  const moves: Array<() => void> = [];

  visitParents(tree, "element", (node, ancestors) => {
    if (node.tagName !== "a" || !isMarked(node)) return;

    const item = ancestors.at(-1);
    const list = ancestors.at(-2);
    const details = ancestors.at(-3);
    const groupItem = ancestors.at(-4);
    const outerList = ancestors.at(-5);
    const summary = details?.type === "element" ? childElement(details, "summary") : undefined;
    const items =
      list?.type === "element" && list.tagName === "ul"
        ? list.children.filter((child): child is Element => isElement(child, "li"))
        : [];
    const label = summary?.children.find(
      (child): child is Element => child.type === "element" && classList(child).includes("group-label"),
    );

    if (
      item?.type !== "element" ||
      list?.type !== "element" ||
      details?.type !== "element" ||
      details.tagName !== "details" ||
      groupItem?.type !== "element" ||
      groupItem.tagName !== "li" ||
      !summary ||
      !label ||
      items[0] !== item ||
      items.length < 2
    ) {
      unplaced++;
      return;
    }

    // Collect the changes and apply them after the walk, so the tree is not reshaped while it is being visited.
    moves.push(() => {
      list.children.splice(list.children.indexOf(item), 1);
      groupItem.children.splice(groupItem.children.indexOf(details), 0, node);
      addClass(groupItem, "parent-page");
      addClass(label, "sr-only");
      // Top-level links are shown larger than nested ones; a parent page at the top level should match them.
      if (outerList?.type === "element" && classList(outerList).includes("top-level")) addClass(node, "large");
    });
  });

  if (unplaced > 0) {
    throw new Error(
      `[starlight-parent-pages] ${unplaced} sidebar item(s) marked with \`${PARENT_ATTR}\` could not be made a parent page. ` +
        "The marked item must be the first item of a sidebar group that has at least one other item. " +
        "If the sidebar config is right, Starlight's sidebar markup has changed and this plugin needs updating.",
    );
  }
  if (moves.length === 0) return html;

  for (const move of moves) move();
  // Serialize the way Astro does (bare empty attributes, `&amp;`, `<path />`), so the rest of the sidebar is unchanged.
  return toHtml(tree, {
    allowDangerousHtml: true,
    collapseEmptyAttributes: true,
    closeEmptyElements: true,
    characterReferences: { useNamedReferences: true },
  });
}
