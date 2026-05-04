import { build } from "esbuild";
import { copyFileSync, mkdirSync } from "fs";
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
  outfile: resolve(__dirname, "dist/widget.js"),
});

const hubPublic = resolve(__dirname, "../hub/public");
mkdirSync(hubPublic, { recursive: true });
copyFileSync(resolve(__dirname, "dist/widget.js"), resolve(hubPublic, "widget.js"));

console.log("Widget built → dist/widget.js");
console.log("Copied       → apps/hub/public/widget.js");