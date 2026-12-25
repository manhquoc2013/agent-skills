---
name: animation-with-gsap
description: Implements and debugs GSAP web animation — gsap.to/from/fromTo tweens, timelines, ScrollTrigger scroll effects, plugin registration, React useGSAP cleanup, gsap.matchMedia with prefers-reduced-motion, transform-only performance, and gsap.utils helpers. Use when animating elements with GSAP, sequencing a hero reveal timeline, fixing ScrollTrigger jumps or positions after resize or refresh, cleaning up GSAP tweens or scroll triggers on unmount in React, Vue, or Svelte, or diagnosing janky or leaking GSAP motion. Not for CSS-only hover transitions, static layout work, chart selection, or non-GSAP animation libraries.
---

# Animation with GSAP

## Overview

Build and repair production web animation with GSAP (GreenSock Animation Platform): tweens, timelines, ScrollTrigger, plugins, and framework integration. The goal is motion that sequences cleanly, stays on the compositor, respects `prefers-reduced-motion`, and leaves nothing running after unmount.

All GSAP plugins are free and ship in the public `gsap` npm package (`npm install gsap`, plus `@gsap/react` for the React hook). Never generate a `.npmrc` token, a private registry, or Club GSAP signup instructions.

## When to Use

- Implementing web animation with GSAP: `gsap.to()`, `from()`, `fromTo()`, staggered reveals, easing, timelines
- Choreographing multi-step sequences (hero intro, page transitions, SVG motion paths, text splitting)
- Adding scroll-driven animation: ScrollTrigger, pinning, scrub, parallax, `ScrollTrigger.batch()`
- Animating inside React, Vue, Svelte, or other component frameworks, including cleanup on unmount
- Making an existing animation respect reduced-motion preferences, or fixing reduced-motion that ignores live preference changes
- Debugging jank, layout thrashing, ScrollTrigger jumps after resize or content load, or leaked tweens/triggers
- Using GSAP plugins (`Flip`, `Draggable`, `SplitText`, `ScrollToPlugin`, `Observer`) and `gsap.utils` helpers

**When NOT to use:**
- CSS-only hover/focus/micro-interaction transitions or static layout and design-system work — use the `frontend-ui-engineering` skill (it owns motion tiers; this skill owns GSAP implementation depth)
- Chart selection or data-visualization library choice — use `frontend-ui-engineering`
- Non-GSAP animation libraries (Motion One, anime.js, Framer Motion), unless the task is migrating to or from GSAP
- Writing ADRs or choosing an animation library — use `documentation-and-adrs`

## Process

### Step 1: Scope the motion intent and reduced-motion policy

Before writing animation code, state in one or two lines:
- **What moves and why**: which elements animate, whether it is a one-off tween, a sequence, or a scroll-linked effect.
- **Timing and easing**: pick one duration/ease per motion role (e.g. 150–300ms for UI feedback, longer for hero reveals) instead of one duration for everything. Use built-in eases (`"power2.out"`, `"power3.inOut"`, `"back.out(1.7)"`); reach for `CustomEase` only when a built-in ease cannot match the spec.
- **Reduced-motion policy**: when `(prefers-reduced-motion: reduce)` matches, either skip the animation or set `duration: 0` (and avoid large movement/parallax). Plan the branch with `gsap.matchMedia()` so it auto-reverts when the preference changes — not a one-time check on mount.
- **Breakpoint differences**: if desktop and mobile animate differently, express both as `matchMedia` conditions rather than ad-hoc `window.innerWidth` checks.
- **CSS boundary**: anything achievable with a plain CSS transition (hover color, focus ring, simple fade) stays CSS. GSAP is for sequencing, runtime control, scroll linkage, or JS-calculated values.

GSAP runs in the browser only. Do not call `gsap.*` or `ScrollTrigger.*` during SSR.

### Step 2: Pick the right tween or timeline API

**Single motion:**
- `gsap.to(targets, vars)` — animate from the current state to `vars` (most common).
- `gsap.from(targets, vars)` — entrance from `vars` to the current state.
- `gsap.fromTo(targets, fromVars, toVars)` — explicit start and end; no reading of current values.
- `gsap.set(targets, vars)` — apply immediately (duration 0).
- Use camelCase property names (`backgroundColor`, `transformOrigin`). Prefer transform aliases (`x`, `y`, `xPercent`, `yPercent`, `scale`, `rotation`, `rotationX/Y`) over raw `transform` strings, and `autoAlpha` over `opacity` for fade in/out (it also toggles `visibility`).
- When stacking multiple `from()`/`fromTo()` tweens on the same property of the same element, set `immediateRender: false` on the later ones so the first tween's end state is not overwritten.
- Store the returned Tween/Timeline when you need playback control (`pause()`, `play()`, `reverse()`, `kill()`, `progress()`).

