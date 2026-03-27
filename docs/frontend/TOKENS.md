# Z-Mall Design Tokens

## Rule: NO GRADIENTS

No gradients are used anywhere in the Hub or Widget UI. All surfaces use flat solid colours. Shadows are subtle and uniform.

## Colour Palette

| Name         | Hex       | Usage                                    |
|--------------|-----------|------------------------------------------|
| Navy         | `#0B1F3B` | Primary brand, headings, sidebar bg      |
| Beige        | `#F4E9D8` | Muted surfaces, accents                  |
| Ivory        | `#FBF7F0` | Page background                          |
| Sand         | `#E7D7C1` | Borders, dividers, card borders          |
| Ink          | `#0F172A` | Body text, foreground                    |
| Slate        | `#475569` | Secondary text, descriptions             |
| Copper       | `#B86B3D` | Primary CTA, accent, links               |
| Copper Hover | `#A55E34` | Hover state for copper elements          |

### Semantic mapping (Tailwind CSS variables)

| Variable               | Value      |
|------------------------|------------|
| `--background`         | Ivory      |
| `--foreground`         | Ink        |
| `--card`               | White      |
| `--primary`            | Copper     |
| `--secondary`          | Navy       |
| `--muted`              | Beige      |
| `--muted-foreground`   | Slate      |
| `--accent`             | Beige      |
| `--border`             | Sand       |
| `--ring`               | Copper     |
| `--destructive`        | `#DC2626`  |
| `--sidebar`            | Navy       |

## Typography

| Role      | Family           | Tailwind class  | Usage                |
|-----------|------------------|-----------------|----------------------|
| Body      | Inter            | `font-sans`     | All body text        |
| Display   | Playfair Display | `font-display`  | Headings, hero text  |
| Monospace | Inter            | `font-mono`     | Code snippets        |

### Scale (defaults from Tailwind v4)

- `text-xs`: 12px
- `text-sm`: 14px
- `text-base`: 16px
- `text-lg`: 18px
- `text-xl`: 20px
- `text-2xl`: 24px
- `text-3xl`: 30px
- `text-4xl`: 36px
- `text-5xl`: 48px

## Border Radius

| Token         | Value  | Tailwind         |
|---------------|--------|------------------|
| `--radius-sm` | 10px   | `rounded-sm`     |
| `--radius-md` | 12px   | `rounded-md`     |
| `--radius-lg` | 14px   | `rounded-lg`     |
| `--radius-xl` | 18px   | `rounded-xl`     |
| Card default  | 14px   | `rounded-[14px]` |

## Shadows (subtle, no gradients)

| Token          | Value                                              |
|----------------|----------------------------------------------------|
| `--shadow-xs`  | `0 1px 3px 0 rgba(15,23,42,0.04)`                 |
| `--shadow-sm`  | `0 1px 4px 0 rgba(15,23,42,0.06), ...`            |
| `--shadow`     | `0 2px 6px 0 rgba(15,23,42,0.06), ...`            |
| `--shadow-md`  | `0 4px 8px -1px rgba(15,23,42,0.07), ...`         |
| `--shadow-lg`  | `0 8px 16px -2px rgba(15,23,42,0.08), ...`        |

All shadow bases use `rgba(15,23,42,...)` (ink-based). No coloured or gradient shadows.

## Button Variants

| Variant     | Background   | Text   | Border         |
|-------------|-------------|--------|----------------|
| Primary     | Copper      | White  | None           |
| Secondary   | Transparent | Navy   | 2px Navy       |
| Ghost       | Transparent | Ink    | None           |
| Destructive | Red-600     | White  | None           |
| Link        | None        | Copper | Underline      |

## Widget CSS Variables

The store widget uses its own CSS custom properties scoped to the Shadow DOM host:

| Variable           | Default    | Purpose             |
|--------------------|------------|---------------------|
| `--zm-bg`          | `#FBF7F0`  | Background          |
| `--zm-surface`     | `#FFFFFF`  | Card surface        |
| `--zm-text`        | `#0F172A`  | Text colour         |
| `--zm-muted`       | `#475569`  | Secondary text      |
| `--zm-border`      | `#E7D7C1`  | Borders             |
| `--zm-accent`      | `#B86B3D`  | Accent / CTA        |
| `--zm-accent-hover`| `#A55E34`  | Accent hover        |
| `--zm-radius`      | `14px`     | Border radius       |
| `--zm-shadow`      | (subtle)   | Box shadow          |
