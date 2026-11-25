import { useEffect, useRef } from "react";

/**
 * Site-wide motion layer: scroll progress bar, staggered scroll reveals for
 * every section below the hero, hero parallax, and a pointer-follow tilt
 * on cards. Respects prefers-reduced-motion.
 */
export function MotionFx() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.querySelector("main");
    if (!main) return;
    const sections = Array.from(main.querySelectorAll<HTMLElement>(":scope > section")).slice(1);
    const footer = document.querySelector<HTMLElement>("footer");
    if (footer) sections.push(footer);

    const targets: HTMLElement[] = [];
    sections.forEach((sec) => {
      const items = sec.querySelectorAll<HTMLElement>("h2, h3, p, article, li, .grid > *, form, img:not(.absolute)");
      let i = 0;
      items.forEach((el) => {
        if (el.closest("[data-fx], [data-no-fx]")) return;
        el.dataset["fx"] = "";
        el.style.setProperty("--fx-delay", `${Math.min(i++ % 8, 7) * 70}ms`);
        targets.push(el);
      });
    });

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("fx-in"); io.unobserve(e.target); }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    targets.forEach((t) => io.observe(t));

    const heroImg = main.querySelector<HTMLElement>(":scope > section:first-child > img");
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        if (heroImg && y < window.innerHeight * 1.2) heroImg.style.transform = `translate3d(0, ${y * 0.35}px, 0) scale(${1.08 + y * 0.0002})`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const cards = Array.from(main.querySelectorAll<HTMLElement>("article"));
    const onMove = (ev: PointerEvent) => {
      const el = ev.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width - 0.5;
      const yy = (ev.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${-yy * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
    };
    const onLeave = (ev: PointerEvent) => { (ev.currentTarget as HTMLElement).style.transform = ""; };
    cards.forEach((c) => {
      c.classList.add("fx-tilt");
      c.addEventListener("pointermove", onMove);
      c.addEventListener("pointerleave", onLeave);
    });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      cards.forEach((c) => { c.removeEventListener("pointermove", onMove); c.removeEventListener("pointerleave", onLeave); });
    };
  }, []);

  return <div ref={barRef} aria-hidden className="fixed inset-x-0 top-0 z-[60] h-1 origin-left scale-x-0 bg-gradient-to-r from-leaf via-primary to-ember" />;
}
