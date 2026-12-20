import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { AlumnaCard } from "@/components/alumna-card";
import { PageHero } from "@/components/site-chrome";
import { LoadError, NotFound } from "@/components/route-states";
import { alumnaeListQuery } from "@/lib/alumnae-queries";
import { getFeatured } from "@/lib/alumnae";
import { SUBMIT_FORM_URL } from "@/lib/site";

const description =
  "Meet the women engineers, architects and planners of BUET — their work, their journeys and where they are today.";

// The home route ships no og:image, so serve-time hosting can inject the project's social preview.
export const Route = createFileRoute("/")({
  loader: ({ context }) => {
    return context.queryClient.ensureQueryData(alumnaeListQuery()).then(() => undefined);
  },
  head: () => ({
    meta: [
      { title: "Women of BUET — Celebrating BUET alumnae" },
      { name: "description", content: description },
      { property: "og:title", content: "Women of BUET — Celebrating BUET alumnae" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: LoadError,
  notFoundComponent: NotFound,
});

function Index() {
  const { data: alumnae } = useSuspenseQuery(alumnaeListQuery());
  const featured = getFeatured(alumnae);
  return (
    <>
      <PageHero title={<>Women <em className="text-orange">of</em> BUET</>} subtitle="engineers, architects and planners shaping the world">
        <Link
          to="/our-stories"
          className="mt-6 inline-flex rounded-full bg-primary px-7 py-3 text-lg font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Browse Our Stories
        </Link>
        <a
          href={SUBMIT_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 ml-3 inline-flex rounded-full border-2 border-primary px-7 py-[10px] text-lg font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          Submit your profile
        </a>
      </PageHero>

      <section>
        <div className="mx-auto max-w-5xl px-5 py-10">
        <h2 className="font-serif text-3xl font-bold text-primary sm:text-4xl">
          We are <span className="font-normal italic text-orange">builders.</span>
        </h2>
        <p className="mt-5 font-serif text-lg leading-relaxed font-light">
      For decades, women graduating from Bangladesh University of Engineering and Technology had lead in industry, research, public service and design. This is a space to recognise, share and celebrate their stories.


          As BUET marks 150 years, we bring together women across generations, from those who paved the way to those shaping the future.
        </p>
        </div>
      </section>

      <section className="bg-secondary/60">
        <div className="mx-auto max-w-5xl px-5 py-14">
          <h2 className="font-serif text-3xl font-bold text-primary">Featured alumnae</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">Our senior-most graduates, who opened the doors for everyone after them.</p>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {featured.map((a) => (
              <AlumnaCard key={a.slug} alumna={a} />
            ))}
          </div>
          <Link to="/our-stories" className="mt-8 inline-block font-medium text-primary underline underline-offset-4 hover:text-tomato">
            See {alumnae.length} of the alumnae in Our Stories
          </Link>
        </div>
      </section>
    </>
  );
}