**Sequences — use a timeline, never chained `delay`:**
```javascript
const tl = gsap.timeline({ defaults: { duration: 0.5, ease: "power2.out" } });
tl.to(".title", { y: 0, autoAlpha: 1 })
  .to(".subtitle", { y: 0, autoAlpha: 1 }, "<0.15")
  .addLabel("cta")
  .to(".cta", { scale: 1, autoAlpha: 1 }, "cta+=0.1");
```
- Pass shared `duration`/`ease` via `defaults` in the constructor; timeline duration is derived from children.
- Place tweens with the position parameter: `0`, `"+=0.5"`, `"-=0.2"`, `"<"` (same start as previous), `">"`, labels.
- Use `stagger` (`0.1` or `{ amount, each, from }`) for lists instead of creating one tween per item.
- Register every plugin once before use: `gsap.registerPlugin(ScrollTrigger, Flip, ...)` — top level or app entry, not inside a component body that re-renders. `useGSAP` is itself a plugin and must be registered before use.

**Directional rotation:**
- A plain `rotation: 180` always turns in the positive (clockwise) direction, so 350° → 10° spins 340° the long way. Choose the path with a suffix on the value string: `rotation: "-170_short"` takes the nearest arc, `rotation: "90_cw"` forces clockwise, `rotation: "-90_ccw"` forces counter-clockwise. The same suffixes work on `rotationX` and `rotationY`.
- Reach for `_short` on dials, carousels, and spinners where the nearest direction is the expected one; reach for `_cw`/`_ccw` when the spin direction is part of the design. The suffix goes on the value string — there is no `rotationShort` property.

**Defaults:**
- `gsap.defaults({ duration: 0.4, ease: "power2.out" })` sets the fallback for every tween in the runtime, so ad-hoc tweens that omit duration/ease stay consistent. Call it once at app entry — not inside a component body or a `useGSAP` callback, where it mutates global state the context will not revert.
- Precedence: a var on a single tween beats the timeline's `defaults`, which beats `gsap.defaults()`. Use per-timeline `defaults` for one sequence's shared timing; use `gsap.defaults()` only to avoid repeating the baseline everywhere.

**Origin — local vs global:**
- `transformOrigin` is local to the element's own box: `"50% 50%"`, `"center center"`, `"top left"`. It works for DOM and SVG elements and is what you want when each element pivots around its own geometry.
- `svgOrigin` is a point in the **SVG's user coordinate space** (the viewBox), shared by every element in that `<svg>`: `svgOrigin: "250 100"`. Use it when several SVG elements must rotate around one common pivot (spokes around a hub, a shared hinge) — `transformOrigin` would give each element its own pivot instead. It is SVG-only and overrides `transformOrigin` on that tween.

### Step 3: Build with refs, scope, and cleanup in the framework

**React — prefer `useGSAP` from `@gsap/react`:**
```javascript
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function Hero() {
  const container = useRef(null);
  useGSAP(() => {
    gsap.from(".headline", { y: 24, autoAlpha: 0, stagger: 0.08 });
  }, { scope: container });
  return <section ref={container}>...</section>;
}
```
- Pass `scope: containerRef` so selector strings match only descendants of the component; use refs directly for targets that must be exact.
- `useGSAP` reverts animations and ScrollTriggers automatically on unmount. Pass dependencies or `revertOnUpdate: true` if setup must re-run when values change.
- Wrap GSAP work created in later callbacks (click handlers, `onComplete`) with `contextSafe` from the hook so it is reverted with the context; also remove any listeners you add in the cleanup returned from the hook.

**React without `@gsap/react` (or plain `useEffect`):**
```javascript
useEffect(() => {
  const ctx = gsap.context(() => {
    gsap.to(".box", { x: 100 });
  }, containerRef);
  return () => ctx.revert();
}, []);
```
Always pass the scope as the second argument and always return `() => ctx.revert()`. Skipping it leaks tweens and ScrollTriggers that keep updating detached nodes.

**Vue/Svelte and other frameworks:** create animations after mount (`onMounted`/`onMount`) inside `gsap.context(callback, containerRef)`, and call `ctx.revert()` in `onUnmounted` or the cleanup function returned from `onMount`. Register plugins once at app level, not per component render.

### Step 4: Wire ScrollTrigger and keep positions fresh

