import { WIDGET_CSS } from "./styles";
import { buildWidgetHTML } from "./template";

import type { WidgetData } from "./template";

export type { WidgetData };

export interface MountOptions {
  container: HTMLElement;
  data: WidgetData;
  themeOverrides?: Partial<Record<string, string>>;
}

/**
 * Mount the widget into a Shadow DOM root with static data.
 * Used by the Hub demo page and as a one-shot render.
 */
export function mountWidget(opts: MountOptions): ShadowRoot {
  const shadow = opts.container.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = WIDGET_CSS;

  if (opts.themeOverrides) {
    const overrides = Object.entries(opts.themeOverrides)
      .map(([k, v]) => `${k}: ${v};`)
      .join("\n");
    style.textContent += `\n:host { ${overrides} }`;
  }

  shadow.appendChild(style);

  const wrapper = document.createElement("div");
  wrapper.className = "zm-root";
  wrapper.innerHTML = buildWidgetHTML(opts.data);
  shadow.appendChild(wrapper);

  return shadow;
}

export interface WidgetHandle {
  shadow: ShadowRoot;
  update: (html: string) => void;
}

/**
 * Create a Shadow DOM mount point with initial HTML.
 * Returns a handle that allows replacing the widget HTML at any time
 * (loading → scores, loading → error, etc.)
 */
export function createWidgetMount(
  container: HTMLElement,
  initialHtml: string,
  themeOverrides?: Partial<Record<string, string>>,
): WidgetHandle {
  const shadow = container.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = WIDGET_CSS;

  if (themeOverrides) {
    const overrides = Object.entries(themeOverrides)
      .map(([k, v]) => `${k}: ${v};`)
      .join("\n");
    style.textContent += `\n:host { ${overrides} }`;
  }

  shadow.appendChild(style);

  const wrapper = document.createElement("div");
  wrapper.className = "zm-root";
  wrapper.innerHTML = initialHtml;
  shadow.appendChild(wrapper);

  function update(html: string) {
    wrapper.innerHTML = html;
  }

  return { shadow, update };
}
