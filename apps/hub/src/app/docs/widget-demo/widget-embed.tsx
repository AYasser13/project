"use client";

import { useEffect, useRef } from "react";

const WIDGET_CSS = `
:host {
  --zm-bg: #FBF7F0;
  --zm-surface: #FFFFFF;
  --zm-text: #0F172A;
  --zm-muted: #475569;
  --zm-border: #E7D7C1;
  --zm-accent: #B86B3D;
  --zm-accent-hover: #A55E34;
  --zm-radius: 14px;
  --zm-shadow: 0 2px 6px 0 rgba(15,23,42,0.06), 0 1px 3px -1px rgba(15,23,42,0.04);
  all: initial;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: var(--zm-text);
  display: block;
}
.zm-widget { background: var(--zm-surface); border: 1px solid var(--zm-border); border-radius: var(--zm-radius); box-shadow: var(--zm-shadow); overflow: hidden; max-width: 380px; }
.zm-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--zm-border); }
.zm-logo { font-weight: 700; font-size: 13px; color: #0B1F3B; letter-spacing: -0.02em; }
.zm-label { font-size: 11px; color: var(--zm-muted); margin-left: 6px; }
.zm-final-badge { background: rgba(184,107,61,0.1); color: var(--zm-accent); font-weight: 600; font-size: 12px; padding: 2px 8px; border-radius: 6px; }
.zm-scores { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 12px 16px; }
.zm-score-tile { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px 8px; background: var(--zm-bg); border-radius: 8px; }
.zm-score-value { font-size: 22px; font-weight: 700; line-height: 1; }
.zm-score-label { font-size: 11px; color: var(--zm-muted); font-weight: 500; }
.zm-explanations { padding: 0 16px 12px; }
.zm-explanations ul { list-style: none; margin: 0; padding: 0; }
.zm-explanations li { font-size: 12px; color: var(--zm-muted); padding: 3px 0; display: flex; align-items: flex-start; gap: 6px; }
.zm-explanations li::before { content: ''; display: block; width: 5px; height: 5px; border-radius: 50%; background: var(--zm-accent); margin-top: 6px; flex-shrink: 0; }
.zm-size-rec { padding: 10px 16px; background: var(--zm-bg); font-size: 12px; color: var(--zm-text); border-top: 1px solid var(--zm-border); }
.zm-size-rec strong { font-weight: 600; }
.zm-actions { display: flex; gap: 8px; padding: 12px 16px; border-top: 1px solid var(--zm-border); }
.zm-btn { flex: 1; padding: 8px 12px; font-size: 12px; font-weight: 600; border-radius: 8px; border: none; cursor: pointer; text-align: center; transition: background-color 150ms; }
.zm-btn-primary { background: var(--zm-accent); color: #FFFFFF; }
.zm-btn-primary:hover { background: var(--zm-accent-hover); }
.zm-btn-ghost { background: transparent; color: var(--zm-muted); border: 1px solid var(--zm-border); }
.zm-btn-ghost:hover { background: var(--zm-bg); }
`;

const WIDGET_HTML = `
<div class="zm-widget">
  <div class="zm-header">
    <div><span class="zm-logo">Z-Mall</span><span class="zm-label">Size Advisor</span></div>
    <span class="zm-final-badge">82 / 100</span>
  </div>
  <div class="zm-scores">
    <div class="zm-score-tile"><span class="zm-score-value" style="color:#059669">88</span><span class="zm-score-label">Fit Score</span></div>
    <div class="zm-score-tile"><span class="zm-score-value" style="color:#059669">15</span><span class="zm-score-label">Risk</span></div>
    <div class="zm-score-tile"><span class="zm-score-value" style="color:#059669">76</span><span class="zm-score-label">Match</span></div>
    <div class="zm-score-tile"><span class="zm-score-value" style="color:#B86B3D">82</span><span class="zm-score-label">Final</span></div>
  </div>
  <div class="zm-explanations"><ul>
    <li>Size M recommended for your measurements</li>
    <li>Good fit for athletic build type</li>
    <li>Low risk — size chart available</li>
    <li>Color and style match your preferences</li>
  </ul></div>
  <div class="zm-size-rec"><strong>Size M</strong> recommended (87% confidence)</div>
  <div class="zm-actions">
    <button class="zm-btn zm-btn-ghost">Why?</button>
    <button class="zm-btn zm-btn-ghost">Feedback</button>
    <button class="zm-btn zm-btn-primary">Complete Sizing</button>
  </div>
</div>`;

export function WidgetDemoEmbed() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || host.shadowRoot) return;

    const shadow = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = WIDGET_CSS;
    shadow.appendChild(style);

    const wrapper = document.createElement("div");
    wrapper.innerHTML = WIDGET_HTML;
    shadow.appendChild(wrapper);
  }, []);

  return <div ref={hostRef} />;
}
