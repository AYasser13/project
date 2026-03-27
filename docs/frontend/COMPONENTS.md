# Z-Mall Component Library

All reusable components live in `packages/ui/src/components/`.
Import pattern: `import { Button } from "@zmall/ui/button"`.

## Rule: NO GRADIENTS

No component may use CSS gradients. All backgrounds are flat solid colours.

## Components

### Button (`@zmall/ui/button`)

Renders a `<button>` element with variant styling via CVA.

**Props:**

| Prop      | Type                                                    | Default     |
|-----------|---------------------------------------------------------|-------------|
| `variant` | `"primary" \| "secondary" \| "ghost" \| "destructive" \| "link"` | `"primary"` |
| `size`    | `"sm" \| "md" \| "lg" \| "icon"`                       | `"md"`      |

**Usage rules:**
- Primary (copper) for main CTAs.
- Secondary (navy outline) for secondary actions.
- Ghost for navigation or low-emphasis actions.
- Never use more than one primary button per section.

---

### Card (`@zmall/ui/card`)

Ivory-surface container with sand border and subtle shadow. 14px radius.

**Exports:** `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.

**Usage rules:**
- Use Card for any boxed content section.
- CardHeader and CardContent provide consistent spacing (px-6, pt-6/pt-4, pb-6).

---

### Input (`@zmall/ui/input`)

Form input with optional `label` and `error` props.

**Exports:** `Input`, `Textarea`.

**Usage rules:**
- Always provide `id` and `label` for accessibility.
- Error state turns the border red and shows the error text below.

---

### Badge (`@zmall/ui/badge`)

Inline status indicator.

**Variants:** `"default" | "copper" | "navy" | "success" | "warning" | "destructive"`.

---

### Logo (`@zmall/ui/logo`)

Renders the "Z-Mall" wordmark in Playfair Display.

**Sizes:** `"sm" | "md" | "lg"`.

---

### ScoreRing (`@zmall/ui/score-ring`)

SVG circular progress ring for displaying scores.

**Props:**

| Prop          | Type     | Default |
|---------------|----------|---------|
| `value`       | `number` | —       |
| `label`       | `string` | —       |
| `size`        | `number` | 72      |
| `strokeWidth` | `number` | 5       |
| `color`       | `string` | auto    |

Auto colour: green >= 70, amber >= 40, red < 40.

---

## Hub Layout Components (app-level)

These live in `apps/hub/src/app/_components/` and are not in the shared UI package.

### SiteHeader
Sticky navigation bar with logo, nav links, and auth buttons.

### SiteFooter
Four-column footer with links and copyright.

### AuthLayout
Split-screen layout: left navy editorial panel, right ivory form panel.
Props: `heading`, `subheading`, `children`.

### DashboardLayout
Sidebar navigation for store dashboard pages. Navy sidebar with icon nav links.
Uses `usePathname()` for active state highlighting.
