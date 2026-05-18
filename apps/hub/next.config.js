import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);

await jiti.import("./src/env");

/** @type {import("next").NextConfig} */
const config = {
  transpilePackages: ["@zmall/shared", "@zmall/ui"],
  typescript: { ignoreBuildErrors: true },
  async headers() {
    return [
      {
        source: "/api/feedback/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "http://localhost:8080" },
          { key: "Access-Control-Allow-Methods", value: "GET, POST, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type" },
          { key: "Access-Control-Allow-Credentials", value: "true" },
        ],
      },
    ];
  },
};

export default config;