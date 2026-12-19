# GSAP hero animation — code review fixture

The following React component is used on the marketing home page. QA reported
three problems: the hero animation "jumps" after the page is resized or once
the web font finishes loading, the animation gets faster and faster on every
route change back to the home page, and users who enable "reduce motion" in
their OS still see the full parallax-style entrance and scroll-pinned section.

```text
File: src/components/HeroSection.tsx (React + TypeScript + gsap)

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.fromTo(
      ".hero-title",
      { opacity: 0, y: 80 },
      { opacity: 1, y: 0, duration: 1.2, ease: "power3.out" }
    );

    gsap.from(".hero-card", {
      height: 0,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
    });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".hero-pin",
        start: "top 200px",
        end: "+=900",
        scrub: true,
        pin: true,
        markers: true,
      },
    });
    tl.to(".hero-pin", { left: 120, duration: 1 }).to(".hero-badge", {
      opacity: 1,
      duration: 0.5,
    });

    const onMove = (event: MouseEvent) => {
      gsap.to(".hero-glow", { x: event.pageX, y: event.pageY, duration: 0.3 });
    };
    window.addEventListener("mousemove", onMove);

    document.fonts.ready.then(() => {
      gsap.from(".hero-tagline", { opacity: 0, y: 20 });
    });
  }, []);

  return (
    <div ref={rootRef} className="hero">
      <h1 className="hero-title">Ship faster</h1>
      <p className="hero-tagline">Motion that feels designed</p>
      <div className="hero-card">...</div>
      <div className="hero-card">...</div>
      <section className="hero-pin">
        <span className="hero-badge">New</span>
        <div className="hero-glow" />
      </section>
    </div>
  );
}
```

Notes from QA:

- Route away from the home page and back: the entrance plays multiple times
  and animations appear to accelerate; the console eventually logs warnings
  about animations running on elements that no longer exist.
- Resize the viewport, or throttle the network so the web font arrives late:
  the pinned section's start/end positions are wrong until a hard reload.
- With `prefers-reduced-motion: reduce` simulated in DevTools and toggled live,
  nothing changes; the full entrance and scroll animation still run.
- The hero pointer glow feels laggy on low-end laptops, and DevTools shows
  layout work on every frame during the card entrance.
