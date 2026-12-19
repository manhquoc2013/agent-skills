# GSAP API Cheatsheet

Distilled from the upstream GSAP skills (gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-plugins, gsap-react, gsap-performance, gsap-utils, gsap-frameworks). Load this when you need an exact option name; the workflow lives in `../SKILL.md`.

## Tween vars

| Var | Notes |
|---|---|
| `duration` | Seconds (default 0.5) |
| `delay` | Seconds before start; prefer timeline positioning for sequences |
| `ease` | Built-ins: `"power1.out"` (default), `"power3.inOut"`, `"back.out(1.7)"`, `"elastic.out(1, 0.3)"`, `"none"` |
| `stagger` | Number or `{ amount, each, from }` (`from`: `"start"`, `"center"`, `"end"`, `"edges"`, `"random"`) |
| `overwrite` | `false` (default), `true`, or `"auto"` |
| `repeat` / `yoyo` | Repeat count (`-1` infinite); `yoyo` alternates direction |
| `immediateRender` | `true` default for `from()`/`fromTo()`; set `false` on later tweens targeting the same property |
| `clearProps` | Remove inline styles on complete (any transform prop clears the whole transform) |

Transform aliases: `x`, `y`, `z`, `xPercent`, `yPercent`, `scale`, `scaleX/Y`, `rotation`, `rotationX/Y`, `skewX/Y`, `transformOrigin`; SVG-only `svgOrigin` (never with `transformOrigin`). `autoAlpha` maps 0 → `visibility: hidden` and non-zero → `visibility: inherit`. Relative values: `"+=20"`, `"-=30"`. Function-based values: `x: (i, target, targets) => i * 50`.

## Timelines

- `gsap.timeline({ defaults: { duration, ease }, paused, repeat, yoyo, onComplete })`.
- Position parameter (third arg or `position` in vars): absolute seconds, `"+=0.5"`, `"-=0.2"`, label `"intro"`, `"intro+=0.3"`, `"<"` (same start as previous), `">"`, `"<0.2"`.
- Labels: `tl.addLabel("outro", "+=0.5")`; `tl.play("outro")`; nesting: `master.add(child, 0)`.
- Playback: `play`, `pause`, `reverse`, `restart`, `time(2)`, `progress(0.5)`, `kill()`.
- Put ScrollTrigger on the timeline or top-level tween, never on a child tween or a nested timeline.

## gsap.matchMedia()

```javascript
const mm = gsap.matchMedia();
mm.add(
  { isDesktop: "(min-width: 800px)", reduceMotion: "(prefers-reduced-motion: reduce)" },
  (context) => {
    const { isDesktop, reduceMotion } = context.conditions;
    gsap.to(".box", { rotation: isDesktop ? 360 : 180, duration: reduceMotion ? 0 : 2 });
  },
  containerRef // optional scope
);
// unmount: mm.revert();  refresh all handlers: gsap.matchMediaRefresh()
```
Animations and ScrollTriggers created in a handler are reverted automatically when the query stops matching. Do not nest `gsap.context()` inside a matchMedia handler — it already creates a context.

## ScrollTrigger

```javascript
gsap.registerPlugin(ScrollTrigger);
gsap.timeline({
  scrollTrigger: {
    trigger: ".section",
    start: "top center",          // "clamp(top bottom)", "+=1000", function, number
    end: "bottom center",
    scrub: 1,                     // OR toggleActions, not both
    pin: true,                    // animate children, not the pinned element
    markers: false                // dev only
  }
}).to(".child", { y: 0 });
```

| Option | Purpose |
|---|---|
| `trigger`, `endTrigger` | Element whose position defines `start`/`end` |
| `start` / `end` | `"triggerPosition viewportPosition"`, pixels, `"+=300"`, `"max"`, or function |
| `scrub` | `true` or seconds to "catch up"; conflicts with `toggleActions` |
| `toggleActions` | `onEnter onLeave onEnterBack onLeaveBack` from `play`, `pause`, `resume`, `reset`, `restart`, `complete`, `reverse`, `none` |
| `pin`, `pinSpacing` | Pin and keep layout spacing (default `true`) |
| `horizontal`, `scroller` | Horizontal scrolling or custom scroll container |
| `once` | Kill trigger after first full pass |
| `id`, `refreshPriority` | Lookup via `getById()`; lower priority refreshes first |
| `snap`, `containerAnimation` | Progress snapping; fake horizontal scroll (horizontal tween must use `ease: "none"`) |
| `onEnter`/`onLeave`/`onEnterBack`/`onLeaveBack`, `onUpdate`, `onToggle`, `onRefresh` | Lifecycle callbacks |

