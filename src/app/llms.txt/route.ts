import { platforms } from "@/components/platform-icons";
import { faq, streamerFaq } from "@/lib/faq";
import { site } from "@/lib/site";
import { streamers } from "@/lib/streamers";

/** llms.txt: a plain-text summary of the site for AI assistants and answer engines. */
export function GET() {
  const body = [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "## Sections",
    `- [For clippers](${site.url}/): set up once, Clippable clips every stream live, then you post and earn.`,
    `- [For streamers](${site.url}/streamers): go live as usual; your stream is clipped automatically and posted by clippers.`,
    `- [Pricing](${site.url}/pricing)`,
    `- [FAQ](${site.url}/faq): every question for clippers and streamers.`,
    `- [Sign up for the beta](${site.url}/signup): create an account for early access.`,
    `- [Terms of Service](${site.url}/terms)`,
    `- [Privacy Policy](${site.url}/privacy)`,
    "",
    "## Streamers you can clip",
    // Names and platforms only: campaign rates are listed once they're confirmed on the site.
    ...streamers.map((s) => `- ${s.name}${s.platform ? ` (${platforms[s.platform].title})` : ""}`),
    "",
    "## FAQ for clippers",
    ...faq.flatMap((f) => [`### ${f.q}`, f.a, ""]),
    "## FAQ for streamers",
    ...streamerFaq.flatMap((f) => [`### ${f.q}`, f.a, ""]),
    "## Contact",
    `- ${site.email}`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
