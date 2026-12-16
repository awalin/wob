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

**Update the alumnae data.** The full sheet has private contact columns, so it is never committed. Only public fields are.

```sh
# 1. Export the full Google Sheet as CSV to data/private/alumnae.csv (gitignored)
# 2. Generate the public data and download profile photos
npm run data
# 3. Commit the public output only
git add src/data/alumnae.json public/photos
git commit -m "Update alumnae data"
```

**Build locally.**

```sh
npm install
npm run build                 # output: .output/public
SITE_BASE=/wob/ npm run build # same, for the github.io/wob/ address
npx serve .output/public      # preview (do not use `npm run preview`)
```

**Publish.** Every push to `main` builds and deploys through `.github/workflows/deploy.yml`.

```sh
git -c credential.helper= -c "credential.helper=!gh auth git-credential" push origin main
gh run watch
```

`SITE_BASE=/wob/` is set in the workflow while the site is served at `inspiringbuetalumnae.github.io/wob/`. Remove it once womenofbuet.com points at GitHub Pages (four `A` records for `@` to `185.199.108.153`, `.109.153`, `.110.153`, `.111.153`, and a `www` CNAME to `inspiringbuetalumnae.github.io`).

## Submitting new entries

"Submit a profile" buttons (header, home page, footer) open the Google Form that feeds the sheet. The form URL is `SUBMIT_FORM_URL` in `src/lib/site.ts`. Submissions land in the sheet only; they appear on the website after you tick consent, re-export and redeploy (see below).

## How sheet updates reach the website

The site does not read the Google Sheet live. Changes in the sheet appear on the website only after you re-export and republish:

1. Edit the Google Sheet as usual. New rows need the "consent to publication" box ticked; a later submission for the same person (same name and batch) replaces the earlier one.
2. Export the full sheet as CSV (File → Download → Comma-separated values) to `data/private/alumnae.csv`. This file is gitignored and must never be committed, because it holds private contact details.
3. Run `npm run data`. It keeps only the public rows and columns, rewrites `src/data/alumnae.json`, and downloads any new profile photos into `public/photos/`.
4. Commit and push:
   ```sh
   git add src/data/alumnae.json public/photos
   git commit -m "Update alumnae data"
   git -c credential.helper= -c "credential.helper=!gh auth git-credential" push origin main
   ```
5. GitHub Actions rebuilds and deploys automatically. The site updates in about a minute (`gh run watch` to follow it).

Photos need to be viewable by anyone with the link in Google Drive, or `npm run data` can't download them and the profile shows initials. Photos already saved are not re-downloaded. To replace one, delete its file in `public/photos/` and run `npm run data` again.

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

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
