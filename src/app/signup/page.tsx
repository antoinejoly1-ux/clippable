import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { SignupShell } from "@/components/signup/shell";
import { SignupForm } from "@/components/signup/signup-form";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Sign up for the beta",
    description:
      "Create your Clippable account and get early access: unlimited clips cut live from Kick and Twitch streams, ready to post.",
    path: "/signup",
  }),
};

export default function SignupPage() {
  return (
    <SignupShell>
      <SignupForm />
    </SignupShell>
  );
}
