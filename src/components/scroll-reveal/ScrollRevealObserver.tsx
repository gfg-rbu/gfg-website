"use client";

import { useEffect } from "react";

export default function ScrollRevealObserver() {
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const revealed = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-revealed", "true");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -7% 0px" }
    );

    const observeTree = (root: Element) => {
      const targets = [
        ...(root.matches("[data-reveal]") ? [root] : []),
        ...root.querySelectorAll("[data-reveal]"),
      ];

      targets.forEach((target) => {
        if (revealed.has(target)) return;
        revealed.add(target);

        const delay = Number.parseInt(target.getAttribute("data-reveal-delay") ?? "0", 10);
        if (Number.isFinite(delay) && delay > 0) {
          target.style.setProperty("--scroll-reveal-delay", `${Math.min(delay, 420)}ms`);
        }

        observer.observe(target);
      });
    };

    document.documentElement.classList.add("has-scroll-reveal");
    observeTree(document.body);

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (node instanceof Element) observeTree(node);
        });
      });
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
      document.documentElement.classList.remove("has-scroll-reveal");
    };
  }, []);

  return null;
}
