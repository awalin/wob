import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, stripSearchParams } from "@tanstack/react-router";
import { z } from "zod";

import { AlumnaCard } from "@/components/alumna-card";
import { PageHero } from "@/components/site-chrome";
import { LoadError, NotFound } from "@/components/route-states";
import { alumnaeListQuery } from "@/lib/alumnae-queries";
import { filterAlumnae, listDepartments, listGraduationYears, listYears, PAGE_SIZE, paginate } from "@/lib/alumnae";

const defaults = { page: 1, year: 0, gradYear: 0, dept: "", q: "" };

const searchSchema = z.object({
  page: z.number().int().default(1).catch(1),
  year: z.number().int().default(0).catch(0),
  gradYear: z.number().int().default(0).catch(0),
  dept: z.string().default("").catch(""),
  q: z.string().default("").catch(""),
});

const description = "Browse all Women of BUET alumnae. Search Our Stories and filter by HSC year, graduation year or department.";

export const Route = createFileRoute("/our-stories")({
  validateSearch: searchSchema,
  search: { middlewares: [stripSearchParams(defaults)] },
  loader: ({ context }) => {
    return context.queryClient.ensureQueryData(alumnaeListQuery()).then(() => undefined);
  },
  head: () => ({
    meta: [
      { title: "Our Stories — Women of BUET" },
      { name: "description", content: description },
      { property: "og:title", content: "Our Stories — Women of BUET" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Directory,
  errorComponent: LoadError,
  notFoundComponent: NotFound,
});

const selectClass =
  "w-full border-0 border-b-2 border-foreground/40 bg-transparent py-2 pr-8 text-base text-foreground focus:border-primary focus:outline-hidden";

function Directory() {
  const { page, year, gradYear, dept, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: alumnae } = useSuspenseQuery(alumnaeListQuery());
  const result = paginate(filterAlumnae(alumnae, { year, gradYear, dept, q }), page);
  const filtered = year !== 0 || gradYear !== 0 || dept !== "" || q !== "";

  return (
    <>
      <PageHero title="Our Stories" subtitle="Every alumna in our community, listed by year, earliest first. Select a profile to read her full story."/>

      <section>
        <div className="mx-auto max-w-5xl px-5 py-10">
          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end">
            <div className="min-w-0">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            <label className="flex flex-col text-sm text-muted-foreground">
              HSC Year
              <select
                className={selectClass}
                value={year}
                onChange={(e) => navigate({ to: ".", search: (prev) => ({ ...prev, year: Number(e.target.value), page: 1 }) })}
              >
                <option value={0}>All years</option>
                {listYears(alumnae).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col text-sm text-muted-foreground">
              Graduation Year
              <select
                className={selectClass}
                value={gradYear}
                onChange={(e) => navigate({ to: ".", search: (prev) => ({ ...prev, gradYear: Number(e.target.value), page: 1 }) })}
              >
                <option value={0}>All years</option>
                {listGraduationYears(alumnae).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col text-sm text-muted-foreground">
              Department
              <select
                className={selectClass}
                value={dept}
                onChange={(e) => navigate({ to: ".", search: (prev) => ({ ...prev, dept: e.target.value, page: 1 }) })}
              >
                <option value="">All departments</option>
                {listDepartments(alumnae).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </label>
            </div>
            {/* Fixed-height row so the layout doesn't jump when the link appears. */}
            <div className="mt-3 h-6">
              {filtered ? (
                <Link to="/our-stories" className="text-sm font-medium text-primary underline underline-offset-4">
                  Clear all
                </Link>
              ) : null}
            </div>
            </div>
            <form
              role="search"
              aria-label="Directory search"
              className="w-full lg:ml-auto lg:w-72 lg:shrink-0"
              onSubmit={(event) => {
                event.preventDefault();
                const query = String(new FormData(event.currentTarget).get("q") ?? "").trim();
                void navigate({ to: ".", search: (prev) => ({ ...prev, q: query, page: 1 }) });
              }}
            >
              <label htmlFor="directory-search" className="text-sm text-muted-foreground">Search alumnae</label>
              <div className="flex items-stretch gap-2">
                <input
                  key={q}
                  id="directory-search"
                  name="q"
                  type="search"
                  defaultValue={q}
                  placeholder="Name, company, or keyword"
                  className="min-w-0 flex-1 border-0 border-b-2 border-foreground/40 bg-transparent py-2 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-hidden"
                />
                <button type="submit" className="shrink-0 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-10 bg-secondary/60">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {result.total === 0
            ? "No alumnae match your search or filters."
            : `Showing ${(result.page - 1) * PAGE_SIZE + 1}–${(result.page - 1) * PAGE_SIZE + result.items.length} of ${result.total} alumnae`}
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {result.items.map((a) => (
            <AlumnaCard key={a.slug} alumna={a} />
          ))}
        </div>

        {result.totalPages > 1 ? (
          <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
            <PageLink page={result.page - 1} disabled={result.page === 1} label="Previous" year={year} gradYear={gradYear} dept={dept} q={q} />
            {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((n) => (
              <PageLink key={n} page={n} current={n === result.page} label={String(n)} ariaLabel={`Page ${n}`} year={year} gradYear={gradYear} dept={dept} q={q} />
            ))}
            <PageLink page={result.page + 1} disabled={result.page === result.totalPages} label="Next" year={year} gradYear={gradYear} dept={dept} q={q} />
          </nav>
        ) : null}
      </section>
    </>
  );
}

function PageLink(props: {
  page: number; label: string; year: number; gradYear: number; dept: string; q: string;
  ariaLabel?: string; current?: boolean; disabled?: boolean;
}) {
  const base = "inline-flex min-w-10 items-center justify-center rounded-md border px-3 py-2 text-sm font-medium";
  if (props.disabled) {
    return <span className={`${base} border-border text-muted-foreground/60`}>{props.label}</span>;
  }
  return (
    <Link
      to="/our-stories"
      search={{ page: props.page, year: props.year, gradYear: props.gradYear, dept: props.dept, q: props.q }}
      aria-label={props.ariaLabel ?? `${props.label} page`}
      aria-current={props.current ? "page" : undefined}
      className={`${base} ${props.current ? "border-primary bg-primary text-primary-foreground" : "border-border text-primary hover:bg-secondary"}`}
    >
      {props.label}
    </Link>
  );
}
