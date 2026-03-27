import { defineConfig } from "eslint/config";

import { baseConfig } from "@zmall/eslint-config/base";
import { reactConfig } from "@zmall/eslint-config/react";

export default defineConfig(baseConfig, reactConfig);
