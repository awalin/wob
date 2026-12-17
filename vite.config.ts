// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

import profiles from "./src/data/alumnae.json" with { type: "json" };

// SITE_BASE=/wob/ builds for the github.io project address; unset (/) is for womenofbuet.com.
const base = process.env["SITE_BASE"] ?? "/";

// GitHub Pages is static: prerender every route, including one page per profile.
const pages = [
  { path: "/" },
  { path: "/our-stories" },
  { path: "/directory" },
  { path: "/who-we-are" },
  ...(profiles as { slug: string }[]).map((p) => ({ path: `/alumnae/${p.slug}` })),
];

export default defineConfig({
  vite: { base },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    prerender: { enabled: true, crawlLinks: true },
    pages,
  },
});
