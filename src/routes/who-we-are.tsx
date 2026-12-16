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
      <div className="mx-auto max-w-3xl space-y-12 px-5 py-10">
        <section>
          <h2 className={h2}>About Us</h2>
          <p className={p}>
            BUET has nurtured generations of remarkable individuals whose ideas, talents and contributions have made a
            difference in Bangladesh and beyond. Yet many achievements remain outside the spotlight, particularly those
            of women, who have historically been underrepresented at the institution.
          </p>
          <p className={p}>
            Behind every achievement is a story of determination, creativity, resilience, friendship and ambition. BUET
            women have followed diverse paths, from pioneering careers in engineering, architecture and planning to
            research, education, entrepreneurship, the arts, public service and community work.
          </p>
          <p className={p}>
            Women of BUET was born from a simple idea: to create a space where these achievements and stories can be
            recognised, shared and celebrated.
          </p>
          <p className={p}>
            As we commemorate 150 years of BUET&apos;s legacy, we bring together women across generations, from those who
            paved the way to those shaping the future. Inspiration comes not only from extraordinary accomplishments but
            also from everyday acts of courage, kindness and perseverance.
          </p>
          <p className={p}>
            Through these stories, we hope to celebrate BUET women, foster connections across generations, and inspire
            those who will follow.
          </p>
          <p className="mt-6 font-serif text-xl italic text-primary">
            Every woman has a story. Every story has the power to inspire.
          </p>
        </section>

        <section>
          <h2 className={h2}>How We Have Put This Together</h2>
          <p className={p}>
            Women of BUET is a community-driven initiative. Its stories were gathered mainly through
            crowdsourcing, using social media, personal networks and word of mouth to invite nominations and achievements
            from BUET alumni and the wider community.
          </p>
          <p className={p}>
            It is a collective effort, made possible by everyone who shared information, suggested names and helped us
            connect with remarkable women across generations, disciplines and professions.
          </p>
        </section>

        <section>
          <h2 className={h2}>An Evolving Collection</h2>
          <p className={p}>
            Our reach has limits. We may not have found everyone, especially those who are less active on social media,
            outside alumni networks, or whose work has received little public recognition. A missing story says nothing
            about the significance of that woman&apos;s achievements. It simply means we haven&apos;t reached her yet.
          </p>
          <p className={p}>
            This is not a definitive collection. It is a growing archive that we hope will become richer, more diverse and
            more representative over time.
          </p>
        </section>

        <section>
          <h2 className={h2}>Help Us Tell More Stories</h2>
          <p className={p}>
            Do you know a female BUET alumna whose story deserves to be shared? She may have broken barriers, contributed
            to her profession or community, followed an unconventional path, or quietly inspired others.
          </p>
          <p className={p}>
            We welcome nominations, suggestions, additional information and corrections from the BUET community. Every
            contribution helps us build a fuller picture of the remarkable women of BUET.  Because our profiles rely on community submissions, we warmly invite you to help expand and refine this growing legacy by sharing your biography or the biography of another BUET alumna. Please also invite your women colleagues and friends who studied at BUET to contribute. 
          </p>
          <p className="mt-6">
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
          <h2 className={h2}>A Note on Our Approach</h2>
          <p className={p}>
            Profiles are based on information from alumni, nominators and public sources. We aim to present it accurately
            and welcome corrections and updates. Our goal is to celebrate and document the diverse contributions of BUET
            women, not to rank or compare them.
          </p>
        </section>
      </div>
    </>
  );
}
