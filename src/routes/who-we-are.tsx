import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/site-chrome";
import { SUBMIT_FORM_URL } from "@/lib/site";

const description =
  "About Women of BUET: a community-driven initiative to recognise, share and celebrate the achievements and stories of BUET women.";

export const Route = createFileRoute("/who-we-are")({
  head: () => ({
    meta: [
      { title: "Who We Are — Women of BUET" },
      { name: "description", content: description },
      { property: "og:title", content: "Who We Are — Women of BUET" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WhoWeAre,
});

const h2 = "font-serif text-2xl font-bold text-primary sm:text-3xl";
const p = "mt-4 text-lg leading-relaxed text-foreground/90";

function WhoWeAre() {
  return (
    <>
      <PageHero title="Who We Are" subtitle="Every woman has a story. Every story has the power to inspire." />
      <div className="mx-auto max-w-3xl space-y-10 px-5 py-10">
        <section>
          <h2 className={h2}>About Us</h2>
          <p className={p}>
            BUET has nurtured generations of remarkable people, yet the achievements of its women, historically
            underrepresented at the institution, often remain outside the spotlight. Women of BUET is a space to
            recognise, share and celebrate their stories across engineering, architecture, research, education,
            entrepreneurship, the arts and public service.
          </p>
          <p className={p}>
            As BUET marks 150 years, we bring together women across generations, from those who paved the way to those
            shaping the future.
          </p>
        </section>

        <section>
          <h2 className={h2}>How We Put This Together</h2>
          <p className={p}>
            This is a community-driven initiative. Stories were gathered mainly through crowdsourcing: social media,
            personal networks and word of mouth. It is not a definitive collection. A missing story says nothing about
            the significance of her achievements; it simply means we haven&apos;t reached her yet.
          </p>
        </section>

        <section>
          <h2 className={h2}>Help Us Tell More Stories</h2>
          <p className={p}>
            Know a BUET alumna whose story deserves to be shared? Send us nominations, additions and corrections, share
            your own biography, and invite your BUET friends and colleagues to do the same.
          </p>
          <p className="mt-4">
            <a
              href={SUBMIT_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-4 hover:text-tomato"
            >
              Submit a profile
            </a>
          </p>
        </section>

        <section>
          <h2 className={h2}>Our Approach</h2>
          <p className={p}>
            Profiles draw on information from alumni, nominators and public sources. We aim to be accurate, welcome
            corrections, and seek to celebrate BUET women, not to rank or compare them.
          </p>
        </section>
      </div>
    </>
  );
}
