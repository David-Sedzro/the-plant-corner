import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig } from "vite";

function htmlPartials() {
  const partialDirectory = resolve(import.meta.dirname, "partials");

  return {
    name: "html-partials",
    enforce: "pre",
    async transformIndexHtml(html, context) {
      const partialNames = [
        ...new Set(
          [...html.matchAll(/<!--\s*@include:([a-z][a-z-]*)\s*-->/g)].map(
            ([, name]) => name,
          ),
        ),
      ];
      const partials = Object.fromEntries(
        await Promise.all(
          partialNames.map(async (name) => [
            name,
            await readFile(resolve(partialDirectory, `${name}.html`), "utf8"),
          ]),
        ),
      );
      const pageName =
        context.path
          .split("?")[0]
          .split("/")
          .pop()
          ?.replace(/\.html$/, "") || "index";
      const activePage =
        pageName === "index"
          ? "home"
          : pageName === "care-tips"
            ? "care"
            : pageName === "favorites"
              ? "favorites"
              : "shop";
      if (partials.header) {
        partials.header = partials.header.replace(
          /data-nav-page="([^"]+)"/g,
          (_, navPage) => (navPage === activePage ? 'aria-current="page"' : ""),
        );
      }

      return html.replace(/<!--\s*@include:([a-z-]+)\s*-->/g, (_, name) => {
        const partial = partials[name];
        if (!partial) {
          throw new Error(`Unknown HTML partial "${name}".`);
        }
        return partial;
      });
    },
  };
}

export default defineConfig({
  // GitHub Pages serves the site from /the-plant-corner/, not the domain root.
  base: "/the-plant-corner/",
  plugins: [htmlPartials()],
  input: {
    main: resolve(import.meta.dirname, "index.html"),
    shop: resolve(import.meta.dirname, "shop.html"),
    favorites: resolve(import.meta.dirname, "favorites.html"),
    product: resolve(import.meta.dirname, "product-details.html"),
    care: resolve(import.meta.dirname, "care-tips.html"),
    quiz: resolve(import.meta.dirname, "plant-quiz.html"),
  },
});
