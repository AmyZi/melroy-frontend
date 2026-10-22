"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/** Mobile-only booking shortcut that appears once the hero scrolls out of view. */
export default function StickyBook() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.querySelector(".mb-hero");
    if (!hero) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <Link
      href="/booking"
      className={`mb-sticky${visible ? " is-visible" : ""}`}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      Book appointment
    </Link>
  );
}
