# Z-Mall UI Specification

## Design Philosophy

- **Editorial fashion aesthetic**: clean, restrained, confident.
- **Navy + Beige + Copper** palette. No gradients. Subtle shadows only.
- **Typography**: Inter (body), Playfair Display (headlines).
- Cards use 14px radius, ivory surface, sand border.

---

## Page Layouts

### Landing Page (`/`)

**Purpose:** B2B-first marketing page for store owners.

**Structure (top to bottom):**

1. **SiteHeader** — sticky, ivory bg, logo left, nav centre, auth buttons right.
2. **Hero** — two-column on desktop. Left: headline (display font), subtitle, two CTAs (primary + secondary). Right: widget preview mock card.
3. **How It Works** — three-column steps (01, 02, 03) with copper step numbers.
4. **Value Blocks** — three Card components with metric, label, title, description.
5. **Integration** — code snippet in dark (navy) container, terminal-style header dots.
6. **Pricing** — three-tier Card grid. Middle tier highlighted with copper border.
7. **SiteFooter** — four-column links.

**Spacing:** sections use `py-24`, max-width `7xl`, `px-6` side padding.

---

### Auth Pages (`/auth/login`, `/auth/signup`)

**Layout:** `AuthLayout` component — split screen.
- Left (lg+): navy background, display heading, subtitle, copyright.
- Right: ivory background, form card centred vertically.
- Mobile: left panel hidden, logo shown above form.

**Form fields:** Input components with labels. Primary button full-width. Link to alternate auth page below.

---

### Camera Onboarding (`/onboarding/camera`)

**Layout:** minimal header + two-column content.
- Left: camera viewport placeholder (3:4 aspect ratio, dashed border, camera icon).
- Right: tips card with bulleted advice + privacy notice card.
- Bottom of camera area: Capture button (disabled until camera active) + Skip link.

---

### Profile (`/profile`)

**Layout:** SiteHeader + single-column centred content + SiteFooter.
- **Size Fingerprint card** — badge showing completion status, CTA to camera.
- **Account card** — key-value rows.
- **Preferences card** — placeholder text.
- **Danger zone card** — red-tinted border, delete button.

---

### Return (`/return`)

Minimal centred page: logo, "Returning..." text, animated progress bar (copper on sand), fallback link.

---

### Store Signup (`/store/signup`)

Uses AuthLayout. Form: store name, domain, email, password. CTA: "Create Store Account".

---

### Store Dashboard (`/store/dashboard/*`)

**Layout:** `DashboardLayout` — persistent navy sidebar + main content area.
- Sidebar: logo, icon nav links (Overview, Integration, Analytics, Settings), store avatar footer.
- Active link has `bg-sidebar-accent` highlight.
- Mobile: sidebar hidden, simple top header instead.

**Overview:** KPI cards (4-column grid) + 2-column chart/table placeholders.
**Integration:** snippet code block, allowed domains list, URL pattern inputs.
**Analytics:** chart placeholders, high-risk products table, feedback summary.
**Settings:** store profile form, widget appearance selects, API keys display, danger zone.

---

### Docs (`/docs`)

SiteHeader + single-column centred content + SiteFooter.
- Quick start with code snippet.
- Attribute reference table.
- Theme mode cards.
- Link to widget demo page.

---

### Widget Demo (`/docs/widget-demo`)

Simulated fashion PDP page (product image placeholder, title, price, size grid, add-to-cart button) with the Z-Mall widget mounted via Shadow DOM alongside.

---

## Widget Anatomy

The widget renders inside a Shadow DOM host and is fully style-isolated.

```
┌──────────────────────────────┐
│ Header: logo + final badge   │
├──────────────────────────────┤
│ 2×2 Score Grid               │
│  ┌──────┐  ┌──────┐         │
│  │ Fit  │  │ Risk │         │
│  └──────┘  └──────┘         │
│  ┌──────┐  ┌──────┐         │
│  │Match │  │Final │         │
│  └──────┘  └──────┘         │
├──────────────────────────────┤
│ Explanation bullets           │
├──────────────────────────────┤
│ Size recommendation bar       │
├──────────────────────────────┤
│ Actions: Why? | Feedback |   │
│          Complete Sizing     │
└──────────────────────────────┘
```

**Theming:** all colours are CSS variables prefixed `--zm-`. Stores can override via `data-theme` attribute or by setting variables on the host element.

**Max-width:** 380px. Responsive within that bound.
