import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { initials, type AlumnaSummary } from "@/lib/alumnae";

/** Portrait when the sheet has a photo link that loads; otherwise the initials. */
export function Portrait({ name, photoUrl, eager = false, className = "" }: { name: string; photoUrl: string; eager?: boolean; className?: string }) {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  // An image can fail before the page becomes interactive, when onError is not listening yet.
  useEffect(() => {
    if (img.current?.complete && img.current.naturalWidth === 0) setFailed(true);
  }, [photoUrl]);

  return (
    <div
      className={`relative flex aspect-square shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary font-serif text-primary ring-1 ring-primary/15 ${className}`}
    >
      <span aria-hidden="true">{initials(name)}</span>
      {photoUrl && !failed ? (
        <img
          ref={img}
          src={photoUrl.startsWith("/") ? import.meta.env.BASE_URL + photoUrl.slice(1) : photoUrl}
          alt={`Portrait of ${name}`}
          loading={eager ? "eager" : "lazy"}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
    </div>
  );
}

export function AlumnaCard({ alumna }: { alumna: AlumnaSummary }) {
  return (
    <Link
      to="/alumnae/$slug"
      params={{ slug: alumna.slug }}
      data-testid="alumna-card"
      className="group block rounded-lg p-4 transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
    >
      <Portrait name={alumna.name} photoUrl={alumna.photoUrl} className="mx-auto w-28 text-3xl" />
      <div className="mt-4 border-t-2 border-orange pt-3">
        <h3 className="font-serif text-xl font-bold italic wrap-break-word text-primary group-hover:underline">{alumna.name}</h3>
        <p className="mt-1 text-sm font-medium text-foreground">
          {[alumna.department, alumna.graduationYear ? `Graduation year ${alumna.graduationYear}` : ""].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-2 text-sm text-orange-deep">
          {alumna.areas.slice(0, 2).join(" · ")}
          {alumna.areas.length > 2 ? ` · +${alumna.areas.length - 2} more` : ""}
        </p>
        <p className="mt-2 text-sm text-foreground">{alumna.jobTitle}</p>
        <p className="text-sm text-muted-foreground">{alumna.company}</p>
      </div>
    </Link>
  );
}
