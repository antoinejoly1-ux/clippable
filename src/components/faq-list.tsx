"use client";

import { useId, useState } from "react";

/**
 * FAQ accordion. Rows highlight on hover; opening one animates its height (grid 0fr → 1fr)
 * and closes the others. Answers stay in the DOM, so crawlers and in-page search see them.
 * With allOpen (the /faq page), every answer starts open and each opens and closes on its own.
 */
export function FaqList({
  items,
  allOpen = false,
}: {
  items: { q: string; a: string }[];
  allOpen?: boolean;
}) {
  const [open, setOpen] = useState<Set<number>>(
    () => new Set(allOpen ? items.map((_, i) => i) : []),
  );
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(allOpen ? prev : []);
      if (prev.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  const id = useId();

  // Two columns on wide screens, each its own stack, so opening one never stretches its neighbour.
  const half = Math.ceil(items.length / 2);
  const columns = [items.slice(0, half), items.slice(half)];

  return (
    <div className="grid items-start gap-2 lg:grid-cols-2 lg:gap-4">
      {columns.map((col, c) => (
        <ul key={c} className="flex flex-col gap-2">
          {col.map((item, j) => {
            const i = c * half + j;
            const on = open.has(i);
            return (
              <li
                key={item.q}
                className={`rounded-[var(--radius-card)] border transition-[background-color,border-color,box-shadow] duration-300 ${
                  on
                    ? "border-border bg-bg-subtle shadow-[0_18px_40px_-30px_rgb(1_8_43/0.45)]"
                    : "border-transparent hover:border-border hover:bg-bg-subtle/70"
                }`}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={on}
                    id={`${id}-q${i}`}
                    aria-controls={`${id}-${i}`}
                    onClick={() => toggle(i)}
                    className="group/q flex w-full cursor-pointer items-center justify-between gap-6 rounded-[var(--radius-card)] px-5 py-5 text-left text-[17px] font-medium tracking-[-0.01em] text-fg select-none [-webkit-tap-highlight-color:transparent]"
                  >
                    {item.q}
                    <span
                      aria-hidden="true"
                      className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-[background-color,color,rotate,scale] duration-500 ease-out-expo group-active/q:scale-90 ${
                        on ? "rotate-45 bg-royal text-white" : "bg-bg-subtle text-fg"
                      }`}
                    >
                      <svg viewBox="0 0 16 16" className="size-3.5">
                        <path
                          d="M8 3v10M3 8h10"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </button>
                </h3>
                <div
                  id={`${id}-${i}`}
                  role="region"
                  aria-labelledby={`${id}-q${i}`}
                  inert={!on}
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo ${
                    on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p
                      className={`max-w-[62ch] px-5 pb-6 text-base leading-relaxed text-pretty text-fg-muted transition-transform duration-500 ease-out-expo ${
                        on ? "translate-y-0" : "-translate-y-2"
                      }`}
                    >
                      {item.a}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
