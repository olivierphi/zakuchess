import { Hono } from "hono";
import { logger } from "hono/logger";
import { actions, middleware, i18n, pages } from "astro/hono";

// https://docs.astro.build/en/guides/routing/#using-with-hono

const app = new Hono();

// Hono middleware
app.use(logger());

// Quick test route:
app.get("/hi", (c) => {
  return c.text("Hello Hono!");
});

// Astro handlers (as Hono middleware)
app.use(actions());
app.use(middleware());
app.use(i18n());
app.use(pages());

export default app;
