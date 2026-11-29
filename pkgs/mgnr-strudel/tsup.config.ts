import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  clean: true,
  platform: 'browser',
  noExternal: ['@mgnr/core'],
  splitting: false,
  minify: false,
  dts: false,
  sourcemap: false,
});
