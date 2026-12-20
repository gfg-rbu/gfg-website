"use client";

import { useEffect, useRef } from "react";

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const pulseRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) return;

    const cursor = cursorRef.current;
    const ring = ringRef.current;
    const pulse = pulseRef.current;
    if (!cursor || !ring || !pulse) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let x = -100;
    let y = -100;
    let ringX = x;
    let ringY = y;
    let frame = 0;
    let visible = false;
    let pulseTimer = 0;

    const paint = () => {
      if (reducedMotion.matches) {
        ringX = x;
        ringY = y;
      } else {
        ringX += (x - ringX) * 0.14;
        ringY += (y - ringY) * 0.14;
      }
      ring.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0)`;
      frame = requestAnimationFrame(paint);
    };

    const updateTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        cursor.dataset.mode = "default";
        return;
      }
      const textEntry = target.closest("input, textarea, select, [contenteditable='true'], [role='textbox']");
      const element = target.closest("a, button, [role='button'], [data-cursor='hover'], summary");
      cursor.dataset.mode = textEntry ? "text" : element ? "hover" : "default";
    };

    const onPointerMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      updateTarget(event.target);
      if (!visible) {
        visible = true;
        cursor.dataset.visible = "true";
        ringX = x;
        ringY = y;
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      cursor.dataset.pressed = "true";
      if (reducedMotion.matches) return;
      pulse.style.transform = `translate3d(${event.clientX - 18}px, ${event.clientY - 18}px, 0)`;
      pulse.dataset.active = "false";
      void pulse.offsetWidth;
      pulse.dataset.active = "true";
      window.clearTimeout(pulseTimer);
      pulseTimer = window.setTimeout(() => {
        pulse.dataset.active = "false";
      }, 380);
    };

    const onPointerUp = () => {
      cursor.dataset.pressed = "false";
    };

    const onPointerLeave = () => {
      visible = false;
      cursor.dataset.visible = "false";
    };

    const onPointerEnter = () => {
      visible = true;
      cursor.dataset.visible = "true";
    };

    frame = requestAnimationFrame(paint);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("pointerenter", onPointerEnter);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(pulseTimer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerenter", onPointerEnter);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="custom-cursor"
      aria-hidden="true"
      data-visible="false"
      data-mode="default"
      data-pressed="false"
    >
      <span ref={ringRef} className="custom-cursor__ring-position">
        <span className="custom-cursor__ring" />
      </span>
      <span ref={pulseRef} className="custom-cursor__pulse" data-active="false" />
    </div>
  );
}
