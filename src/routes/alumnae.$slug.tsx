import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { Portrait } from "@/components/alumna-card";
import { LoadError, NotFound } from "@/components/route-states";
import { alumnaQuery } from "@/lib/alumnae-queries";

export const Route = createFileRoute("/alumnae/$slug")({
  loader: async ({ context, params }) => {
    const alumna = await context.queryClient.ensureQueryData(alumnaQuery(params.slug));
    if (!alumna) throw notFound();
    return { name: alumna.name, department: alumna.department, gradYear: alumna.gradYear, jobTitle: alumna.jobTitle, company: alumna.company };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Profile — Women of BUET" }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.name} — Women of BUET`;
    const description = [
      `${loaderData.name}, BUET alumna`,
      loaderData.department,
      loaderData.gradYear ? `Class of ${loaderData.gradYear}` : "",
      [loaderData.jobTitle, loaderData.company].filter(Boolean).join(", "),
    ].filter(Boolean).join(" · ").slice(0, 160);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Profile,
  notFoundComponent: NotFound,
  errorComponent: LoadError,
});

const linkLabel = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

function Profile() {
  const { slug } = Route.useParams();
  const { data: a } = useSuspenseQuery(alumnaQuery(slug));
  if (!a) return <NotFound />;

  const facts = [
    ["Department", a.department],
    ["Year of graduation", a.gradYear ? String(a.gradYear) : ""],
    ["Area of contribution", a.areas.join("\n")],
    ["Current job title", a.jobTitle],
    ["Current company", a.company],
    ["Professional experience", a.experience],
    ["Highest degree from BUET", a.degree],
    ["Country of residence", a.country],
  ].filter(([, value]) => value !== "");

  return (
    <article className="mx-auto max-w-5xl px-5 py-10">
      <Link to="/directory" className="text-sm font-medium text-primary underline underline-offset-4 hover:text-tomato">
        ← Back to directory
      </Link>
      <div className="mt-8 grid gap-10 md:grid-cols-[16rem_minmax(0,1fr)]">
        <aside>
          <Portrait name={a.name} photoUrl={a.photoUrl} eager className="w-44 text-5xl" />
          <dl className="mt-8 space-y-4 border-t-2 border-orange pt-5">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt>
                <dd className="mt-0.5 whitespace-pre-line text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        </aside>
        <div className="min-w-0">
          <h1 className="font-serif text-4xl leading-tight font-light text-primary sm:text-5xl">{a.name}</h1>
          {a.jobTitle || a.company ? (
            <p className="mt-3 font-serif text-xl font-light italic text-orange-deep">
              {[a.jobTitle, a.company].filter(Boolean).join(", ")}
            </p>
          ) : null}
          {a.bio ? (
            <>
              <h2 className="mt-10 font-serif text-2xl font-bold text-foreground">Biography</h2>
              <p className="mt-4 font-serif text-lg leading-relaxed font-light wrap-break-word whitespace-pre-line">{a.bio}</p>
            </>
          ) : null}
          {a.achievements ? (
            <>
              <h2 className="mt-10 font-serif text-2xl font-bold text-foreground">Achievements &amp; recognition</h2>
              <p className="mt-4 leading-relaxed wrap-break-word whitespace-pre-line">{a.achievements}</p>
            </>
          ) : null}
          {a.links.length > 0 ? (
            <>
              <h2 className="mt-10 font-serif text-2xl font-bold text-foreground">Links</h2>
              <ul className="mt-4 space-y-2">
                {a.links.map((url) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noopener noreferrer" className="break-all text-primary underline underline-offset-4 hover:text-tomato">
                      {linkLabel(url)}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>
    </article>
  );
}
