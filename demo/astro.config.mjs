import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import starlightParentPages from "@binary-infinity-dev/starlight-parent-pages";

// This site is both the plugin's documentation and the fixture its browser tests run against.
// The tests rely on the sidebar below: a parent page at the top level ("Configuration") and a nested one ("Fruit").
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
            { label: "Existing Sidebar Override", slug: "configuration/existing-override" },
          ],
        },
        {
          label: "Examples",
          items: [
            { label: "Plain Page", slug: "examples/plain" },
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
