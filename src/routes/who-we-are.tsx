import { createFileRoute } from "@tanstack/react-router";

import { PageHero } from "@/components/site-chrome";
import { WorldMap } from "@/components/world-map";
import { SUBMIT_FORM_URL } from "@/lib/site";
// Edit this file on GitHub to change which countries get a dot (one country per line, repeats are fine).
import countryList from "@/data/countries.txt?raw";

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
      <PageHero
        title="Who We Are"
        subtitle="We are the alumnae of BUET, spread all over the world. Each of us has a story, with the power to inspire."
      />
 <section>
        <div className="mx-auto max-w-5xl px-5 py-10">

            <p className={cardText}>
              We seek to celebrate All women of BUET! This community-driven initiative collected stories through crowdsourcing via  social media, personal networks and word of mouth. Know a BUET alumna whose story is not here yet? Send us nominations, share your own story, and invite your friends and colleagues to do the same.
            </p>
            <a
              href={SUBMIT_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block font-medium text-primary underline underline-offset-4 hover:text-tomato"
            >
              Submit a profile
            </a>
        </div>
          </section>
      

        <section className="bg-secondary/60">
        <div className="mx-auto max-w-5xl px-5 py-6">
          <h2 className={cardTitle}>Where We Are</h2>
          <div className="mt-6">
            <WorldMap countryList={countryList} />
          </div>
        </div>

        </section>
    </>
  );
}