- `ScrollTrigger.batch(targets, vars)` — one trigger per element, callbacks batched: `onEnter(elements, triggers)`. Do not pass `trigger`, `animation`, `scrub`, `snap`, or `toggleActions`.
- `ScrollTrigger.create(config)` — standalone trigger with callbacks.
- `ScrollTrigger.refresh()` — after DOM/layout/content/font changes; resize is auto-handled (debounced 200ms).
- `ScrollTrigger.getAll().forEach(t => t.kill())` or `ScrollTrigger.getById("id")?.kill()` — explicit cleanup outside a context.
- `ScrollTrigger.scrollerProxy(scroller, vars)` — third-party smooth scrollers (provide `scrollTop`/`scrollLeft` getter+setter and notify via `ScrollTrigger.update`).

## React / framework integration

- `npm install gsap @gsap/react`; `gsap.registerPlugin(useGSAP)` before use.
- `useGSAP(() => { ... }, { scope: containerRef, dependencies: [...], revertOnUpdate: true })` — automatic revert on unmount.
- `const { contextSafe } = useGSAP(...)` or `useGSAP((context, contextSafe) => { ... })` — wrap animations created in event handlers/callbacks.
- Without the hook: `const ctx = gsap.context(() => { ... }, containerRef); return () => ctx.revert();`.
- Vue: `onMounted` + `gsap.context(fn, container.value)`; `onUnmounted(() => ctx?.revert())`. Svelte: `onMount` returns `() => ctx.revert()`.
- Keep all GSAP code in client/mount lifecycle; never during SSR.

## Plugins (all free, in the public `gsap` package)

Register once with `gsap.registerPlugin(...)` before use.

| Plugin | Key API |
|---|---|
| `ScrollToPlugin` | `scrollTo: { y: 500 }`, `{ y: "#section", offsetY: 50 }`, `"max"` |
| `ScrollSmoother` | Requires ScrollTrigger and `#smooth-wrapper` > `#smooth-content` DOM |
| `Flip` | `const state = Flip.getState(".item")` → change DOM → `Flip.from(state, { duration, ease })` |
| `Draggable` + `InertiaPlugin` | `Draggable.create(".box", { type: "x,y", bounds: "#container", inertia: true })` |
| `Observer` | `Observer.create({ target, onUp/onDown/onLeft/onRight, tolerance, type })` |
| `SplitText` | `SplitText.create(target, { type: "words, chars", autoSplit, onSplit, aria })`; call `revert()` or let the context revert |
| `ScrambleTextPlugin` | `scrambleText: { text, chars, revealDelay }` |
| `DrawSVGPlugin` | `drawSVG: "0% 100%"` (visible stroke segment); needs a visible stroke |
| `MorphSVGPlugin` | `morphSVG: "#target"` or `{ shape, type: "rotational", shapeIndex }` |
| `MotionPathPlugin` | `motionPath: { path: "#path", align: "#path", alignOrigin: [0.5, 0.5], autoRotate }` |
| `CustomEase` | `CustomEase.create("name", ".17,.67,.83,.67")` or SVG path data |
| `Physics2DPlugin` / `PhysicsPropsPlugin` | `physics2D: { velocity, angle, gravity }`; `physicsProps: { x: { velocity, end } }` |
| `GSDevTools` | `GSDevTools.create({ animation: tl })` — development only, never ship |

## gsap.utils

Pure helpers on `gsap.utils`; no registration. Most accept the value as the last argument — omit it to get a reusable function (`random` uses `true` instead).

| Helper | Example |
|---|---|
| `clamp(min, max, value?)` | `gsap.utils.clamp(0, 100, 150) // 100` |
| `mapRange(inMin, inMax, outMin, outMax, value?)` | `gsap.utils.mapRange(0, 1, 0, 360, 0.5) // 180` |
| `normalize(min, max, value?)` | `gsap.utils.normalize(0, 100, 50) // 0.5` |
| `interpolate(start, end, progress?)` | Numbers, colors, or matching-key objects |
| `random(min, max, snap?, true?)` | `gsap.utils.random(-200, 500, 10, true)`; tween string `"random(-100, 100, 5)"` |
| `snap(snapTo, value?)` | `gsap.utils.snap(10, 23) // 20`; tween `snap: { x: 20 }` |
| `distribute(config)` | `base`, `amount`, `each`, `from`, `grid`, `axis`, `ease` |
| `toArray(value, scope?)`, `selector(scope)` | Scoped element collections in components |
| `pipe(...fns)` | Compose transforms: normalize → snap |
| `wrap` / `wrapYoyo(min, max, value?)` | Cyclic or bouncing ranges |
| `getUnit`, `unitize`, `splitColor`, `shuffle` | Unit parsing, color arrays, shuffling |

## Performance rules

- Animate `x`, `y`, `scale`, `rotation`, `opacity`/`autoAlpha`; avoid `width`, `height`, `top`, `left`, `margin`, `padding`.
- `will-change: transform` only on elements that animate.
- Batch DOM reads before writes; no per-frame layout reads in callbacks.
- `stagger` over many delayed tweens; `quickTo()` for high-frequency updates.
- Pause/kill off-screen or inactive animations; call `ScrollTrigger.refresh()` only when layout changes.
