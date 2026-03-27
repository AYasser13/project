import { defineConfig } from "eslint/config";

import { baseConfig, restrictEnvAccess } from "@zmall/eslint-config/base";
import { nextjsConfig } from "@zmall/eslint-config/nextjs";
import { reactConfig } from "@zmall/eslint-config/react";

export default defineConfig(
  {
    ignores: [".next/**"],
  },
  baseConfig,
  reactConfig,
  nextjsConfig,
  restrictEnvAccess,
);
