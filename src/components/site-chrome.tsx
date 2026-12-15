import { Link } from "@tanstack/react-router";

const navLink =
  "border-b-2 border-transparent py-1 text-sm font-medium text-foreground/80 transition-colors hover:text-primary sm:text-base";
const activeNav = { className: "border-tomato! text-foreground! font-semibold" };

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5">
        <Link to="/" className="font-serif text-lg leading-tight text-primary sm:text-xl">
          Women <span className="italic text-orange">of</span> <span className="font-bold">BUET</span>
        </Link>
        <nav aria-label="Main" className="flex shrink-0 items-center gap-5 sm:gap-8">
          <Link to="/" className={navLink} activeProps={activeNav} activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/directory" className={navLink} activeProps={activeNav}>
            Directory
          </Link>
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
          Celebrating the alumnae of Bangladesh University of Engineering and Technology.
        </p>
      </div>
    </footer>
  );
}

export function PageHero({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <section className="hero-blueprint text-primary-foreground">
      <div className="mx-auto max-w-5xl px-5 py-16 sm:py-24">
        <h1 className="max-w-3xl font-serif text-4xl leading-tight font-light sm:text-6xl">{title}</h1>
        {subtitle ? (
          <p className="mt-5 max-w-2xl font-serif text-xl font-light italic text-primary-foreground/90 sm:text-3xl">
            {subtitle}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
