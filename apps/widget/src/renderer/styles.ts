/**
 * Widget CSS — uses CSS custom properties for theming.
 *
 * Variables injected by the host or defaulting here:
 *   --zm-bg, --zm-surface, --zm-text, --zm-muted, --zm-border,
 *   --zm-accent, --zm-radius, --zm-shadow
 */
export const WIDGET_CSS = `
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

.zm-widget {
  background: var(--zm-surface);
  border: 1px solid var(--zm-border);
  border-radius: var(--zm-radius);
  box-shadow: var(--zm-shadow);
  overflow: hidden;
  max-width: 380px;
}

/* Header */
.zm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--zm-border);
}
.zm-logo {
  font-weight: 700;
  font-size: 13px;
  color: #0B1F3B;
  letter-spacing: -0.02em;
}
.zm-label {
  font-size: 11px;
  color: var(--zm-muted);
  margin-left: 6px;
}
.zm-final-badge {
  background: rgba(184,107,61,0.1);
  color: var(--zm-accent);
  font-weight: 600;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 6px;
}

/* Score grid */
.zm-scores {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 12px 16px;
}
.zm-score-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 10px 8px;
  background: var(--zm-bg);
  border-radius: 8px;
}
.zm-score-value {
  font-size: 22px;
  font-weight: 700;
  line-height: 1;
}
.zm-score-label {
  font-size: 11px;
  color: var(--zm-muted);
  font-weight: 500;
}

/* Explanations */
.zm-explanations {
  padding: 0 16px 12px;
}
.zm-explanations ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.zm-explanations li {
  font-size: 12px;
  color: var(--zm-muted);
  padding: 3px 0;
  display: flex;
  align-items: flex-start;
  gap: 6px;
}
.zm-explanations li::before {
  content: '';
  display: block;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--zm-accent);
  margin-top: 6px;
  flex-shrink: 0;
}

/* Actions */
.zm-actions {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--zm-border);
}
.zm-btn {
  flex: 1;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  text-align: center;
  transition: background-color 150ms;
}
.zm-btn-primary {
  background: var(--zm-accent);
  color: #FFFFFF;
}
.zm-btn-primary:hover {
  background: var(--zm-accent-hover);
}
.zm-btn-ghost {
  background: transparent;
  color: var(--zm-muted);
  border: 1px solid var(--zm-border);
}
.zm-btn-ghost:hover {
  background: var(--zm-bg);
}

/* Save button */
.zm-btn-save {
  background: transparent;
  color: var(--zm-accent);
  border: 1px solid var(--zm-accent);
}
.zm-btn-save:hover {
  background: rgba(184,107,61,0.08);
}
.zm-btn-save[data-zm-saved="true"] {
  background: var(--zm-accent);
  color: #FFFFFF;
}

/* Size recommendation */
.zm-size-rec {
  padding: 10px 16px;
  background: var(--zm-bg);
  font-size: 12px;
  color: var(--zm-text);
  border-top: 1px solid var(--zm-border);
}
.zm-size-rec strong {
  font-weight: 600;
}

/* Loading state */
.zm-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 28px 16px;
  font-size: 12px;
  color: var(--zm-muted);
}
.zm-spinner {
  width: 24px;
  height: 24px;
  border: 3px solid var(--zm-border);
  border-top-color: var(--zm-accent);
  border-radius: 50%;
  animation: zm-spin 0.7s linear infinite;
}
@keyframes zm-spin {
  to { transform: rotate(360deg); }
}

/* Error / CTA state */
.zm-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px 16px;
  text-align: center;
}
.zm-error p {
  margin: 0;
  font-size: 12px;
  color: var(--zm-muted);
  line-height: 1.5;
}
.zm-error .zm-btn {
  display: inline-block;
  text-decoration: none;
}

/* Branding (FREE plan) */
.zm-branding {
  text-align: center;
  padding: 6px 16px 8px;
  font-size: 10px;
  color: var(--zm-muted);
  border-top: 1px solid var(--zm-border);
}
.zm-branding a {
  color: var(--zm-accent);
  text-decoration: none;
  font-weight: 600;
}
.zm-branding a:hover {
  text-decoration: underline;
}
`;
