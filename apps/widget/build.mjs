import { build } from "esbuild";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

await build({
  entryPoints: [resolve(__dirname, "src/loader/loader.ts")],
  bundle: true,
  minify: true,
  sourcemap: true,
  platform: "browser",
  target: ["es2020"],
  format: "iife",
  outfile: resolve(__dirname, "dist/loader.js"),
});

console.log("Widget built → dist/loader.js");