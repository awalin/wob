<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Alumnae come live from the Google Sheet: `src/lib/sheet.server.ts` fetches it (URL in the `ALUMNAE_SHEET_CSV_URL` secret, since the sheet holds private contact columns), `src/lib/sheet-normalize.ts` decides which rows and columns are public, and `src/lib/alumnae.ts` holds every listing rule (featured, filter, sort, pagination). Pages read only through `src/lib/alumnae-queries.ts`.
- No server-side in-memory cache of the sheet (worker memory limits); freshness is the query `staleTime`.
- Directory filters, submitted search (`q`), and page number are URL search params on `/directory`, so views are shareable. Search only public preview text fields and preserve it in pagination; submitting resets to page 1.

- Public `batch` values come exclusively from the sheet’s `Year of HSC`; all year-based listing rules use batch. Keep the existing `year` URL search parameter for shared-link compatibility.
- Shared page banners use a rounded cream panel and decorative CSS arches with semantic palette tokens; keep decoration separate from content so it cannot overlap text on small screens.
- Version profile query keys when the public data shape changes so an open preview cannot reuse incompatible cached profiles.
