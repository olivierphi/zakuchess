// @ts-check
import { defineConfig, fontProviders } from "astro/config";

import react from "@astrojs/react";

// https://astro.build/config
export default defineConfig({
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

  integrations: [react()],
});
