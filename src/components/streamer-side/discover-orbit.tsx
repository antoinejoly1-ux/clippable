import Image from "next/image";
import type { CSSProperties } from "react";
import { Button } from "@/components/button";
import { PlatformIcon, platforms } from "@/components/platform-icons";
import { streamers, type Streamer } from "@/lib/streamers";

/*
 * Get discovered, as an orbit (the client's pick from the preview variants): you at the centre,
 * the biggest names circling you. No panel behind it: the rings rise out of a blue glow, and
 * only their top half shows on desktop (a sunrise); on phones the orbit turns sideways and
 * fills the screen, rising from the left edge. Rings turn slowly; faces stay upright.
 */

const byId = (id: string) => streamers.find((s) => s.id === id)!;
/** Live right now (a red dot). */
const LIVE = new Set(["n3on", "kaicenat", "lacy", "plaqueboymax"]);

// Each ring is a full circle, so the 12 whitelisted streamers appear twice, never side by side.
const RINGS: { ids: string[]; r: string; size: string; dur: number }[] = [
  {
    ids: ["n3on", "kaicenat", "ishowspeed", "lacy", "plaqueboymax", "rakai"],
    r: "var(--r1)",
    size: "var(--a1)",
    dur: 70,
  },
  {
    ids: ["clavicular", "ddg", "cuffem", "n3on", "bendadonnn", "kaicenat", "stableronaldo", "lacy"],
    r: "var(--r2)",
    size: "var(--a2)",
    dur: 95,
  },
  {
    ids: [
      "ishowspeed",
      "blueface",
      "plaqueboymax",
      "ddg",
      "rakai",
      "clavicular",
      "stableronaldo",
      "cuffem",
      "bendadonnn",
      "blueface",
    ],
    r: "var(--r3)",
    size: "var(--a3)",
    dur: 130,
  },
];

function Face({ s }: { s: Streamer }) {
  return (
    <span className="relative block size-full">
      <Image
        src={s.avatar}
        alt=""
        width={96}
        height={96}
        sizes="96px"
        className="block size-full rounded-full object-cover ring-2 ring-white/90"
      />
      {LIVE.has(s.id) && (
        <span className="absolute right-[4%] bottom-[4%] size-[22%] rounded-full bg-live ring-2 ring-black" />
      )}
      {s.platform && (
        <span
          className="absolute -top-[2%] -right-[6%] flex size-[30%] items-center justify-center rounded-[28%] ring-2 ring-black"
          style={{ backgroundColor: platforms[s.platform].color }}
        >
          <PlatformIcon
            platform={s.platform}
            className={`size-[62%] ${s.platform === "kick" ? "text-black" : "text-white"}`}
          />
        </span>
      )}
    </span>
  );
}

export function DiscoverOrbit() {
  return (
    <div className="relative">
      <p className="sr-only">
        Whitelisted streamers include {streamers.map((s) => s.name).join(", ")}, and a spot for you.
      </p>

      <div aria-hidden="true" className="orbit-stage relative overflow-hidden">
        <div className="orbit-glow pointer-events-none absolute inset-0" />
        <div className="orbit-rings absolute inset-0">
          {RINGS.map((ring, k) => (
            <div
              key={k}
              className="orbit-ring absolute rounded-full border border-white/15"
              style={
                {
                  width: `calc(${ring.r} * 2)`,
                  height: `calc(${ring.r} * 2)`,
                  animationDuration: `${ring.dur}s`,
                } as CSSProperties
              }
            >
              {ring.ids.map((id, i) => {
                const a = (360 / ring.ids.length) * i;
                return (
                  <span
                    key={`${id}-${i}`}
                    className="absolute top-1/2 left-1/2"
                    style={{
                      transform: `rotate(${a}deg) translateY(calc(-1 * ${ring.r})) rotate(${-a}deg)`,
                    }}
                  >
                    <span
                      className="orbit-upright block -translate-x-1/2 -translate-y-1/2"
                      style={
                        {
                          width: ring.size,
                          height: ring.size,
                          animationDuration: `${ring.dur}s`,
                        } as CSSProperties
                      }
                    >
                      <Face s={byId(id)} />
                    </span>
                  </span>
                );
              })}
            </div>
          ))}
        </div>

        {/* You, at the centre */}
        <div className="orbit-you absolute flex flex-col items-center">
          <span className="disc-you rounded-full bg-white p-1.5 shadow-[0_0_0_3px_var(--color-blue),0_0_60px_10px_rgb(11_92_255/0.55)]">
            <span className="flex size-[var(--you)] items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--color-blue)_16%,white)] text-[calc(var(--you)*0.42)] leading-none font-medium text-royal">
              +
            </span>
          </span>
          <span className="orbit-you-label mt-3 rounded-[8px] bg-white px-3 py-1 text-[15px] font-semibold text-midnight shadow-[0_8px_20px_-12px_rgb(1_8_43/0.6)]">
            You
          </span>
        </div>
      </div>

      <div className="relative mx-auto -mt-2 max-w-[30rem] px-5 text-center sm:mt-4">
        <p className="text-[clamp(1.8rem,3.2vw,2.6rem)] leading-none font-semibold tracking-[-0.04em] text-fg">
          Your name, here.
        </p>
        <p className="mt-3 text-[clamp(1.05rem,1.6vw,1.3rem)] font-medium tracking-[-0.02em] text-fg-muted">
          Next to the biggest names.
        </p>
        <div className="mt-7 flex justify-center">
          <Button href="#apply">Apply as a streamer</Button>
        </div>
      </div>
    </div>
  );
}
