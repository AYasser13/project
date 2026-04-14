export interface WidgetData {
  fitScore: number;
  riskScore: number;
  matchScore: number;
  finalScore: number;
  recommendedSize: string | null;
  sizeConfidence: number;
  explanations: string[];
}

function scoreColor(value: number, invert = false): string {
  const effective = invert ? 100 - value : value;
  if (effective >= 70) return "#059669";
  if (effective >= 40) return "#D97706";
  return "#DC2626";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildWidgetHTML(data: WidgetData, ctaHref?: string, showBranding = true): string {
  const tiles = [
    { label: "Fit Score", value: data.fitScore, color: scoreColor(data.fitScore) },
    { label: "Risk", value: data.riskScore, color: scoreColor(data.riskScore, true) },
    { label: "Match", value: data.matchScore, color: scoreColor(data.matchScore) },
    { label: "Final", value: data.finalScore, color: scoreColor(data.finalScore) },
  ];

  const tilesHTML = tiles
    .map(
      (t) => `
    <div class="zm-score-tile">
      <span class="zm-score-value" style="color:${t.color}">${t.value}</span>
      <span class="zm-score-label">${t.label}</span>
    </div>`,
    )
    .join("");

  const explanationsHTML = data.explanations
    .map((e) => `<li>${escapeHtml(e)}</li>`)
    .join("");

  const sizeRec = data.recommendedSize
    ? `<div class="zm-size-rec"><strong>Size ${escapeHtml(data.recommendedSize)}</strong> recommended (${data.sizeConfidence}% confidence)</div>`
    : "";

  const primaryBtn = ctaHref
    ? `<a class="zm-btn zm-btn-primary" href="${escapeHtml(ctaHref)}" target="_blank" rel="noopener">Get your size match</a>`
    : `<button class="zm-btn zm-btn-primary" data-zm-action="sizing">Complete Sizing</button>`;

  const saveBtn = `<button class="zm-btn zm-btn-save" data-zm-action="save" data-zm-saved="false">\u2661 Save</button>`;

  const brandingHTML = showBranding
    ? `<div class="zm-branding">Powered by <a href="https://z-mall.com" target="_blank" rel="noopener">Z-Mall</a></div>`
    : "";

  return `
<div class="zm-widget">
  <div class="zm-header">
    <div>
      <span class="zm-logo">Z-Mall</span>
      <span class="zm-label">Size Advisor</span>
    </div>
    <span class="zm-final-badge">${data.finalScore} / 100</span>
  </div>
  <div class="zm-scores">${tilesHTML}</div>
  <div class="zm-explanations"><ul>${explanationsHTML}</ul></div>
  ${sizeRec}
  <div class="zm-actions">
    ${saveBtn}
    <button class="zm-btn zm-btn-ghost" data-zm-action="feedback">Feedback</button>
    ${primaryBtn}
  </div>
  ${brandingHTML}
</div>`;
}

export function buildLoadingHTML(): string {
  return `
<div class="zm-widget">
  <div class="zm-header">
    <div>
      <span class="zm-logo">Z-Mall</span>
      <span class="zm-label">Size Advisor</span>
    </div>
  </div>
  <div class="zm-loading">
    <div class="zm-spinner"></div>
    <span>Analyzing fit&hellip;</span>
  </div>
</div>`;
}

export function buildErrorHTML(message: string, hubUrl: string): string {
  return `
<div class="zm-widget">
  <div class="zm-header">
    <div>
      <span class="zm-logo">Z-Mall</span>
      <span class="zm-label">Size Advisor</span>
    </div>
  </div>
  <div class="zm-error">
    <p>${escapeHtml(message)}</p>
    <a class="zm-btn zm-btn-primary" href="${escapeHtml(hubUrl)}/auth/login" target="_blank" rel="noopener">
      Log in to Z-Mall
    </a>
  </div>
</div>`;
}

export function buildNoFingerprintHTML(hubUrl: string): string {
  return `
<div class="zm-widget">
  <div class="zm-header">
    <div>
      <span class="zm-logo">Z-Mall</span>
      <span class="zm-label">Size Advisor</span>
    </div>
  </div>
  <div class="zm-error">
    <p>Complete your Size Fingerprint for personalised scores.</p>
    <a class="zm-btn zm-btn-primary" href="${escapeHtml(hubUrl)}/onboarding/camera" target="_blank" rel="noopener">
      Complete Sizing
    </a>
  </div>
</div>`;
}
