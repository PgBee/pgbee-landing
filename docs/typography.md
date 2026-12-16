# Typography scale

Tokens live in `app/globals.css` in the `@theme static` block and generate Tailwind utilities (`text-body`, `text-meta`, ...). All sizes are fluid `clamp()` values, so components do not need `sm:`/`lg:` size variants.

| Token / class | Range (px) | Use |
| --- | --- | --- |
| `.display-title` (`--text-display`) | 44 to 108 | Hero h1 only |
| `.section-title` / `text-title` | 24 to 48 | Section h2, page h1 (privacy, terms, refund) |
| `text-card-title` | 18 to 22 | h3 and card headings, footer column headings, legal sub-headings |
| `text-stat` | 24 to 36 | Hero stat numbers |
| `.section-description` / `text-lead` | 16 to 18 | Paragraph under a heading (hero, CTA, Play Store, FAQ, Work) |
| `text-button` | 16 to 18 | Buttons (hero, CTA, forms, drawer) |
| `text-body` | 14 to 16 | Card text, FAQ answers, testimonials, legal text, footer links |
| `text-meta` | 13 to 14 | Nav links and nav buttons, stat labels, footer small text, captions |
| `text-label` | 11 | Uppercase diagram labels (BeePath) |

Rules
- Do not use `text-xs/sm/base/lg/xl/2xl...` or `text-[Npx]` for copy. Pick a token.
- The shared classes sit in `@layer components`, so utilities (`text-white`, `mb-4`) override them. Never add unlayered element or class font-size rules: they beat every Tailwind v4 utility.
- Exceptions: `AnimatedButton` enter overlay and the `MorphText` block in `Work.tsx` keep their own sizes.
