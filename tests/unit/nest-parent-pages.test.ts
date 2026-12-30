import { describe, expect, test } from "vitest";
import { nestParentPages } from "../../packages/starlight-parent-pages/libs/nest-parent-pages";

// The shapes below mirror what Starlight's SidebarSublist renders, trimmed to the parts the plugin relies on.
const link = (href: string, label: string, marked = false) =>
  `<a href="${href}"${marked ? ' data-parent-page="true"' : ""} data-astro-cid-x><span data-astro-cid-x>${label}</span></a>`;

const group = (label: string, items: string[], index = 0) =>
  `<details open data-astro-cid-x><summary data-astro-cid-x><span class="group-label" data-astro-cid-x>` +
  `<span class="large" data-astro-cid-x>${label}</span></span><svg class="caret" aria-hidden="true"><path d="M0 0" /></svg></summary>` +
  `<sl-sidebar-restore data-index="${index}"></sl-sidebar-restore>` +
  `<ul data-astro-cid-x>${items.map((item) => `<li data-astro-cid-x>${item}</li>`).join("")}</ul></details>`;

const sidebar = (items: string[]) =>
  `<ul class="top-level" data-astro-cid-x>${items.map((item) => `<li data-astro-cid-x>${item}</li>`).join("")}</ul>`;

/** The same HTML with the class the plugin gives every sidebar link. */
const withPageClass = (html: string) => html.replace(/<a ([^>]*)>/g, '<a $1 class="sidebar-page">');

describe("nestParentPages", () => {
  test("gives every sidebar link the page class and changes nothing else when nothing is marked", () => {
    const html = sidebar([link("/a/", "A"), group("G", [link("/b/", "B"), link("/c/", "C")])]);
    expect(nestParentPages(html)).toBe(withPageClass(html));
    expect(nestParentPages(html).match(/class="sidebar-page"/g)).toHaveLength(3);
  });

  test("leaves links that are not list items alone", () => {
    const footer = `<div class="social-icons"><a href="https://example.com/" rel="me">Example</a></div>`;
    const html = sidebar([link("/a/", "A")]);
    expect(nestParentPages(html + footer)).toBe(withPageClass(html) + footer);
    expect(nestParentPages(footer)).toBe(footer);
  });

  test("treats a marker set to false as no marker, wherever the item is", () => {
    const off = (href: string, label: string) => link(href, label, true).replace('="true"', '="false"');
    const html = sidebar([
      off("/a/", "A"),
      group("G", [off("/b/", "B"), link("/c/", "C")]),
      group("H", [link("/d/", "D"), off("/e/", "E")], 1),
    ]);
    expect(html).toContain('data-parent-page="false"');
    expect(nestParentPages(html)).toBe(withPageClass(html));
  });

  test("moves a marked first link in front of its group and hides the group label", () => {
    const html = sidebar([group("Fruit", [link("/fruit/", "Fruit", true), link("/fruit/apples/", "Apples")])]);
    expect(nestParentPages(html)).toBe(
      `<ul class="top-level" data-astro-cid-x><li data-astro-cid-x class="parent-page">` +
        `<a href="/fruit/" data-parent-page="true" data-astro-cid-x class="sidebar-page large"><span data-astro-cid-x>Fruit</span></a>` +
        `<details open data-astro-cid-x><summary data-astro-cid-x><span class="group-label sr-only" data-astro-cid-x>` +
        `<span class="large" data-astro-cid-x>Fruit</span></span><svg class="caret" aria-hidden="true"><path d="M0 0" /></svg></summary>` +
        `<sl-sidebar-restore data-index="0"></sl-sidebar-restore>` +
        `<ul data-astro-cid-x><li data-astro-cid-x><a href="/fruit/apples/" data-astro-cid-x class="sidebar-page"><span data-astro-cid-x>Apples</span></a></li></ul>` +
        `</details></li></ul>`,
    );
  });

  test("gives a parent page the heading class at any depth", () => {
    const nested = group("Fruit", [link("/fruit/", "Fruit", true), link("/fruit/apples/", "Apples")], 1);
    const out = nestParentPages(sidebar([group("Examples", [link("/plain/", "Plain"), nested])]));
    // `large` is the class Starlight gives a group's label, so a nested parent page reads as a heading too.
    expect(out).toContain(
      `<a href="/fruit/" data-parent-page="true" data-astro-cid-x class="sidebar-page large"><span`,
    );
    expect(out).toContain(`<li data-astro-cid-x class="parent-page">`);
    // Plain pages are not given it.
    expect(out).toContain(`<a href="/plain/" data-astro-cid-x class="sidebar-page"><span`);
    expect(out).toContain(`<a href="/fruit/apples/" data-astro-cid-x class="sidebar-page"><span`);
  });

  test("handles several parent pages, including one inside another", () => {
    const inner = group("Apples", [link("/fruit/apples/", "Apples", true), link("/fruit/apples/red/", "Red")], 1);
    const outer = group("Fruit", [link("/fruit/", "Fruit", true), inner], 0);
    const other = group("Config", [link("/config/", "Config", true), link("/config/a/", "A")], 2);
    const out = nestParentPages(sidebar([outer, other]));
    expect(out.match(/class="parent-page"/g)).toHaveLength(3);
    expect(out.match(/group-label sr-only/g)).toHaveLength(3);
    // Every marked link now sits directly in front of a <details>.
    expect(out.match(/<\/a><details/g)).toHaveLength(3);
  });

  test("keeps scripts, entities and attributes outside the moved link as rendered", () => {
    const script = `<script>if (a < b && c > d) { run("x"); }</script>`;
    const html =
      script +
      sidebar([
        group("Q &amp; A", [link("/q/", "Q &amp; A", true), link("/q/a/", "A")]),
        group("NAS &amp; Services", [link("/n/", "N"), link("/s/", "S")], 1),
      ]);
    const out = nestParentPages(html);
    expect(out).toContain(script);
    expect(out).toContain("NAS &amp; Services");
    expect(out).toContain(`<path d="M0 0" />`);
    expect(out).toContain(`<ul class="top-level" data-astro-cid-x>`);
  });

  test("throws when a marked link is not the first item of its group", () => {
    const html = sidebar([group("G", [link("/a/", "A"), link("/b/", "B", true)])]);
    expect(() => nestParentPages(html)).toThrow(/starlight-parent-pages.*1 sidebar item/s);
  });

  test("throws when a marked link is the only item of its group", () => {
    const html = sidebar([group("G", [link("/a/", "A", true)])]);
    expect(() => nestParentPages(html)).toThrow(/starlight-parent-pages/);
  });

  test("throws when a marked link is not inside a group", () => {
    const html = sidebar([link("/a/", "A", true), link("/b/", "B")]);
    expect(() => nestParentPages(html)).toThrow(/starlight-parent-pages/);
  });

  test("throws when the group markup has no group label", () => {
    const html = sidebar([group("G", [link("/a/", "A", true), link("/b/", "B")])]).replace("group-label", "label");
    expect(() => nestParentPages(html)).toThrow(/markup has changed/);
  });
});
