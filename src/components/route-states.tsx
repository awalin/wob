import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

export function LoadError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-5xl px-5 py-20">
      <h1 className="font-serif text-3xl text-primary">We couldn't load the alumnae right now</h1>
      <p className="mt-3 text-muted-foreground">Please try again in a moment.</p>
      <button
        onClick={() => { router.invalidate(); reset(); }}
        className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        Try again
      </button>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-20">
      <h1 className="font-serif text-3xl text-primary">We couldn't find that page</h1>
      <p className="mt-3 text-muted-foreground">It may have been moved or the link may be mistyped.</p>
      <Link to="/directory" className="mt-6 inline-block text-sm font-medium text-primary underline underline-offset-4">
        Go to the directory
      </Link>
    </div>
  );
}