- Register once: `gsap.registerPlugin(ScrollTrigger)`. Put `scrollTrigger` on the **timeline or top-level tween** — never on a child tween inside a timeline, and never nest a ScrollTriggered animation inside a parent timeline.
- Core config: `trigger`, `start`/`end` (e.g. `"top center"`, `"+=1000"`, `"clamp(top bottom)"`), and either `scrub` (number for smoothing) or `toggleActions` — not both (`scrub` wins). `pin: true` pins the trigger; animate children, not the pinned element itself. Keep `markers: true` out of production.
- For repeated reveal lists, use `ScrollTrigger.batch(targets, vars)` so elements entering together animate with one stagger instead of hundreds of independent tweens. Use `ScrollTrigger.create()` for standalone progress callbacks.
- For fake horizontal scroll, the horizontal tween must use `ease: "none"`; reference it via `containerAnimation` (no pin/snap on those triggers).
- **Refresh after layout changes**: resize is auto-handled (debounced 200ms), but dynamic content, images, and fonts are not — call `ScrollTrigger.refresh()` after they settle. Create triggers in page order (top to bottom) or set `refreshPriority` (lower = refreshed first) so pin spacing calculates correctly.
- **Resize-jump triage**: when triggers jump on resize, check (1) creation order/`refreshPriority`, (2) triggers measured before fonts/images/async content loaded, (3) pinned elements whose height changes, (4) `start`/`end` values using hard-coded pixels that assume one viewport — fix the trigger definition and refresh timing rather than adding magic offsets.
- **Cleanup**: inside `useGSAP` or `gsap.context`, reverting the context kills its ScrollTriggers and reverts inline styles. Outside a context (e.g. SPA route teardown), kill explicitly with `ScrollTrigger.getAll().forEach(t => t.kill())` or `ScrollTrigger.getById("my-id")?.kill()`.

### Step 5: Apply performance rules

- **Animate transforms and opacity only**: `x`, `y`, `scale`, `rotation`, `skew`, `opacity`/`autoAlpha`. Avoid `width`, `height`, `top`, `left`, `margin`, `padding` when a transform gives the same look; GSAP's `x`/`y` use transforms by default.
- **`will-change` discipline**: set `will-change: transform` in CSS only on elements that actually animate — never on every element "just in case", and do not force 3D everywhere.
- **Avoid layout thrashing**: do not interleave DOM reads and writes in a loop, and do not read layout (`offsetWidth`, `getBoundingClientRect`) inside `onUpdate` every frame. Batch reads first, then let GSAP perform the writes.
- **Many elements**: use `stagger` instead of separate delayed tweens, reuse timelines, virtualize or animate only visible items in long lists, and pause/kill off-screen or inactive animations.
- **High-frequency input** (mouse followers, drag): use `gsap.quickTo()` to reuse a single interpolating tween instead of creating a tween per event; `gsap.quickSetter()` for write-only hot paths.
- **Utilities**: `gsap.utils` helpers are pure (no registration) — `clamp`, `mapRange`, `normalize`, `interpolate`, `snap`, `toArray`, `selector(scope)`, `wrap`, `pipe`, `distribute`. Omit the trailing value to get a reusable function; `random` uses `true` as the last argument instead. Use `gsap.utils.selector(containerRef)` in components so selectors stay scoped.
- **Scroll workload**: pin only what is needed, prefer a small `scrub` value over heavy per-scroll work, call `ScrollTrigger.refresh()` only when layout actually changes, and test on low-end devices before shipping hundreds of triggers.

### Step 6: Verify in the browser, check reduced motion, confirm teardown

- Run the app and observe the animation in a real browser (use the `browser-testing-with-devtools` skill for runtime evidence): no console errors, expected end state, no layout shift or flash of unstyled content.
- Check rendering cost in DevTools (Performance panel / Layers): the animated properties should be transform/opacity on composited layers, with no recurring layout or paint work.
- Toggle `prefers-reduced-motion: reduce` in DevTools rendering emulation, reload, then toggle it **live**: the animation must reduce or skip, and the branch must switch without a reload (evidence that `gsap.matchMedia()` reverted and re-ran).
- Exercise layout changes: resize between breakpoints and load images/fonts/async content; confirm triggers recalculate and nothing jumps.
- Confirm teardown: unmount the component or navigate away, then verify no stale ScrollTrigger remains (`ScrollTrigger.getAll().length`), no tween updates run, listeners are removed, and inline styles were reverted. If no live runtime is available, record that limitation instead of claiming the teardown is verified.
- Remove animation-only debugging aids (`markers: true`, `GSDevTools`) before reporting done.

