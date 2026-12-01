"use client";

import { useEffect, useState } from "react";

/*
 * Preview-only picker for the hero variations. Lives on the hero-variations branch so the team
 * can compare layouts on one link. Choices go in the URL (?hero=…&switch=…), so a link shares
 * the exact combination.
 */
const HEROES = [
  { id: "center", label: "A: centred (live)" },
  { id: "split", label: "Two columns" },
  { id: "switch", label: "B: switch as CTA" },
];
const SWITCHES = [
  { id: "nudge", label: "Itchy I'm a… (default)" },
  { id: "pill", label: "Black pill" },
  { id: "iam", label: "I'm a… pill" },
  { id: "sentence", label: "I'm a… roller" },
  { id: "peek", label: "Live peek" },
  { id: "rec", label: "REC toggle" },
  { id: "scrub", label: "Scrubber" },
  { id: "ghost", label: "Ghost tap" },
  { id: "toggle", label: "I'm a… toggle" },
];

const DISCOVERS = [
  { id: "bento", label: "Bento (live)" },
  { id: "list", label: "List, you 3rd" },
  { id: "portal", label: "App portal" },
  { id: "search", label: "Search" },
  { id: "orbit", label: "Orbit" },
  { id: "lineup", label: "Lineup" },
  { id: "wall", label: "Moving wall" },
];

type Key = "hero" | "switch" | "discover";

export function VariantPicker() {
  const [hero, setHero] = useState("center");
  const [sw, setSw] = useState("nudge");
  const [disc, setDisc] = useState("bento");
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const d = document.documentElement.dataset;
    /* eslint-disable react-hooks/set-state-in-effect -- read what the pre-paint script set */
    setHero(d.hero ?? "center");
    setSw(d.switch ?? "nudge");
    setDisc(d.discover ?? "bento");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const pick = (key: Key, v: string) => {
    const url = new URL(location.href);
    url.searchParams.set(key, v);
    // The discovery section is on the streamer side: open it there.
    if (key === "discover") {
      url.searchParams.set("for", "streamer");
      url.hash = "discovered";
    }
    // The hero measures its layout once, so reload to apply a new one cleanly.
    location.replace(url.toString());
  };

  const row = (title: string, items: { id: string; label: string }[], cur: string, key: Key) => (
    <div>
      <p className="mb-1.5 text-[11px] font-medium tracking-[0.06em] text-white/60 uppercase">
        {title}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((i) => (
          <button
            key={i.id}
            type="button"
            onClick={() => pick(key, i.id)}
            className={`h-8 rounded-[8px] px-3 text-[13px] font-medium transition-colors ${
              cur === i.id ? "bg-white text-midnight" : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {i.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="ui-light fixed bottom-4 left-4 z-[70] w-[min(20rem,calc(100vw-2rem))] rounded-[14px] bg-midnight/90 p-3 text-white shadow-[0_20px_50px_-20px_rgb(0_0_0/0.6)] backdrop-blur-md">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-[13px] font-semibold"
      >
        Hero variations
        <span className="text-white/60">{open ? "Hide" : "Show"}</span>
      </button>
      {open && (
        <div className="mt-3 flex flex-col gap-3">
          {row("Layout", HEROES, hero, "hero")}
          {row("Switch", SWITCHES, sw, "switch")}
          {row("Get discovered (streamer side)", DISCOVERS, disc, "discover")}
        </div>
      )}
    </div>
  );
}
