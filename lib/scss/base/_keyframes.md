---
intro: Outputs shared CSS @keyframes (fades, directional slides, zoom/scale, spin, pulse, and wiggle) used by modals, popovers, disclosures, and loading states.
---

## Available Keyframes

`ulu.base-keyframes-styles()` outputs reusable `@keyframes` definitions at the top of the stylesheet so components (`modal`, `popover`, `skeleton`, `base/elements`) can reference them by name:

| Keyframe Name | Motion Description | Typical Usage |
| :--- | :--- | :--- |
| `UluFadeIn` / `UluFadeOut` | Opacity `0` &harr; `1` | Modal backdrops, tooltips, crossfades |
| `UluFadeInUp` / `UluFadeInDown` / `UluFadeDownOut` | Opacity + `10px` vertical translate | `<details>` disclosures, dropdowns, toasts |
| `UluFadeInLeft` / `UluFadeInRight` (`*More`) | Opacity + `10px` (or `50px`) horizontal translate | Side drawers (`.modal--left`, `.modal--right`) |
| `UluFadeOutLeft` / `UluFadeOutRight` (`*More`) | Opacity out + `10px` (or `50px`) horizontal translate | Closing side drawers and slide transitions |
| `UluFadeInZoom` / `UluScaleIn` | Opacity + `scale(0)` &rarr; `scale(1)` | Center modals and popovers |
| `UluSpin` | `rotate(0deg)` &rarr; `rotate(360deg)` | Loading spinners |
| `UluPulse` | `50% { opacity: 0.5 }` | Skeleton placeholders and status indicators |
| `UluWiggle` | Subtle periodic rotation (`±2deg`) | Attention badges and notification icons |

