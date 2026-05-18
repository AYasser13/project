import { submitFeedback, FeedbackPayload } from '../api/feedback';

export interface FeedbackRendererOptions {
  container: HTMLElement;
  widgetId: string;
  itemId?: string;
  hubUrl: string;
  feedbackToken?: string;
  onSubmitted?: () => void;
  onError?: (error: string) => void;
}

export function renderFeedback(options: FeedbackRendererOptions): void {
  const { container, widgetId, itemId, hubUrl, onSubmitted, onError } = options;

  let rating = 0;
  let fit: 'yes' | 'partial' | 'no' | '' = '';
  let isSubmitting = false;
  const tags = new Set<string>();

  // styles go INTO the container (shadow DOM), not document.head
  const style = document.createElement('style');
  style.textContent = `
    .wfb-wrap{font-family:system-ui,sans-serif;padding:18px;max-width:400px;border:1px solid #e5e7eb;border-radius:12px;background:#fff;color:#111;box-sizing:border-box;margin-top:12px}
    .wfb-title{font-size:15px;font-weight:600;margin-bottom:14px}
    .wfb-section{font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;margin-bottom:7px;margin-top:12px}
    .wfb-stars{display:flex;gap:6px;margin-bottom:4px}
    .wfb-star{font-size:26px;cursor:pointer;color:#d1d5db;transition:color .12s;user-select:none;line-height:1}
    .wfb-star.lit{color:#f59e0b}
    .wfb-fit-row{display:flex;gap:8px}
    .wfb-fit-btn{flex:1;padding:8px 4px;border:1px solid #e5e7eb;border-radius:8px;background:#f9fafb;font-size:12px;cursor:pointer;text-align:center;transition:all .15s;font-family:inherit}
    .wfb-fit-btn:hover{background:#f3f4f6}
    .wfb-fit-btn.sel-yes{border-color:#16a34a;background:#f0fdf4;color:#15803d;font-weight:500}
    .wfb-fit-btn.sel-partial{border-color:#d97706;background:#fffbeb;color:#b45309;font-weight:500}
    .wfb-fit-btn.sel-no{border-color:#dc2626;background:#fef2f2;color:#b91c1c;font-weight:500}
    .wfb-tags{display:flex;flex-wrap:wrap;gap:6px}
    .wfb-tag{font-size:11px;padding:4px 11px;border-radius:20px;border:1px solid #e5e7eb;background:#f9fafb;cursor:pointer;transition:all .15s;user-select:none}
    .wfb-tag:hover{background:#f3f4f6}
    .wfb-tag.selected{border-color:#2563eb;background:#eff6ff;color:#1d4ed8}
    .wfb-textarea{width:100%;resize:none;border:1px solid #e5e7eb;border-radius:8px;padding:9px 11px;font-size:13px;height:76px;box-sizing:border-box;outline:none;font-family:inherit;color:#111;background:#fff;transition:border-color .15s}
    .wfb-textarea:focus{border-color:#2563eb}
    .wfb-footer{display:flex;align-items:center;justify-content:space-between;margin-top:14px}
    .wfb-char{font-size:11px;color:#9ca3af}
    .wfb-submit{background:#111;color:#fff;border:none;border-radius:8px;padding:9px 20px;font-size:13px;font-weight:500;cursor:pointer;transition:opacity .15s;font-family:inherit;min-width:130px}
    .wfb-submit:disabled{opacity:.35;cursor:not-allowed}
    .wfb-submit:not(:disabled):hover{opacity:.8}
    .wfb-error{margin-top:10px;font-size:12px;color:#dc2626;background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:8px 11px;display:none}
    .wfb-error.visible{display:block}
    .wfb-success{text-align:center;padding:32px 16px}
    .wfb-success-icon{font-size:36px;margin-bottom:10px}
    .wfb-success-title{font-size:15px;font-weight:600;color:#15803d;margin-bottom:4px}
    .wfb-success-sub{font-size:13px;color:#6b7280}
  `;

  // create the wrapper div
  const wrap = document.createElement('div');
  wrap.className = 'wfb-wrap';

  // build inner HTML
  wrap.innerHTML = `
    <div class="wfb-title">How was your fit experience?</div>

    <div class="wfb-section">Overall rating</div>
    <div class="wfb-stars">
      <span class="wfb-star" data-v="1">★</span>
      <span class="wfb-star" data-v="2">★</span>
      <span class="wfb-star" data-v="3">★</span>
      <span class="wfb-star" data-v="4">★</span>
      <span class="wfb-star" data-v="5">★</span>
    </div>

    <div class="wfb-section">Did the item fit as predicted?</div>
    <div class="wfb-fit-row">
      <button class="wfb-fit-btn" data-fit="yes">✓ Yes, perfectly</button>
      <button class="wfb-fit-btn" data-fit="partial">~ Partially</button>
      <button class="wfb-fit-btn" data-fit="no">✗ No, it was off</button>
    </div>

    <div class="wfb-section">What went well or not?</div>
    <div class="wfb-tags">
      <span class="wfb-tag" data-t="Size accurate">Size accurate</span>
      <span class="wfb-tag" data-t="Camera easy">Camera easy</span>
      <span class="wfb-tag" data-t="Fast results">Fast results</span>
      <span class="wfb-tag" data-t="Wrong fit">Wrong fit</span>
      <span class="wfb-tag" data-t="Confusing steps">Confusing steps</span>
      <span class="wfb-tag" data-t="Slow loading">Slow loading</span>
      <span class="wfb-tag" data-t="Great UX">Great UX</span>
    </div>

    <div class="wfb-section">Comments</div>
    <textarea class="wfb-textarea" maxlength="300" placeholder="Optional — tell us more…"></textarea>

    <div class="wfb-footer">
      <span class="wfb-char">0 / 300</span>
      <button class="wfb-submit" disabled>Send feedback</button>
    </div>

    <div class="wfb-error">Something went wrong. Please try again.</div>
  `;

  // append style and wrap directly into the container (inside shadow DOM)
  container.appendChild(style);
  container.appendChild(wrap);

  // query elements from wrap directly — not from container
  const starEls   = wrap.querySelectorAll<HTMLElement>('.wfb-star');
  const fitBtns   = wrap.querySelectorAll<HTMLButtonElement>('.wfb-fit-btn');
  const tagEls    = wrap.querySelectorAll<HTMLElement>('.wfb-tag');
  const textarea  = wrap.querySelector<HTMLTextAreaElement>('.wfb-textarea')!;
  const charCount = wrap.querySelector<HTMLElement>('.wfb-char')!;
  const submitBtn = wrap.querySelector<HTMLButtonElement>('.wfb-submit')!;
  const errorBox  = wrap.querySelector<HTMLElement>('.wfb-error')!;

  function updateSubmitState() {
    submitBtn.disabled = !(rating > 0 && fit !== '');
  }

  function showError(msg: string) {
    errorBox.textContent = msg;
    errorBox.classList.add('visible');
  }

  function hideError() {
    errorBox.classList.remove('visible');
  }

  function showSuccess() {
    wrap.innerHTML = `
      <div class="wfb-success">
        <div class="wfb-success-icon">✅</div>
        <div class="wfb-success-title">Thank you for your feedback!</div>
        <div class="wfb-success-sub">Your response helps us improve the fit assistant.</div>
      </div>
    `;
  }

  starEls.forEach(star => {
    star.addEventListener('click', () => {
      rating = Number(star.dataset.v);
      starEls.forEach(s => s.classList.toggle('lit', Number(s.dataset.v) <= rating));
      updateSubmitState();
    });
  });

  fitBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      fit = btn.dataset.fit as 'yes' | 'partial' | 'no';
      fitBtns.forEach(b => (b.className = 'wfb-fit-btn'));
      btn.classList.add(`sel-${fit}`);
      updateSubmitState();
    });
  });

  tagEls.forEach(tag => {
    tag.addEventListener('click', () => {
      const key = tag.dataset.t!;
      if (tags.has(key)) {
        tags.delete(key);
        tag.classList.remove('selected');
      } else {
        tags.add(key);
        tag.classList.add('selected');
      }
    });
  });

  textarea.addEventListener('input', () => {
    charCount.textContent = `${textarea.value.length} / 300`;
  });

  submitBtn.addEventListener('click', async () => {
  if (isSubmitting || submitBtn.disabled) return;

  isSubmitting = true;
  hideError();
  submitBtn.textContent = 'Sending…';
  submitBtn.disabled = true;

  const payload: FeedbackPayload = {
  rating,
  fit: fit as 'yes' | 'partial' | 'no',
  tags: [...tags],
  comment: textarea.value.trim(),
  timestamp: new Date().toISOString(),
  widgetId,
  itemId,
  feedbackToken: options.feedbackToken,
};

  const result = await submitFeedback(payload, hubUrl);

  console.log('[feedback] result:', result); // add this to confirm

  if (result.ok) {
    showSuccess();
    onSubmitted?.();
  } else {
    isSubmitting = false;
    submitBtn.textContent = 'Send feedback';
    submitBtn.disabled = false;
    showError(result.error ?? 'Something went wrong. Please try again.');
    onError?.(result.error ?? 'Unknown error');
  }
});
}