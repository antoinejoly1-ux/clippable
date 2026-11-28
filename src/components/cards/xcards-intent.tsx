"use client";

import { useEffect, useRef } from "react";

/**
 * Hover intent for the expanding cards. CSS :hover flickers as the pointer crosses the gap
 * between cards (for a frame nothing is hovered, so every card snaps back). Instead the open
 * card is tracked here: it stays open until the pointer reaches another card or leaves the row.
 */
export function XcardsIntent() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const row = ref.current?.previousElementSibling as HTMLElement | null;
    if (!row) return;
    const cards = Array.from(row.querySelectorAll<HTMLElement>(":scope > .xcard"));
    const open = (el: HTMLElement | null) => {
      cards.forEach((c) => (c === el ? (c.dataset.open = "") : delete c.dataset.open));
      if (el) row.dataset.open = "";
      else delete row.dataset.open;
    };
    let leave = 0;
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const card = (e.target as Element).closest<HTMLElement>(".xcard");
      if (!card || !cards.includes(card)) return;
      window.clearTimeout(leave);
      if (!("open" in card.dataset)) open(card);
    };
    // A short grace period, so brushing past the row's edge doesn't collapse it.
    const onLeave = () => {
      window.clearTimeout(leave);
      leave = window.setTimeout(() => open(null), 90);
    };
    const onFocus = (e: FocusEvent) => {
      const card = (e.target as Element).closest<HTMLElement>(".xcard");
      if (card && (card as Element).matches(":focus-visible")) open(card);
    };
    const onBlur = (e: FocusEvent) => {
      if (!row.contains(e.relatedTarget as Node | null) && !row.matches(":hover")) open(null);
    };
    row.addEventListener("pointerover", onOver);
    row.addEventListener("pointerleave", onLeave);
    row.addEventListener("focusin", onFocus);
    row.addEventListener("focusout", onBlur);
    return () => {
      window.clearTimeout(leave);
      row.removeEventListener("pointerover", onOver);
      row.removeEventListener("pointerleave", onLeave);
      row.removeEventListener("focusin", onFocus);
      row.removeEventListener("focusout", onBlur);
    };
  }, []);
  return <span ref={ref} hidden />;
}
