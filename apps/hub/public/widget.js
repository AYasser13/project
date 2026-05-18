"use strict";(()=>{var X=Object.defineProperty;var E=(t,r)=>()=>(t&&(r=t(t=0)),r);var Y=(t,r)=>{for(var e in r)X(t,e,{get:r[e],enumerable:!0})};async function q(t,r){try{let e=await fetch(`${r}/api/feedback`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(t),credentials:"include",keepalive:!0});return e.ok?{ok:!0}:{ok:!1,error:`Server error: ${e.status}`}}catch(e){return console.error("[feedback] fetch failed:",e),{ok:!1,error:"Network or CORS error"}}}var N=E(()=>{"use strict"});var W={};Y(W,{renderFeedback:()=>it});function it(t){let{container:r,widgetId:e,itemId:o,hubUrl:n,onSubmitted:i,onError:a}=t,s=0,c="",m=!1,u=new Set,y=document.createElement("style");y.textContent=`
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
  `;let p=document.createElement("div");p.className="wfb-wrap",p.innerHTML=`
    <div class="wfb-title">How was your fit experience?</div>

    <div class="wfb-section">Overall rating</div>
    <div class="wfb-stars">
      <span class="wfb-star" data-v="1">\u2605</span>
      <span class="wfb-star" data-v="2">\u2605</span>
      <span class="wfb-star" data-v="3">\u2605</span>
      <span class="wfb-star" data-v="4">\u2605</span>
      <span class="wfb-star" data-v="5">\u2605</span>
    </div>

    <div class="wfb-section">Did the item fit as predicted?</div>
    <div class="wfb-fit-row">
      <button class="wfb-fit-btn" data-fit="yes">\u2713 Yes, perfectly</button>
      <button class="wfb-fit-btn" data-fit="partial">~ Partially</button>
      <button class="wfb-fit-btn" data-fit="no">\u2717 No, it was off</button>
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
    <textarea class="wfb-textarea" maxlength="300" placeholder="Optional \u2014 tell us more\u2026"></textarea>

    <div class="wfb-footer">
      <span class="wfb-char">0 / 300</span>
      <button class="wfb-submit" disabled>Send feedback</button>
    </div>

    <div class="wfb-error">Something went wrong. Please try again.</div>
  `,r.appendChild(y),r.appendChild(p);let _=p.querySelectorAll(".wfb-star"),k=p.querySelectorAll(".wfb-fit-btn"),J=p.querySelectorAll(".wfb-tag"),z=p.querySelector(".wfb-textarea"),Z=p.querySelector(".wfb-char"),f=p.querySelector(".wfb-submit"),w=p.querySelector(".wfb-error");function P(){f.disabled=!(s>0&&c!=="")}function G(l){w.textContent=l,w.classList.add("visible")}function K(){w.classList.remove("visible")}function V(){p.innerHTML=`
      <div class="wfb-success">
        <div class="wfb-success-icon">\u2705</div>
        <div class="wfb-success-title">Thank you for your feedback!</div>
        <div class="wfb-success-sub">Your response helps us improve the fit assistant.</div>
      </div>
    `}_.forEach(l=>{l.addEventListener("click",()=>{s=Number(l.dataset.v),_.forEach(d=>d.classList.toggle("lit",Number(d.dataset.v)<=s)),P()})}),k.forEach(l=>{l.addEventListener("click",()=>{c=l.dataset.fit,k.forEach(d=>d.className="wfb-fit-btn"),l.classList.add(`sel-${c}`),P()})}),J.forEach(l=>{l.addEventListener("click",()=>{let d=l.dataset.t;u.has(d)?(u.delete(d),l.classList.remove("selected")):(u.add(d),l.classList.add("selected"))})}),z.addEventListener("input",()=>{Z.textContent=`${z.value.length} / 300`}),f.addEventListener("click",async()=>{if(m||f.disabled)return;m=!0,K(),f.textContent="Sending\u2026",f.disabled=!0;let l={rating:s,fit:c,tags:[...u],comment:z.value.trim(),timestamp:new Date().toISOString(),widgetId:e,itemId:o,feedbackToken:t.feedbackToken},d=await q(l,n);console.log("[feedback] result:",d),d.ok?(V(),i?.()):(m=!1,f.textContent="Send feedback",f.disabled=!1,G(d.error??"Something went wrong. Please try again."),a?.(d.error??"Unknown error"))})}var U=E(()=>{"use strict";N()});function b(t,r){try{let e=`${t.replace(/\/+$/,"")}/api/profile/events`;fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(r),credentials:"include",keepalive:!0}).catch(()=>{})}catch{}}async function T(t,r){try{let e=`${t.replace(/\/+$/,"")}/api/profile/saved?check=${encodeURIComponent(r)}`,o=new AbortController,n=setTimeout(()=>o.abort(),2e3),i=await fetch(e,{credentials:"include",signal:o.signal});return clearTimeout(n),i.ok?(await i.json()).saved===!0:!1}catch{return!1}}async function C(t,r){try{let e=`${t.replace(/\/+$/,"")}/api/profile/saved`,o=new AbortController,n=setTimeout(()=>o.abort(),2e3),i=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(r),credentials:"include",signal:o.signal});return clearTimeout(n),i.ok}catch{return!1}}async function A(t,r){try{let e=`${t.replace(/\/+$/,"")}/api/profile/saved`,o=new AbortController,n=setTimeout(()=>o.abort(),2e3),i=await fetch(e,{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({product_url:r}),credentials:"include",signal:o.signal});return clearTimeout(n),i.ok}catch{return!1}}async function L(t,r){let e=`${t.replace(/\/+$/,"")}/api/score`,o=new AbortController,n=setTimeout(()=>o.abort(),2e3);try{let i=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(r),signal:o.signal,credentials:"include"});return clearTimeout(n),i.ok?await i.json():null}catch{return clearTimeout(n),null}}function h(t,r){try{let e=`${t.replace(/\/+$/,"")}/api/events`;fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(r),credentials:"include",keepalive:!0}).catch(()=>{})}catch{}}function Q(){try{let t=document.querySelectorAll('script[type="application/ld+json"]');for(let r of t){let e=r.textContent;if(!e)continue;let o=JSON.parse(e),n=S(o);if(n)return n}}catch{}return null}function S(t){if(!t||typeof t!="object")return null;if(Array.isArray(t)){for(let r of t){let e=S(r);if(e)return e}return null}return t["@type"]==="Product"||t["@type"]==="IndividualProduct"||Array.isArray(t["@type"])&&t["@type"].includes("Product")?t:t["@graph"]&&Array.isArray(t["@graph"])?S(t["@graph"]):null}function M(t){let r={store_id:t,domain:window.location.hostname,product_url:window.location.href,product_id:null,title:null,brand:null,price:null,currency:null,category:null,colors:null,available_sizes:null,material_text:null,description_text:null,size_chart_raw:null,images:null};try{let e=Q();e&&Object.assign(r,j(e)),console.log("after json ld extraction -> ",r)}catch{}return r}function j(t){let r={};for(let[e,o]of Object.entries(t))o!=null&&(r[e]=o);return r}var F=`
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
`;function v(t,r=!1){let e=r?100-t:t;return e>=70?"#059669":e>=40?"#D97706":"#DC2626"}function g(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function x(t,r,e=!0){let n=[{label:"Fit Score",value:t.fitScore,color:v(t.fitScore)},{label:"Risk",value:t.riskScore,color:v(t.riskScore,!0)},{label:"Match",value:t.matchScore,color:v(t.matchScore)},{label:"Final",value:t.finalScore,color:v(t.finalScore)}].map(u=>`
    <div class="zm-score-tile">
      <span class="zm-score-value" style="color:${u.color}">${u.value}</span>
      <span class="zm-score-label">${u.label}</span>
    </div>`).join(""),i=t.explanations.map(u=>`<li>${g(u)}</li>`).join(""),a=t.recommendedSize?`<div class="zm-size-rec"><strong>Size ${g(t.recommendedSize)}</strong> recommended (${t.sizeConfidence}% confidence)</div>`:"",s=r?`<a class="zm-btn zm-btn-primary" href="${g(r)}" target="_blank" rel="noopener">Get your size match</a>`:'<button class="zm-btn zm-btn-primary" data-zm-action="sizing">Complete Sizing</button>',c='<button class="zm-btn zm-btn-save" data-zm-action="save" data-zm-saved="false">\u2661 Save</button>',m=e?'<div class="zm-branding">Powered by <a href="https://z-mall.com" target="_blank" rel="noopener">Z-Mall</a></div>':"";return`
<div class="zm-widget">
  <div class="zm-header">
    <div>
      <span class="zm-logo">Z-Mall</span>
      <span class="zm-label">Size Advisor</span>
    </div>
    <span class="zm-final-badge">${t.finalScore} / 100</span>
  </div>
  <div class="zm-scores">${n}</div>
  <div class="zm-explanations"><ul>${i}</ul></div>
  ${a}
  <div class="zm-actions">
    ${c}
    <button class="zm-btn zm-btn-ghost" data-zm-action="feedback">Feedback</button>
    ${s}
  </div>
  ${m}
</div>`}function $(){return`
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
</div>`}function H(t,r){return`
<div class="zm-widget">
  <div class="zm-header">
    <div>
      <span class="zm-logo">Z-Mall</span>
      <span class="zm-label">Size Advisor</span>
    </div>
  </div>
  <div class="zm-error">
    <p>${g(t)}</p>
    <a class="zm-btn zm-btn-primary" href="${g(r)}/auth/login" target="_blank" rel="noopener">
      Log in to Z-Mall
    </a>
  </div>
</div>`}function O(t){return`
<div class="zm-widget">
  <div class="zm-header">
    <div>
      <span class="zm-logo">Z-Mall</span>
      <span class="zm-label">Size Advisor</span>
    </div>
  </div>
  <div class="zm-error">
    <p>Complete your Size Fingerprint for personalised scores.</p>
    <a class="zm-btn zm-btn-primary" href="${g(t)}/onboarding/camera" target="_blank" rel="noopener">
      Complete Sizing
    </a>
  </div>
</div>`}function I(t,r,e){let o=t.attachShadow({mode:"open"}),n=document.createElement("style");if(n.textContent=F,e){let s=Object.entries(e).map(([c,m])=>`${c}: ${m};`).join(`
`);n.textContent+=`
:host { ${s} }`}o.appendChild(n);let i=document.createElement("div");i.className="zm-root",i.innerHTML=r,o.appendChild(i);function a(s){i.innerHTML=s}return{shadow:o,update:a}}var tt=[/\/products?\//i,/\/p\//i,/\/item\//i,/\/dp\//i,/\/shop\/.+/i,/\/catalog\/.+\/.+/i,/\/collections?\/.+\/.+/i];function et(){let t=window.location.pathname;return tt.some(r=>r.test(t))}function rt(){try{let t=document.querySelectorAll('script[type="application/ld+json"]');for(let r of t){let e=r.textContent;if(e&&/"@type"\s*:\s*"Product"/i.test(e))return console.log("the product is here -> ",!0),!0}}catch{}return!1}function nt(){try{let r=document.querySelector('meta[property="og:type"]')?.getAttribute("content")?.toLowerCase();return r==="product"||r==="og:product"}catch{return!1}}function ot(){try{return document.querySelector('meta[property="product:price:amount"]')!==null}catch{return!1}}function R(){try{return!!(rt()||nt()||ot()||et())}catch{return!1}}function at(){let t=document.querySelector("script[data-store-id]")??document.currentScript;if(!t)return null;let r=t.getAttribute("data-store-id"),e=t.getAttribute("data-public-key");if(!r||!e)return null;let o=t.getAttribute("data-hub-url")??st(t.getAttribute("src"));return{storeId:r,publicKey:e,hubUrl:o,theme:t.getAttribute("data-theme")??"auto",placement:t.getAttribute("data-placement")??"pdp"}}function st(t){if(!t)return window.location.origin;try{return new URL(t,window.location.href).origin}catch{return window.location.origin}}function ct(t){if(t==="dark")return{"--zm-bg":"#1E1E2E","--zm-surface":"#2A2A3C","--zm-text":"#E4E4E7","--zm-muted":"#A1A1AA","--zm-border":"#3F3F50","--zm-shadow":"0 2px 6px 0 rgba(0,0,0,0.3)"};if(t==="brand")try{let e=document.querySelector('meta[name="theme-color"]')?.getAttribute("content");if(e)return{"--zm-accent":e,"--zm-accent-hover":e}}catch{}}var D="zmall-widget-root";function lt(t){let r=document.getElementById(D);if(r)return r;let e=document.createElement("div");e.id=D,e.style.cssText="max-width:380px;margin:16px 0;font-size:0;line-height:0;";let o=dt(t);return o&&o.parentNode?o.parentNode.insertBefore(e,o.nextSibling):document.body.appendChild(e),e}function dt(t){try{let r=document.querySelector('form[action*="cart"], [data-product-form], .product-form');if(r)return r;let e=document.querySelector("[data-product-info], .product-info, .product-details, .product__info, .product-single__meta");if(e)return e;if(t?.parentElement&&t.parentElement!==document.head)return t;let o=document.querySelector("main");if(o)return o}catch{}return null}function ut(t,r,e){if(!r){t.update(H("Unable to analyze \u2014 limited data available.",e));return}if(r.recommended_size===null&&r.size_confidence===0&&r.explanations.some(s=>s.toLowerCase().includes("size fingerprint"))){t.update(O(e));return}let n=r.store_plan!=="PRO",i=r.recommended_size===null&&r.risk_score>=60,a={fitScore:r.fit_score,riskScore:r.risk_score,matchScore:r.match_score,finalScore:r.final_score,recommendedSize:r.recommended_size,sizeConfidence:r.size_confidence,explanations:r.explanations};if(i){let s=encodeURIComponent(window.location.href),c=`${e}/auth/login?redirect=${s}`;t.update(x(a,c,n))}else t.update(x(a,void 0,n))}async function B(){let t=at();if(!t||!R())return;let r=document.querySelector("script[data-store-id]"),e=lt(r);if(e.shadowRoot)return;let o=I(e,$(),ct(t.theme)),n=M(t.storeId);console.log("the payload we want to send to the hub -> ",n),b(t.hubUrl,{event_type:"view",product_url:n.product_url,domain:n.domain,store_id:n.store_id,product_id:n.product_id,title:n.title,brand:n.brand,price:n.price,currency:n.currency,category:n.category}),h(t.hubUrl,{event_type:"impression",store_id:t.storeId,product_url:n.product_url,domain:n.domain,product_id:n.product_id,title:n.title,brand:n.brand,category:n.category});let i=Date.now(),a=await L(t.hubUrl,n),s=Date.now()-i;h(t.hubUrl,{event_type:"latency",store_id:t.storeId,product_url:n.product_url,domain:n.domain,latency_ms:s}),a&&h(t.hubUrl,{event_type:"score",store_id:t.storeId,product_url:n.product_url,domain:n.domain,product_id:n.product_id,title:n.title,brand:n.brand,category:n.category,final_score:a.final_score,fit_score:a.fit_score,risk_score:a.risk_score,match_score:a.match_score}),ut(o,a,t.hubUrl),pt(o,t.hubUrl,n),mt(o,t.hubUrl,n),ft(o,t.hubUrl,t.storeId,n)}function pt(t,r,e){try{let n=t.shadow.querySelector("[data-zm-action='save']");if(!n)return;T(r,e.product_url).then(i=>{i&&(n.setAttribute("data-zm-saved","true"),n.textContent="\u2665 Saved")}),n.addEventListener("click",()=>{n.getAttribute("data-zm-saved")==="true"?(n.setAttribute("data-zm-saved","false"),n.textContent="\u2661 Save",A(r,e.product_url),b(r,{event_type:"unsave",product_url:e.product_url,domain:e.domain,store_id:e.store_id})):(n.setAttribute("data-zm-saved","true"),n.textContent="\u2665 Saved",C(r,{product_url:e.product_url,domain:e.domain,store_id:e.store_id,product_id:e.product_id,title:e.title,brand:e.brand,price:e.price,currency:e.currency,image_url:e.images?.[0]??null,category:e.category}),b(r,{event_type:"save",product_url:e.product_url,domain:e.domain,store_id:e.store_id}))})}catch{}}function mt(t,r,e){try{t.shadow.addEventListener("click",()=>{b(r,{event_type:"click",product_url:e.product_url,domain:e.domain,store_id:e.store_id}),h(r,{event_type:"click",store_id:e.store_id,product_url:e.product_url,domain:e.domain})},{once:!0})}catch{}}function ft(t,r,e,o){try{let n=t.shadow,i=n.querySelector("[data-zm-action='feedback']");if(!i)return;let a=new URLSearchParams(window.location.search),s=a.get("zm_feedback_token");if(s){i.style.display="none";let c=document.createElement("div");n.appendChild(c),a.delete("zm_feedback_token");let m=window.location.pathname+(a.toString()?"?"+a.toString():"")+window.location.hash;window.history.replaceState({},"",m),Promise.resolve().then(()=>(U(),W)).then(({renderFeedback:u})=>{u({container:c,widgetId:e,itemId:o.product_id??void 0,hubUrl:r,feedbackToken:s,onSubmitted:()=>console.log("[widget] feedback submitted"),onError:y=>console.error("[widget] feedback error:",y)})});return}i.addEventListener("click",()=>{let c=encodeURIComponent(window.location.href);window.location.href=`${r}/auth/login?redirect=${c}`})}catch{}}try{document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>{B().catch(()=>{})}):B().catch(()=>{})}catch{}})();
//# sourceMappingURL=widget.js.map
