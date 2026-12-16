# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Build and publish

The site is static and is published to GitHub Pages (target domain: womenofbuet.com).

**Update the alumnae data.** Nothing to do by hand: the workflow downloads the Google Sheet and builds the public data itself. See "How sheet updates reach the website" below. (For a local build, or if the secret isn't set up, use the manual steps at the end of that section.)

**Build locally.**

```sh
npm install
npm run build                 # output: .output/public
SITE_BASE=/wob/ npm run build # same, for the github.io/wob/ address
npx serve .output/public      # preview (do not use `npm run preview`)
```

**Publish.** Every push to `main`, a daily schedule, and the "Run workflow" button all build and deploy through `.github/workflows/deploy.yml`.

```sh
git -c credential.helper= -c "credential.helper=!gh auth git-credential" push origin main
gh run watch
```

`SITE_BASE=/wob/` is set in the workflow while the site is served at `inspiringbuetalumnae.github.io/wob/`. Remove it once womenofbuet.com points at GitHub Pages (four `A` records for `@` to `185.199.108.153`, `.109.153`, `.110.153`, `.111.153`, and a `www` CNAME to `inspiringbuetalumnae.github.io`).

## Submitting new entries

"Submit a profile" buttons (header, home page, footer) open the Google Form that feeds the sheet. The form URL is `SUBMIT_FORM_URL` in `src/lib/site.ts`. Submissions land in the sheet only; they appear on the website after the entry has the required consent (see below) and the next rebuild runs (daily, or press "Run workflow"; see below).

## How sheet updates reach the website

The build downloads the sheet itself, so there is nothing to export or commit.

- **Automatic:** the site rebuilds every day at 06:00 UTC and picks up sheet edits.
- **Right now:** in GitHub go to Actions → "Deploy to GitHub Pages" → **Run workflow**. The site updates in about a minute.

How it works: the workflow downloads the sheet's "Publish to web" CSV link (stored in the repo secret `ALUMNAE_SHEET_CSV_URL`, never in the code), runs `scripts/build-public-data.ts`, then builds the site. A row is published only if it has a name, a department or batch, and the right consent: a **self-submission** needs the "I consent to publication" box ticked; a **nomination of another alumna** needs only the "information provided is accurate" confirmation, since the nominee is not filling in the form. A later submission for the same name and batch replaces the earlier one. Emails, phone numbers and nominator details are dropped and never reach the site.

If the download fails or yields no profiles, the build fails and the current site stays up.

Photos must be viewable by anyone with the link in Google Drive, or the profile shows initials. Saved photos are reused; to replace one, delete it from `public/photos/` and run the workflow.

**Privacy of the link.** The published CSV link serves the whole tab, including private columns (emails, phone numbers, nominators). The website drops them, but anyone who has the link can read them, so keep it secret and out of chats and tickets. A safer setup is a separate tab with only the public columns plus consent, published instead of the full tab.

**Changing the link:** File → Share → Publish to web in the sheet, then update the secret under repo Settings → Secrets and variables → Actions. Stopping the publishing in Google invalidates the old link.

**Manual alternative** (needs Node): export the CSV to `data/private/alumnae.csv`, run `npm run data`, then commit `src/data/alumnae.json` and `public/photos`.

## When the domain name is purchased (womenofbuet.com)

1. **Add DNS records** at the registrar. Delete any default parking records for `@` and `www` first, and turn off any registrar forwarding or parking feature.
   - `A`, `@` → `185.199.108.153`
   - `A`, `@` → `185.199.109.153`
   - `A`, `@` → `185.199.110.153`
   - `A`, `@` → `185.199.111.153`
   - `CNAME`, `www` → `inspiringbuetalumnae.github.io`
2. **Switch the site to the root path.** In `.github/workflows/deploy.yml`, delete the `env:` block with `SITE_BASE: /wob/` under `bun run build`, then commit and push. The workflow already writes the `CNAME` file for `womenofbuet.com`.
3. **Set the domain in GitHub Pages** once DNS has propagated (`dig womenofbuet.com +short` should list the four IPs above):
   ```sh
   gh api -X PUT repos/inspiringbuetalumnae/wob/pages -f cname=womenofbuet.com
   ```
   Or use the repo's Settings → Pages → Custom domain.
4. **Turn on HTTPS.** GitHub issues the certificate automatically, which can take up to an hour. Then:
   ```sh
   gh api -X PUT repos/inspiringbuetalumnae/wob/pages -F https_enforced=true
   ```
   If it says the certificate isn't ready, wait and retry.
5. **Check the site.** Open `https://womenofbuet.com`, `https://www.womenofbuet.com`, the directory, a profile page and a profile photo. Confirm styles load and `http://` redirects to `https://`.

## Architecture and design decisions

```mermaid
flowchart LR
    A[Alumna] -->|submits| F[Google Form]
    F --> S[(Google Sheet<br/>private)]
    E[Editor] -->|reviews, ticks consent| S
    S -->|Publish to web CSV link| W
    subgraph GitHub
      R[Repo: code + photos] --> W[GitHub Actions]
      W -->|1. download CSV<br/>2. keep public fields only<br/>3. save photos<br/>4. prerender pages| P[GitHub Pages<br/>static site]
    end
    T[Push to main / daily schedule / Run workflow] --> W
    P --> V[Visitors at womenofbuet.com]
```

**How it fits together.** The sheet is the content store and the Google Form is the way in. At build time GitHub Actions downloads the sheet, `scripts/build-public-data.ts` filters it to public profiles, and the site is prerendered to plain HTML files that GitHub Pages serves. There is no server and no database.

| Decision | Why | Trade-off |
|---|---|---|
| **Static site on GitHub Pages** | Free, no server to run or secure, fast, and easy for a volunteer team to hand over. The first version (built in Lovable) rendered on a server and read the sheet on every request. | Pages can't run code or hold secrets, so data is fixed at build time. |
| **Data is baked in at build time, not read live** | A static host can't call the private sheet safely. Rebuilding daily (or on demand) keeps the data fresh enough for a directory. | Edits can take up to a day to appear, unless you press "Run workflow". |
| **Public fields are filtered in the build** | The sheet holds emails, phone numbers and nominator details. `src/lib/sheet-normalize.ts` and the `AlumnaProfile` type only ever carry public fields, and a row needs the right consent (see "How sheet updates reach the website"). Private data never reaches the repo or the site. | The published CSV link still serves the whole tab, so it must be kept secret (a public-only tab is safer). |
| **Google Form, not a web form on the site** | A form on a static site needs a backend to receive it, plus spam protection, photo upload, consent capture and secure storage of private details. The Form already does all of that, and its answers land in the sheet. A custom form would add risk and upkeep for no gain. | Visitors leave the site to submit. |
| **Submissions are reviewed before they publish** | New entries land in the sheet only. Nothing appears on the public site until the entry has the required consent and the next rebuild runs. | A person has to review entries. |
| **Profile photos are saved in the repo** | Hotlinking Google Drive images is unreliable and often fails, leaving initials. The build downloads each photo once into `public/photos/`. | The repo is public, so photos are public (they are already shown on the site). Photos must be viewable by link in Drive. |
| **Rebuild on push, daily, and by button** | Sheet edits don't change the repo, so they can't trigger a build on their own. The daily schedule and the manual button cover that. | No instant publish on every sheet edit. |
| **Failed builds don't deploy** | If the download fails or yields no profiles, the build stops and the last good site stays up. | A broken link or secret means data goes stale until fixed. |
| **Every route is prerendered** | Home, directory and each profile are real HTML files, so they load fast and work for search engines and link previews. | Page count grows with the number of alumnae. |
| **`SITE_BASE=/wob/` while on github.io** | A project page lives under `/wob/`, which breaks root-relative links. The setting is temporary and is removed once womenofbuet.com is live at the root. | Remember to remove it (see the domain steps). |

**Why not a live backend?** A server (for example Cloudflare Workers) could read the sheet live and accept form submissions. It would also need hosting, secrets and monitoring. For a directory that changes a few times a month, a daily static rebuild is simpler and cheaper to run.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
