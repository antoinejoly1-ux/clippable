import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { pageMeta, site } from "@/lib/site";

export const metadata: Metadata = pageMeta({ description: site.description, path: "/" });

export default function Home() {
  return <HomePage />;
}
