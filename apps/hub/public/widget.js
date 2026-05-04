"use strict";(()=>{function u(t,r){try{let e=`${t.replace(/\/+$/,"")}/api/profile/events`;fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(r),credentials:"include",keepalive:!0}).catch(()=>{})}catch{}}async function h(t,r){try{let e=`${t.replace(/\/+$/,"")}/api/profile/saved?check=${encodeURIComponent(r)}`,o=new AbortController,n=setTimeout(()=>o.abort(),2e3),i=await fetch(e,{credentials:"include",signal:o.signal});return clearTimeout(n),i.ok?(await i.json()).saved===!0:!1}catch{return!1}}async function y(t,r){try{let e=`${t.replace(/\/+$/,"")}/api/profile/saved`,o=new AbortController,n=setTimeout(()=>o.abort(),2e3),i=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(r),credentials:"include",signal:o.signal});return clearTimeout(n),i.ok}catch{return!1}}async function z(t,r){try{let e=`${t.replace(/\/+$/,"")}/api/profile/saved`,o=new AbortController,n=setTimeout(()=>o.abort(),2e3),i=await fetch(e,{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({product_url:r}),credentials:"include",signal:o.signal});return clearTimeout(n),i.ok}catch{return!1}}async function v(t,r){let e=`${t.replace(/\/+$/,"")}/api/score`,o=new AbortController,n=setTimeout(()=>o.abort(),2e3);try{let i=await fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(r),signal:o.signal,credentials:"include"});return clearTimeout(n),i.ok?await i.json():null}catch{return clearTimeout(n),null}}function p(t,r){try{let e=`${t.replace(/\/+$/,"")}/api/events`;fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(r),credentials:"include",keepalive:!0}).catch(()=>{})}catch{}}function x(t,r){try{let e=`${t.replace(/\/+$/,"")}/api/feedback`;fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(r),credentials:"include",keepalive:!0}).catch(()=>{})}catch{}}function M(){try{let t=document.querySelectorAll('script[type="application/ld+json"]');for(let r of t){let e=r.textContent;if(!e)continue;let o=JSON.parse(e),n=b(o);if(n)return n}}catch{}return null}function b(t){if(!t||typeof t!="object")return null;if(Array.isArray(t)){for(let r of t){let e=b(r);if(e)return e}return null}return t["@type"]==="Product"||t["@type"]==="IndividualProduct"||Array.isArray(t["@type"])&&t["@type"].includes("Product")?t:t["@graph"]&&Array.isArray(t["@graph"])?b(t["@graph"]):null}function _(t){let r={store_id:t,domain:window.location.hostname,product_url:window.location.href,product_id:null,title:null,brand:null,price:null,currency:null,category:null,colors:null,available_sizes:null,material_text:null,description_text:null,size_chart_raw:null,images:null};try{let e=M();e&&Object.assign(r,F(e)),console.log("after json ld extraction -> ",r)}catch{}return r}function F(t){let r={};for(let[e,o]of Object.entries(t))o!=null&&(r[e]=o);return r}var S=`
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
`;function m(t,r=!1){let e=r?100-t:t;return e>=70?"#059669":e>=40?"#D97706":"#DC2626"}function s(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function g(t,r,e=!0){let n=[{label:"Fit Score",value:t.fitScore,color:m(t.fitScore)},{label:"Risk",value:t.riskScore,color:m(t.riskScore,!0)},{label:"Match",value:t.matchScore,color:m(t.matchScore)},{label:"Final",value:t.finalScore,color:m(t.finalScore)}].map(d=>`
    <div class="zm-score-tile">
      <span class="zm-score-value" style="color:${d.color}">${d.value}</span>
      <span class="zm-score-label">${d.label}</span>
    </div>`).join(""),i=t.explanations.map(d=>`<li>${s(d)}</li>`).join(""),a=t.recommendedSize?`<div class="zm-size-rec"><strong>Size ${s(t.recommendedSize)}</strong> recommended (${t.sizeConfidence}% confidence)</div>`:"",c=r?`<a class="zm-btn zm-btn-primary" href="${s(r)}" target="_blank" rel="noopener">Get your size match</a>`:'<button class="zm-btn zm-btn-primary" data-zm-action="sizing">Complete Sizing</button>',l='<button class="zm-btn zm-btn-save" data-zm-action="save" data-zm-saved="false">\u2661 Save</button>',f=e?'<div class="zm-branding">Powered by <a href="https://z-mall.com" target="_blank" rel="noopener">Z-Mall</a></div>':"";return`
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
    ${l}
    <button class="zm-btn zm-btn-ghost" data-zm-action="feedback">Feedback</button>
    ${c}
  </div>
  ${f}
</div>`}function w(){return`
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
</div>`}function P(t,r){return`
<div class="zm-widget">
  <div class="zm-header">
    <div>
      <span class="zm-logo">Z-Mall</span>
      <span class="zm-label">Size Advisor</span>
    </div>
  </div>
  <div class="zm-error">
    <p>${s(t)}</p>
    <a class="zm-btn zm-btn-primary" href="${s(r)}/auth/login" target="_blank" rel="noopener">
      Log in to Z-Mall
    </a>
  </div>
</div>`}function k(t){return`
<div class="zm-widget">
  <div class="zm-header">
    <div>
      <span class="zm-logo">Z-Mall</span>
      <span class="zm-label">Size Advisor</span>
    </div>
  </div>
  <div class="zm-error">
    <p>Complete your Size Fingerprint for personalised scores.</p>
    <a class="zm-btn zm-btn-primary" href="${s(t)}/onboarding/camera" target="_blank" rel="noopener">
      Complete Sizing
    </a>
  </div>
</div>`}function T(t,r,e){let o=t.attachShadow({mode:"open"}),n=document.createElement("style");if(n.textContent=S,e){let c=Object.entries(e).map(([l,f])=>`${l}: ${f};`).join(`
`);n.textContent+=`
:host { ${c} }`}o.appendChild(n);let i=document.createElement("div");i.className="zm-root",i.innerHTML=r,o.appendChild(i);function a(c){i.innerHTML=c}return{shadow:o,update:a}}var L=[/\/products?\//i,/\/p\//i,/\/item\//i,/\/dp\//i,/\/shop\/.+/i,/\/catalog\/.+\/.+/i,/\/collections?\/.+\/.+/i];function $(){let t=window.location.pathname;return L.some(r=>r.test(t))}function R(){try{let t=document.querySelectorAll('script[type="application/ld+json"]');for(let r of t){let e=r.textContent;if(e&&/"@type"\s*:\s*"Product"/i.test(e))return console.log("the product is here -> ",!0),!0}}catch{}return!1}function H(){try{let r=document.querySelector('meta[property="og:type"]')?.getAttribute("content")?.toLowerCase();return r==="product"||r==="og:product"}catch{return!1}}function O(){try{return document.querySelector('meta[property="product:price:amount"]')!==null}catch{return!1}}function A(){try{return!!(R()||H()||O()||$())}catch{return!1}}function I(){let t=document.querySelector("script[data-store-id]")??document.currentScript;if(!t)return null;let r=t.getAttribute("data-store-id"),e=t.getAttribute("data-public-key");if(!r||!e)return null;let o=t.getAttribute("data-hub-url")??W(t.getAttribute("src"));return{storeId:r,publicKey:e,hubUrl:o,theme:t.getAttribute("data-theme")??"auto",placement:t.getAttribute("data-placement")??"pdp"}}function W(t){if(!t)return window.location.origin;try{return new URL(t,window.location.href).origin}catch{return window.location.origin}}function q(t){if(t==="dark")return{"--zm-bg":"#1E1E2E","--zm-surface":"#2A2A3C","--zm-text":"#E4E4E7","--zm-muted":"#A1A1AA","--zm-border":"#3F3F50","--zm-shadow":"0 2px 6px 0 rgba(0,0,0,0.3)"};if(t==="brand")try{let e=document.querySelector('meta[name="theme-color"]')?.getAttribute("content");if(e)return{"--zm-accent":e,"--zm-accent-hover":e}}catch{}}var E="zmall-widget-root";function N(t){let r=document.getElementById(E);if(r)return r;let e=document.createElement("div");e.id=E,e.style.cssText="max-width:380px;margin:16px 0;font-size:0;line-height:0;";let o=D(t);return o&&o.parentNode?o.parentNode.insertBefore(e,o.nextSibling):document.body.appendChild(e),e}function D(t){try{let r=document.querySelector('form[action*="cart"], [data-product-form], .product-form');if(r)return r;let e=document.querySelector("[data-product-info], .product-info, .product-details, .product__info, .product-single__meta");if(e)return e;if(t?.parentElement&&t.parentElement!==document.head)return t;let o=document.querySelector("main");if(o)return o}catch{}return null}function B(t,r,e){if(!r){t.update(P("Unable to analyze \u2014 limited data available.",e));return}if(r.recommended_size===null&&r.size_confidence===0&&r.explanations.some(c=>c.toLowerCase().includes("size fingerprint"))){t.update(k(e));return}let n=r.store_plan!=="PRO",i=r.recommended_size===null&&r.risk_score>=60,a={fitScore:r.fit_score,riskScore:r.risk_score,matchScore:r.match_score,finalScore:r.final_score,recommendedSize:r.recommended_size,sizeConfidence:r.size_confidence,explanations:r.explanations};if(i){let c=encodeURIComponent(window.location.href),l=`${e}/auth/login?redirect=${c}`;t.update(g(a,l,n))}else t.update(g(a,void 0,n))}async function C(){let t=I();if(!t||!A())return;let r=document.querySelector("script[data-store-id]"),e=N(r);if(e.shadowRoot)return;let o=T(e,w(),q(t.theme)),n=_(t.storeId);console.log("the payload we want to send to the hub -> ",n),u(t.hubUrl,{event_type:"view",product_url:n.product_url,domain:n.domain,store_id:n.store_id,product_id:n.product_id,title:n.title,brand:n.brand,price:n.price,currency:n.currency,category:n.category}),p(t.hubUrl,{event_type:"impression",store_id:t.storeId,product_url:n.product_url,domain:n.domain,product_id:n.product_id,title:n.title,brand:n.brand,category:n.category});let i=Date.now(),a=await v(t.hubUrl,n),c=Date.now()-i;p(t.hubUrl,{event_type:"latency",store_id:t.storeId,product_url:n.product_url,domain:n.domain,latency_ms:c}),a&&p(t.hubUrl,{event_type:"score",store_id:t.storeId,product_url:n.product_url,domain:n.domain,product_id:n.product_id,title:n.title,brand:n.brand,category:n.category,final_score:a.final_score,fit_score:a.fit_score,risk_score:a.risk_score,match_score:a.match_score}),B(o,a,t.hubUrl),U(o,t.hubUrl,n),J(o,t.hubUrl,n),Z(o,t.hubUrl,t.storeId,n)}function U(t,r,e){try{let n=t.shadow.querySelector("[data-zm-action='save']");if(!n)return;h(r,e.product_url).then(i=>{i&&(n.setAttribute("data-zm-saved","true"),n.textContent="\u2665 Saved")}),n.addEventListener("click",()=>{n.getAttribute("data-zm-saved")==="true"?(n.setAttribute("data-zm-saved","false"),n.textContent="\u2661 Save",z(r,e.product_url),u(r,{event_type:"unsave",product_url:e.product_url,domain:e.domain,store_id:e.store_id})):(n.setAttribute("data-zm-saved","true"),n.textContent="\u2665 Saved",y(r,{product_url:e.product_url,domain:e.domain,store_id:e.store_id,product_id:e.product_id,title:e.title,brand:e.brand,price:e.price,currency:e.currency,image_url:e.images?.[0]??null,category:e.category}),u(r,{event_type:"save",product_url:e.product_url,domain:e.domain,store_id:e.store_id}))})}catch{}}function J(t,r,e){try{t.shadow.addEventListener("click",()=>{u(r,{event_type:"click",product_url:e.product_url,domain:e.domain,store_id:e.store_id}),p(r,{event_type:"click",store_id:e.store_id,product_url:e.product_url,domain:e.domain})},{once:!0})}catch{}}function Z(t,r,e,o){try{let i=t.shadow.querySelector("[data-zm-action='feedback']");if(!i)return;i.addEventListener("click",()=>{x(r,{store_id:e,product_url:o.product_url,domain:o.domain,product_id:o.product_id,title:o.title,score_helpful:!0}),i.textContent="Thanks!",i.disabled=!0})}catch{}}try{document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>{C().catch(()=>{})}):C().catch(()=>{})}catch{}})();
//# sourceMappingURL=widget.js.map
