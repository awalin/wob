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
const card = "rounded-2xl border border-border border-t-4 border-t-orange bg-secondary/40 p-6";
const cardTitle = "font-serif text-xl font-bold text-primary";
const cardText = "mt-3 font-serif text-lg leading-relaxed font-light";
const p = "mt-4 font-serif text-lg leading-relaxed font-light";

function WhoWeAre() {
  return (
    <>
      <PageHero title="Who We Are" subtitle="Every woman has a story. Every story has the power to inspire." />
      <div className="mx-auto max-w-5xl space-y-8 px-5 py-10">
        <section>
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

        <div className="grid gap-5 md:grid-cols-3">
          <section className={card}>
            <h2 className={cardTitle}>How We Put This Together</h2>
            <p className={cardText}>
              This community-driven initiative collected stories through crowdsourcing: social media,
              personal networks and word of mouth. A missing story says nothing about
              the significance of her achievements; it simply means we haven&apos;t reached her yet.
            </p>
          </section>

          <section className={card}>
            <h2 className={cardTitle}>Help Us Tell More Stories</h2>
            <p className={cardText}>
              Know a BUET alumna whose story deserves to be shared? Send us nominations, additions and corrections,
              share your own biography, and invite your BUET friends and colleagues to do the same.
            </p>
            <a
              href={SUBMIT_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block font-medium text-primary underline underline-offset-4 hover:text-tomato"
            >
              Submit a profile
            </a>
          </section>

          <section className={card}>
            <h2 className={cardTitle}>Our Approach</h2>
            <p className={cardText}>
              Profiles draw on information from alumni, nominators and public sources. We aim to be accurate, welcome
              corrections, and seek to celebrate BUET women, not to rank or compare them.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
