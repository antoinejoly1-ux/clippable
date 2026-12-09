import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { pageMeta } from "@/lib/site";

// The streamer side of the homepage, at its own address so search engines can index it.
export const metadata: Metadata = pageMeta({
  title: "Automatic clipping for Kick and Twitch streamers",
  description:
    "Go live as usual. Clippable clips every stream in real time and hands your best moments to clippers, who post them to TikTok, Shorts, Reels and X.",
  path: "/streamers",
  image: {
    url: "/streamers/opengraph-image.jpg",
    alt: "Clippable for streamers: automatic clipping. Go live as usual and your best moments are clipped in real time and posted by clippers.",
  },
});

export default function Streamers() {
  // The clipper sections' footer links point back to the homepage from here.
  return <HomePage footerBase="/" />;
}
