# "Find a Stay" enter transition: design and motion script

## Concept
Clicking Find a Stay should feel like stepping through a door into a room. The button is the doorway: it swells out of its own position until it is the whole screen, and the destination opens inside that colour.

Why this works: the expansion starts at the exact rect and colour of the clicked button, so the user's eye follows one object. The scale-up of the label mimics moving toward the door. Brand yellow (#ffe536) fills the screen so the hand-off to the app feels like part of the brand and not a loading state.

## Script (total about 900 ms same tab)
| Time | Beat | Detail |
|---|---|---|
| 0 ms | Press | Button compresses to 0.97 (whileTap). Click is accepted once; later clicks are ignored. |
| 0 ms | Door appears | A fixed overlay is portalled to `document.body` (avoids navbar/hero `overflow-hidden` clipping and backdrop-filter stacking). It is positioned at the button's rect, with the button's own computed corner radius (`border-top-left-radius`) and current background colour, so square-ish buttons do not flash into a pill. The overlay uses `z-[1400]`, above MUI Drawer (1200) and Modal (1300), so it also covers the mobile menu. |
| 0 to 750 ms | Expand | top/left/width/height go to the full viewport, radius to 0, colour to #ffe536. Easing cubic-bezier(0.76, 0, 0.24, 1) (slow start, fast middle, soft landing). |
| 0 to 750 ms | Label | Button label stays centred and scales to 1.6x, as if approaching it. |
| 350 ms | Subtext | "Opening PgBee" fades in (250 ms, 70% opacity). |
| 750 to 900 ms | Hold | Full yellow screen for 150 ms so the arrival registers. |
| 900 ms | Navigate | Same tab: `window.location.href`. The overlay stays until the page unloads. |

## Same tab everywhere
No enter button uses `target="_blank"`. Every Find a Stay and List Your Property button navigates in the same tab after the animation. (`AnimatedButton` still supports `target="_blank"` for non-enter use, but no enter button sets it.)

## Mobile drawer
The drawer stays open while an app button runs its transition, so the button (and its navigation timer) is not unmounted. The drawer closes only from its three menu links, the backdrop, or Escape. The overlay is portalled to `document.body` after the MUI modal opened, so MUI's `aria-hidden` on siblings does not apply to it, and it is `aria-hidden` itself.

## Accessibility and edge cases
- prefers-reduced-motion: no expansion or scaling. A 150 ms fade to the full yellow screen, then navigate at 150 ms.
- Overlay is `aria-hidden`; the button gets `aria-busy` while running. Focus stays on the button.
- Cursor: the overlay is `pointer-events-auto`, so it blocks stray clicks during the transition.
- Back/forward (bfcache): a `pageshow` listener with `persisted` clears the overlay and state, so users never return to a yellow screen.
- Pending timers are cleared on unmount.
- Mobile: overlay uses `100dvh` so browser chrome does not leave a gap.
- Popup blockers: `window.open` runs after a timer, as in the previous implementation. If a browser blocks it, the overlay still fades out after 400 ms.

## Per-button colour
`enterColor` (default #ffe536) sets the colour the overlay grows into, and `enterTextColor` (default #000) sets the label colour on it. Convention: every List Your Property button (hero, About, ConversionCTA, desktop header, drawer) uses `enterColor="#000"` and `enterTextColor="#fff"`, so owners get a black overlay. The hero button is solid black so the overlay starts opaque; other owner buttons start from their own background.

## Logo icon
`logo` (opt-in) shows the PgBee icon (`/logo-icon.svg`, drawn as a CSS mask filled with `currentColor`) before the label, about 1.2em tall, so it follows each button's text colour. With `enter`, the overlay also shows the icon above the label in `enterTextColor`, fading in at 200 ms and scaling with the label. All enter buttons use it.

## Scope
Opt-in via the `enter` prop on `components/AnimatedButton.tsx`. Used by every Find a Stay button (desktop header, drawer, hero, ConversionCTA) and every List Your Property button (desktop header, drawer, hero, About, ConversionCTA). Contact Us keeps the check-icon animation.
