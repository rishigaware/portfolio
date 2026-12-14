import { useEffect, useRef } from "react";

// The hero's 3D globe (scene in globe-scene.js). Three.js and the scene load only once the page
// has loaded and the browser is idle, so they never compete with the headline. Phones and modest
// hardware get a lighter scene. With Data Saver on it never loads, and without WebGL the hero just
// shows its text. Reduced motion gets one still frame, and the animation pauses whenever the hero
// is off screen or the tab is hidden. A mouse or pen held down on the globe turns it in any
// direction; it coasts on a little after letting go. The custom cursor reads "Drag" over it.

// The tech stack that orbits the globe as tags.
const TAGS = ["React.js", "Node.js", "Python", "MongoDB", "FastAPI", "Express.js", "Gemini AI", "Tailwind"];

// Pressing on these keeps its usual meaning (following a link, selecting text) even over the globe.
const OWN_POINTER = "a, button, input, select, textarea, label, h1, p, li, [contenteditable]";

function pickQuality() {
  const modest =
    window.matchMedia("(max-width: 767px), (pointer: coarse)").matches ||
    (navigator.hardwareConcurrency || 8) <= 4 ||
    (navigator.deviceMemory || 8) <= 4;
  return modest ? "low" : "high";
}

const pageLoaded = () =>
  new Promise((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });

const browserIdle = () =>
  new Promise((resolve) => {
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => resolve(), { timeout: 2500 });
    else window.setTimeout(resolve, 200); // Safari has no requestIdleCallback.
  });

// Cursor.jsx listens for this to show a label that no element's data-cursor gives.
const cursorLabel = (label) => window.dispatchEvent(new CustomEvent("cursor-label", { detail: label }));