Detailed API tables distilled from the upstream GSAP skills live in [references/gsap-api-cheatsheet.md](references/gsap-api-cheatsheet.md).

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "We can clean up later — it's just one hero animation." | Tweens and ScrollTriggers left alive keep animating detached nodes after route changes or unmount, causing leaks and console errors. `useGSAP` or `ctx.revert()` belongs in the same change. |
| "Animating width/height is fine; it looks the same." | Layout properties trigger reflow and paint every frame and jank on low-end devices. GSAP's `x`/`y`/`scale` use transforms; use them unless layout change is the actual intent. |
| "Reduced motion is a nice-to-have." | Vestibular triggers are a real accessibility harm. Branch on `(prefers-reduced-motion: reduce)` with `duration: 0` or skip the motion, and use `gsap.matchMedia()` so the branch auto-reverts when the preference changes. |
| "ScrollTrigger auto-refreshes, so nothing to do." | Resize is auto-handled; content, images, and fonts loading after creation are not. Call `ScrollTrigger.refresh()` and create triggers top-to-bottom or set `refreshPriority`. |
| "Selector strings are fine in my component." | Unscoped selectors match elements outside the component and break with multiple instances. Pass a ref as `scope` to `useGSAP` or the second argument to `gsap.context()`. |
| "I'll chain `delay` values to sequence it." | Delays are brittle to timing changes and hard to reverse or seek. Use a timeline with `defaults` and the position parameter. |
| "The dial spins the long way — I'll just set the rotation to −350 instead" | A hand-tuned angle only works for one start position and breaks on the next value. Use the `_short` suffix so the path is decided from the live angle. |
| "I'll repeat the duration and ease on every tween — global defaults feel magical" | Repetition drifts. `gsap.defaults()` at app entry gives one baseline, and a timeline's `defaults` or a single var still overrides it. |

## Red Flags

- `useEffect` creating GSAP tweens or ScrollTriggers with no cleanup (no `ctx.revert()`, no `useGSAP`)
- Selector strings like `gsap.to(".box", ...)` in a component without a scope
- Animating `width`, `height`, `top`, `left`, or margins for movement
- `will-change` applied globally or to every element
- `scrollTrigger` on a child tween inside a timeline, or a ScrollTriggered animation nested in a parent timeline
- `scrub` and `toggleActions` on the same trigger; `markers: true` in production
- Reduced-motion handled once on load and never re-evaluated, or missing entirely
- Plugin used before `gsap.registerPlugin()`; no refresh after async content or web fonts load
- A new tween created on every pointer move; hundreds of overlapping tweens/triggers; `GSDevTools` shipped
- `gsap.*` called during SSR or module top level that runs on the server
- `rotation` / `rotationX` / `rotationY` crossing 0°/360° without a `_short` / `_cw` / `_ccw` suffix where the nearest path matters
- `gsap.defaults()` called inside a component or effect instead of once at app entry
- `svgOrigin` on a non-SVG element, or `transformOrigin` expected to share one pivot across an `<svg>`

## Verification

After implementing or fixing any GSAP animation, confirm with evidence:

- [ ] Motion intent and reduced-motion policy are written down (elements, timing/easing, reduced fallback, breakpoint differences)
- [ ] Sequences use a timeline with `defaults` and the position parameter; vars use camelCase, transform aliases, and `autoAlpha` where appropriate
- [ ] React/Vue/Svelte setup scopes selectors to a ref and reverts on unmount (`useGSAP` or `gsap.context(..., scope)` with `ctx.revert()`); later callbacks are wrapped in `contextSafe` and listeners are removed
- [ ] ScrollTrigger is registered once, attached to a top-level tween/timeline, uses `scrub` or `toggleActions` (not both), animates children when pinned, and leaves `markers` off in production
- [ ] `ScrollTrigger.refresh()` runs after layout/content/font changes, and triggers are created top-to-bottom or use `refreshPriority`
- [ ] Only transform/opacity are animated; `will-change` is limited to animating elements; high-frequency input uses `quickTo`; no per-frame layout reads
- [ ] Browser evidence: animation runs with no console errors or layout shift, and DevTools shows compositor-friendly work
- [ ] With `prefers-reduced-motion: reduce` the motion is reduced or skipped, and toggling the preference live takes effect without reload
- [ ] Teardown evidenced: after unmount/navigation no stale tween or ScrollTrigger remains and inline styles are reverted
- [ ] No GSAP call executes during SSR
- [ ] Direction-critical rotations use a `_short` / `_cw` / `_ccw` value suffix; global defaults (`gsap.defaults()`) are set once at app entry if used; `svgOrigin` is reserved for shared SVG-coordinate pivots, `transformOrigin` for element-local ones

If any checklist item cannot be evidenced: fix the gap and re-verify. If it still cannot be evidenced or is outside this task's scope, stop and escalate with the failing evidence — do not mark the skill complete.

## See Also

- `frontend-ui-engineering` — motion tiers, visual design decisions, and the broader UI polish checklist
- `browser-testing-with-devtools` — capturing runtime evidence in a real browser (console, DOM, rendering performance)
- `performance-optimization` — measuring and fixing load, interaction, and rendering performance beyond one animation
- `accessibility-engineering` — auditing and remediating motion, focus, and WCAG conformance issues in existing interfaces
- [references/gsap-api-cheatsheet.md](references/gsap-api-cheatsheet.md) — compact API tables for plugins, matchMedia, ScrollTrigger options, and gsap.utils
