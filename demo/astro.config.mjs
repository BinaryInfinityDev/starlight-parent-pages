import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import starlightParentPages from "@binary-infinity-dev/starlight-parent-pages";

// This site is both the plugin's documentation and the fixture its browser tests run against.
// The tests rely on the sidebar below: a parent page at the top level ("Configuration"), a nested one ("Fruit") and
// an ordinary item with the marker set to `false` ("Plain Page").
export default defineConfig({
  integrations: [
    starlight({
      title: "starlight-parent-pages",
      social: [
        {
          icon: "github",
          label: "GitHub repository",
          href: "https://github.com/BinaryInfinityDev/starlight-parent-pages",
        },
      ],
      plugins: [starlightParentPages()],
      sidebar: [
        { label: "Getting Started", slug: "getting-started" },
        {
          label: "Configuration",
          items: [
            { label: "Configuration", slug: "configuration", attrs: { "data-parent-page": true } },
            { label: "Behaviour", slug: "configuration/behaviour" },
            { label: "Theming", slug: "configuration/theming" },
            { label: "Existing Sidebar Override", slug: "configuration/existing-override" },
          ],
        },
        {
          label: "Examples",
          items: [
            // An explicit `false` is the same as leaving the attribute out: this stays an ordinary item.
            { label: "Plain Page", slug: "examples/plain", attrs: { "data-parent-page": false } },
            {
              label: "Fruit",
              items: [
                { label: "Fruit", slug: "examples/fruit", attrs: { "data-parent-page": true } },
                { label: "Apples", slug: "examples/fruit/apples" },
                { label: "Pears", slug: "examples/fruit/pears" },
              ],
            },
          ],
        },
        { label: "How It Works", slug: "how-it-works" },
      ],
    }),
  ],
});
