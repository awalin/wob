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

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
