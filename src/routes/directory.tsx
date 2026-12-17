import { createFileRoute, redirect } from "@tanstack/react-router";

// The old address of Our Stories: keep shared links working, filters and search included.
export const Route = createFileRoute("/directory")({
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/our-stories", search: search as Record<string, never>, replace: true });
  },
});
