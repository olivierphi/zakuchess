// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import preact from "@astrojs/preact";
import node from "@astrojs/node";

// https://astro.build/config
export default defineConfig({
  output: "server",
  session: false,
  adapter: node({
    mode: "standalone",
  }),

  integrations: [preact({ compat: true })],

  devToolbar: {
    enabled: false,
  },

  fonts: [
    // Pixel art title font, versioned locally:
    {
      provider: fontProviders.local(),
      name: "Fibberish",
      cssVariable: "--font-fibberish",
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/fibberish.ttf"],
            weight: "normal",
            style: "normal",
          },
        ],
      },
    },
    // General font:
    {
      provider: fontProviders.fontsource(),
      name: "Open Sans",
      cssVariable: "--font-open-sans",
    },
  ],
});