export default function HeroScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || navigator.connection?.saveData) return;

    let cancelled = false;
    const cleanups = [];

    const mount = async () => {
      await pageLoaded();
      await browserIdle();
      if (cancelled) return;
      const { createGlobeScene } = await import("./globe-scene");
      // Running Three.js's code and building the scene get separate idle slots, to keep tasks short.
      await browserIdle();
      if (cancelled) return;

      // Nothing in the frame loop reads layout (scrollY, getBoundingClientRect, innerWidth): that
      // would force a layout every frame. Observers and events keep these values current instead.
      let scrollProgress = 0;
      let viewportWidth = window.innerWidth;
      let viewportHeight = window.innerHeight;

      const canvas = document.createElement("canvas");
      // Throws without WebGL, before the canvas is added.
      const scene = createGlobeScene({
        canvas,
        quality: pickQuality(),
        getScroll: () => scrollProgress,
        tags: TAGS,
      });
      host.appendChild(canvas);
      cleanups.push(() => scene.dispose());

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      let ready = false;
      let inView = false;
      const update = () => {
        if (ready && inView && !document.hidden && !reducedMotion.matches) scene.start();
        else scene.stop();
      };

      const resizeObserver = new ResizeObserver(([entry]) => {
        scene.resize(entry.contentRect.width, entry.contentRect.height);
      });
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        update();
      });
      // How far the hero has scrolled up out of view, in 2.5% steps; the scene eases between them.
      const hero = host.parentElement ?? host;
      const scrollObserver = new IntersectionObserver(
        ([entry]) => {
          const { top, height } = entry.boundingClientRect;
          scrollProgress = Math.min(1, Math.max(0, -top / Math.max(1, height)));
        },
        { threshold: Array.from({ length: 41 }, (_, i) => i / 40) },
      );
      resizeObserver.observe(host);
      visibilityObserver.observe(host);
      scrollObserver.observe(hero);

      // Dragging the globe. The canvas sits behind the hero's text, so the hero itself listens, and a
      // press counts only inside the globe's circle and away from text, links and buttons. Touch is
      // left to scroll the page.
      let grip = null;
      let overGlobe = false;
      const setOverGlobe = (next) => {
        if (next === overGlobe) return;
        overGlobe = next;
        hero.classList.toggle("globe-grab", next);
        cursorLabel(next ? "Drag" : "");
      };
      const globeRadiusAt = (event) => {
        if (event.pointerType === "touch" || !(event.target instanceof Element) || event.target.closest(OWN_POINTER)) {
          return 0;
        }
        const rect = canvas.getBoundingClientRect();
        if (!rect.width) return 0;
        const circle = scene.globeCircle();
        const radius = circle.r * rect.height * 1.05;
        const dx = event.clientX - (rect.left + circle.x * rect.width);
        const dy = event.clientY - (rect.top + circle.y * rect.height);
        return dx * dx + dy * dy <= radius * radius ? radius : 0;
      };
      const onPointerDown = (event) => {
        if (!ready || grip || event.button !== 0) return;
        const radius = globeRadiusAt(event);
        if (!radius) return;
        event.preventDefault(); // no text selection or native drag while turning
        hero.setPointerCapture(event.pointerId);
        grip = { id: event.pointerId, x: event.clientX, y: event.clientY, radius };
        hero.classList.add("globe-grabbing");
        scene.setDragging(true);
      };
      const onHeroPointerMove = (event) => {
        if (grip && event.pointerId === grip.id) {
          // Moving the pointer by one globe radius turns the globe by one radian, so the surface
          // under the pointer stays roughly under it.
          scene.rotateBy((event.clientX - grip.x) / grip.radius, (event.clientY - grip.y) / grip.radius);
          grip.x = event.clientX;
          grip.y = event.clientY;
        } else if (ready && !grip) {
          setOverGlobe(globeRadiusAt(event) > 0);
        }
      };
      const onPointerEnd = (event) => {
        if (!grip || event.pointerId !== grip.id) return;
        grip = null;
        hero.classList.remove("globe-grabbing");
        scene.setDragging(false);
      };
      const onHeroPointerLeave = () => {
        if (!grip) setOverGlobe(false);
      };
      hero.addEventListener("pointerdown", onPointerDown);
      hero.addEventListener("pointermove", onHeroPointerMove);
      hero.addEventListener("pointerup", onPointerEnd);
      hero.addEventListener("pointercancel", onPointerEnd);
      hero.addEventListener("lostpointercapture", onPointerEnd);
      hero.addEventListener("pointerleave", onHeroPointerLeave);

      // The globe leans toward a mouse or pen, except while it is being dragged; touch leaves it alone.
      const onPointerMove = (event) => {
        if (event.pointerType === "touch" || grip) return;
        scene.setPointer((event.clientX / viewportWidth) * 2 - 1, (event.clientY / viewportHeight) * 2 - 1);
      };
      const onPointerLeave = () => scene.setPointer(0, 0);
      const onResize = () => {
        viewportWidth = window.innerWidth;
        viewportHeight = window.innerHeight;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("resize", onResize);
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
      document.addEventListener("visibilitychange", update);
      reducedMotion.addEventListener("change", update);

      cleanups.push(() => {
        hero.removeEventListener("pointerdown", onPointerDown);
        hero.removeEventListener("pointermove", onHeroPointerMove);
        hero.removeEventListener("pointerup", onPointerEnd);
        hero.removeEventListener("pointercancel", onPointerEnd);
        hero.removeEventListener("lostpointercapture", onPointerEnd);
        hero.removeEventListener("pointerleave", onHeroPointerLeave);
        hero.classList.remove("globe-grab", "globe-grabbing");
        if (overGlobe) cursorLabel("");
        resizeObserver.disconnect();
        visibilityObserver.disconnect();
        scrollObserver.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("resize", onResize);
        document.documentElement.removeEventListener("pointerleave", onPointerLeave);
        document.removeEventListener("visibilitychange", update);
        reducedMotion.removeEventListener("change", update);
      });

      await scene.ready;
      if (cancelled) return;
      ready = true;
      update();
      // Fade the canvas in once its first frame is drawn.
      requestAnimationFrame(() => {
        if (!cancelled) host.classList.add("is-ready");
      });
    };

    mount().catch((error) => {
      if (process.env.NODE_ENV !== "production") console.warn("Hero scene skipped:", error);
    });

    return () => {
      cancelled = true;
      for (const cleanup of cleanups.splice(0).reverse()) cleanup();
      host.classList.remove("is-ready");
      host.replaceChildren();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className="hero-globe" />;
}
