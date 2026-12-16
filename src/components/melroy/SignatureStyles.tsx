"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { signatureFallback, type StyleCard } from "@/config/melroy";

const AUTOPLAY_MS = 4000;
const IDLE_BEFORE_AUTOPLAY_MS = 8000;
const DESKTOP_QUERY = "(min-width: 768px)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const items: StyleCard[] = signatureFallback;

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1.1em"
      height="1.1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={dir === "left" ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
    </svg>
  );
}

export default function SignatureStyles() {
  const [active, setActive] = useState(0);
  const [perView, setPerView] = useState(1); // cards visible at once: 1 on phones, 3 on desktop

  const scrollerRef = useRef<HTMLUListElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const hoveringRef = useRef(false);
  const lastInteractionRef = useRef(0);

  // Positions the row can actually rest on (desktop can't scroll past the last full view).
  const pages = Math.max(1, items.length - perView + 1);

  /* Follow the breakpoint so the nav matches what is on screen. */
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY);
    const update = () => setPerView(query.matches ? 3 : 1);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  /* Keep the dots in step with swiping: phones centre a card, desktop aligns to the left edge. */
  const updateActive = useCallback(() => {
    const root = scrollerRef.current;
    if (!root) return;
    const rootRect = root.getBoundingClientRect();
    const anchor = perView === 1 ? rootRect.left + root.clientWidth / 2 : rootRect.left;
    let best = 0;
    let bestDistance = Infinity;
    cardRefs.current.slice(0, items.length).forEach((card, index) => {
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const point = perView === 1 ? rect.left + rect.width / 2 : rect.left;
      const distance = Math.abs(point - anchor);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    setActive(Math.min(best, pages - 1));
  }, [pages, perView]);

  useEffect(() => {
    const root = scrollerRef.current;
    if (!root) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActive);
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    updateActive();
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("scroll", onScroll);
    };
  }, [updateActive]);

  /* Scroll the row itself (never the page) so autoplay can't pull the viewport. */
  const goTo = useCallback(
    (index: number) => {
      const root = scrollerRef.current;
      const card = cardRefs.current[Math.min(Math.max(index, 0), pages - 1)];
      if (!root || !card) return;
      const rootRect = root.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const centreOffset = perView === 1 ? (root.clientWidth - card.offsetWidth) / 2 : 0;
      root.scrollTo({
        left: root.scrollLeft + (cardRect.left - rootRect.left) - centreOffset,
        behavior: window.matchMedia(REDUCED_MOTION_QUERY).matches ? "auto" : "smooth",
      });
    },
    [pages, perView]
  );

  const next = useCallback(() => goTo(active + 1 >= pages ? 0 : active + 1), [active, goTo, pages]);
  const prev = useCallback(() => goTo(active - 1 < 0 ? pages - 1 : active - 1), [active, goTo, pages]);

  /* Gentle autoplay: paused while hovering or after any interaction,
     and switched off for people who prefer reduced motion. */
  useEffect(() => {
    if (pages <= 1) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const id = setInterval(() => {
      const idle = Date.now() - lastInteractionRef.current > IDLE_BEFORE_AUTOPLAY_MS;
      if (!hoveringRef.current && idle) next();
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [next, pages]);

  const markInteraction = () => {
    lastInteractionRef.current = Date.now();
  };

  return (
    <section className="mb-section mb-section--ivory" id="styles" aria-labelledby="mb-styles-title">
      <div className="mb-container">
        <p className="mb-eyebrow mb-eyebrow--center">Our work</p>
        <h2 id="mb-styles-title" className="mb-section__title">Signature styles</h2>
        <p className="mb-section__lead">Swipe through our most-loved looks.</p>
      </div>

      <div
        className="mb-carousel"
        onMouseEnter={() => { hoveringRef.current = true; }}
        onMouseLeave={() => { hoveringRef.current = false; }}
        onPointerDown={markInteraction}
        onKeyDown={markInteraction}
        onFocus={markInteraction}
      >
        <ul className="mb-scroller" ref={scrollerRef} aria-label="Signature braid styles">
          {items.map((item, i) => (
            <li
              className="mb-card"
              key={`${item.title}-${i}`}
              ref={(el) => { cardRefs.current[i] = el; }}
            >
              <div className="mb-card__media">
                <Image
                  src={item.image}
                  alt={item.alt ?? `${item.title} at Melroy Beauty Salon in Göteborg`}
                  fill
                  sizes="(min-width: 768px) 30vw, 70vw"
                  className="mb-card__img"
                />
              </div>
              <h3 className="mb-card__title">{item.title}</h3>
              <p className="mb-card__text">{item.caption}</p>
              <Link href="/booking" className="mb-link">
                Book this style
                <Arrow dir="right" />
              </Link>
            </li>
          ))}
        </ul>

        {pages > 1 && (
          <div className="gallery-controls">
            <button className="gallery-arrow" onClick={prev} aria-label="Previous style">
              <Arrow dir="left" />
            </button>
            <div className="gallery-dots">
              {items.slice(0, pages).map((item, i) => (
                <button
                  type="button"
                  key={`${item.title}-pager-${i}`}
                  className="gallery-dot"
                  onClick={() => goTo(i)}
                  aria-label={`Go to ${item.title}`}
                  aria-current={i === active}
                />
              ))}
            </div>
            <button className="gallery-arrow" onClick={next} aria-label="Next style">
              <Arrow dir="right" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}