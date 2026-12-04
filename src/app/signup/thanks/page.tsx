import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { SignupShell } from "@/components/signup/shell";
import { Thanks } from "@/components/signup/thanks";

export const metadata: Metadata = {
  ...pageMeta({
    title: "You're on the list",
    description: "Thanks for signing up for the Clippable beta. Check your email for access.",
    path: "/signup/thanks",
  }),
  robots: { index: false, follow: true },
};

export default function ThanksPage() {
  return (
    <SignupShell>
      <Thanks />
    </SignupShell>
  );
}
