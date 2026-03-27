import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);

await jiti.import("./src/env");

/** @type {import("next").NextConfig} */
const config = {
  transpilePackages: ["@zmall/shared", "@zmall/ui"],
  typescript: { ignoreBuildErrors: true },
};

export default config;
