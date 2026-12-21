import { defineConfig } from "tsup";

const shared = {
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  treeshake: true,
  splitting: false,
  minify: false,
  external: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"]
} as const;

export default defineConfig([
  {
    ...shared,
    entry: {
      index: "src/index.ts"
    },
    // The provider and hooks are client code. Without this directive, importing them from a
    // Next.js server component fails to build. The Rollup tree-shaking pass would strip it.
    banner: { js: '"use client";' },
    treeshake: false,
    clean: true
  },
  {
    ...shared,
    entry: {
      server: "src/server.ts"
    },
    clean: false
  }
]);
