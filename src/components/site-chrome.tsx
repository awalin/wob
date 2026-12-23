import { Link } from "@tanstack/react-router";

import { SUBMIT_FORM_URL } from "@/lib/site";

const logo = `${import.meta.env.BASE_URL}buet-logo.png`;

const navLink =
  "border-b-2 border-transparent py-1 text-sm font-medium text-foreground/80 transition-colors hover:text-primary sm:text-base";
const activeNav = { className: "border-tomato! text-foreground! font-semibold" };

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5">
        <Link to="/" className="flex items-center gap-3 font-serif text-lg leading-tight text-primary sm:text-xl">
          <img src={logo} alt="" width={40} height={40} className="size-9 shrink-0 sm:size-10" />
          <span>
            Women <span className="italic text-orange">of</span> <span className="font-bold">BUET</span>
          </span>                                                                                                                        !git
        </Link>
        <nav aria-label="Main" className="flex shrink-0 items-center gap-5 sm:gap-8">
          <Link to="/" className={navLink} activeProps={activeNav} activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/our-stories" className={navLink} activeProps={activeNav}>
            Our Stories
          </Link>
          <Link to="/who-we-are" className={navLink} activeProps={activeNav}>
            Who We Are
          </Link>
          <a href={SUBMIT_FORM_URL} target="_blank" rel="noopener noreferrer" className={navLink}>
            Submit a profile
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-serif text-lg">Women of BUET</p>
        <p className="text-sm text-primary-foreground/75">
          Celebrating the alumnae of Bangladesh University of Engineering and Technology.{" "}
          <a href={SUBMIT_FORM_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-primary-foreground">
            Submit a profile
          </a>
        </p>
      </div>
      <div className="mx-auto max-w-5xl space-y-1 px-5 pb-6 text-xs text-primary-foreground/50">
        <p>Advisory Board: Dr Charisma Choudhury, Roxana Islam, et al · Outreach Leads: Dr Armana Sabiha Huq Liva  · Builder: Awalin Sopan · Designer: Nazia Tarannum</p>
        <p>Thanks to all the Women of BUET who volunteered for this project.</p>
      </div>
    </footer>
  );
}

export function PageHero({ title, subtitle, children }: { title: React.ReactNode; subtitle?: string; children?: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-5xl px-5 pt-8 sm:pt-10">
      <div className="relative isolate overflow-hidden rounded-3xl border border-border bg-background px-6 py-10 text-primary sm:px-10 sm:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-8 -z-10 hidden w-[34%] items-end gap-4 lg:flex">
          <span className="h-[68%] flex-1 rounded-t-full bg-orange" />
          <span className="h-[88%] flex-1 rounded-t-full bg-mustard" />
          <span className="h-[56%] flex-1 rounded-t-full bg-tomato" />
        </div>
        <div className="lg:max-w-[60%]">
        <h1 className="font-serif text-4xl leading-tight font-bold sm:text-5xl">{title}</h1>
        {subtitle ? (
          <p className="mt-4 text-lg leading-relaxed sm:text-xl">
            {subtitle}
          </p>
        ) : null}
        {children}
        </div>
        <div aria-hidden="true" className="mt-8 flex h-24 items-end justify-end gap-3 lg:hidden">
          <span className="h-[75%] w-14 rounded-t-full bg-orange" />
          <span className="h-full w-14 rounded-t-full bg-mustard" />
          <span className="h-[60%] w-14 rounded-t-full bg-tomato" />
        </div>
      </div>
    </section>
  );
}
