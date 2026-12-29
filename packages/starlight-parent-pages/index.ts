import type { StarlightPlugin } from "@astrojs/starlight/types";

/**
 * Starlight plugin: lets a page be the parent of other pages in the sidebar.
 *
 * In the sidebar config, make a group and mark its first item with `attrs: { "data-parent-page": true }`. That page then
 * heads the group: its link takes the place of the group heading and the remaining items nest under it.
 *
 * The plugin wraps Starlight's own Sidebar component and rearranges the HTML it renders. It carries no copy of
 * Starlight's markup or styles.
 */
export default function starlightParentPages(): StarlightPlugin {
  return {
    name: "starlight-parent-pages",
    hooks: {
      "config:setup"({ config, logger, updateConfig }) {
        if (config.components?.Sidebar) {
          logger.warn(
            "A `Sidebar` component override is already set, so starlight-parent-pages is not active. " +
              "Remove that override, or wrap your sidebar in `@binary-infinity-dev/starlight-parent-pages/components/ParentPages.astro`.",
          );
          return;
        }
        updateConfig({
          components: {
            ...config.components,
            Sidebar: "@binary-infinity-dev/starlight-parent-pages/overrides/Sidebar.astro",
          },
        });
      },
    },
  };
}
