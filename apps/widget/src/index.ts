// Renderer (static mount, used by Hub demo)
export { mountWidget, createWidgetMount } from "./renderer/mount";
export {
  buildWidgetHTML,
  buildLoadingHTML,
  buildErrorHTML,
  buildNoFingerprintHTML,
} from "./renderer/template";
export { WIDGET_CSS } from "./renderer/styles";

// API
export { createApiClient } from "./api/client";
export { fetchScore } from "./api/score";
export { emitEvent } from "./api/events";
export { checkSaved, saveItem, unsaveItem } from "./api/saved";
export { emitStoreEvent, emitFeedback } from "./api/telemetry";

// Extraction
export { extractProduct } from "./extractors/product";

// Detection
export { isProductPage } from "./loader/detect";

// Controller (programmatic lifecycle)
export { runWidget } from "./controller";

// Types
export type { WidgetData, MountOptions, WidgetHandle } from "./renderer/mount";
export type {
  ApiClient,
  ApiClientConfig,
  ScoreResult,
  ScoreSuccess,
  ScoreError,
} from "./api/client";
export type {
  WidgetConfig,
  ProductData,
  WidgetInstance,
} from "./controller";
