# kubetower-site

The kubetower website: a static [Astro](https://astro.build) site, styled with
Tailwind CSS v4, published to GitHub Pages.

## Running it

```bash
npm install
npm run dev      # http://localhost:4321/
npm run check    # astro check — types, and every component's props
npm run build    # static output in dist/
npm run preview  # serve dist/ exactly as it will be served
npm run check:release  # is the site behind the console's newest release?
npm run build:demo -- <console clone> <tag>  # rebuild the live demo
```

Node 22.22 or newer.

## How it is laid out

```
src/
├── components/
│   ├── home/        the landing page's sections
│   ├── mdx/         the components MDX prose is rendered with
│   ├── ui/          the pieces used everywhere: cards, buttons, command rows
│   ├── Header · Footer · Logo · Icon
├── config/          all copy and all switches, no markup
├── content/docs/    the documentation, in MDX
├── layouts/         Base · Page · Docs
├── lib/             path helpers, the toast, the docs ordering
├── pages/           routes
└── styles/          the theme
```

**Copy lives in `src/config/`, not in markup.** A sentence that appears in two
components is a sentence the two will eventually disagree about, so the
landing page's wording, the platform list and the install methods are data.

**Colours live in `src/styles/global.css`.** The palette is declared once as
Tailwind v4 theme tokens — `bg-surface-container-high`, `text-on-surface-variant`
and the rest are generated from it. Nothing downstream should contain a hex
value.

## Following a release

The site describes one release of the console, named in `src/config/release.ts`.
`npm run check:release` compares it, the first row of What's new and the list of
extras with the newest release on GitHub: 0 is up to date, 1 is behind (it says
what differs), 2 is "could not tell".

`.github/workflows/release-check.yml` runs it every day, and on demand. Behind, it
keeps one open issue up to date and closes it once the site has caught up; when it
cannot tell, the run fails and no issue is touched.

When the console releases:

1. set `release.version`, and add the release at the top of `whatsNew` in
   `src/config/landing.ts`;
2. redraw each extra's capture from that tag (`pnpm shots:extras` in
   thonicdev/kubetower, `deviceScaleFactor: 2`) into
   `src/assets/extras/<id>.png`;
3. for a new extra, add one entry to `src/config/extras.ts` and its page to
   `src/config/extra-pages.ts`; the build fails without the page;
4. rebuild the live demo from that tag (below).

The download page is built with the files of `release.version`, then asks GitHub
for the newest release, its files and their sizes in the visitor's browser.

## The live demo

`public/demo/` is the real console, built from a release's tag, on an invented
cluster. It is read-only, answers every read inside the page and sends no
request anywhere: its Content-Security-Policy refuses them. It is built, never
edited by hand. Its sources are in `scripts/demo/`.

```bash
git -C ../kubetower fetch --tags
npm run build:demo -- ../kubetower 0.11.1
```

The command builds a throwaway copy of the tag, runs the consistency tests of the
invented cluster, writes `public/demo/` and refuses a private address or a home
path in it. It needs Node, Python 3 and git, and installs the console's own
packages in that copy. The result is 63 files, 2.9 MB, about 1 MB more in the
repository at each rebuild. Then, in a browser, with Playwright installed somewhere:

```bash
npm run build && npm run preview &
export PLAYWRIGHT=<a file beside node_modules/@playwright/test>
node scripts/demo/act.mjs http://localhost:4321/demo/                  # uses it
BROWSER=firefox node scripts/demo/act.mjs http://localhost:4321/demo/
node scripts/demo/walk.mjs http://localhost:4321/demo/ /tmp/demo-shots # opens its pages at 390 and 1280 px
```

Both fail on a read the demo has no answer for, which is what a new release
usually brings: the answer goes in `scripts/demo/`, drawn from `world.ts`, so
that every page tells the same story. All the data is invented; nothing is
recorded from a cluster.

Its addresses follow a `#`, and its files are relative, so it works under any
base path and a deep address can be reloaded.

The demo is a build of the console: AGPL-3.0-only, with `LICENSE.txt` and
`THIRD_PARTY_NOTICES.txt` beside it. Its badge links to them, to `scripts/demo/`
and to the console's source at that tag.

`scripts/demo/LICENSE` (AGPL-3.0) covers the demo only, not the rest of this site.

## Links and the base path

The site is served from the root of a domain. Astro rewrites neither `href` in
markup nor `href` in markdown, so **every internal link goes through a helper**:

- in components, `withBase()` from `src/lib/paths.ts`;
- in MDX prose, automatically — `src/components/mdx` maps markdown's `a` to a
  component that calls the same helper.

A raw `href="/docs"` in a component works today and breaks the moment the site
moves under a sub-path. That is the one mistake this arrangement exists to
prevent.

**Serving it somewhere else** is two repository variables (Settings → Secrets
and variables → Actions → Variables), no code change. To publish at the GitHub
Pages project URL rather than the domain:

```
SITE_URL   https://thonicdev.github.io
BASE_PATH  /kubetower-site
```

The same pair works locally: `BASE_PATH=/kubetower-site npm run dev`.

## Deployment

`.github/workflows/deploy.yml` builds and publishes on every push to `main`. It
needs **Settings → Pages → Source: GitHub Actions**; without it the deploy step
fails rather than silently doing nothing.

It also needs the **custom domain set under Settings → Pages**, because the
build defaults to a root base path. Until that is configured, the site at
`https://thonicdev.github.io/kubetower-site/` will load its stylesheet from the
wrong place and every link will point one level too high — set the two
variables above to publish there instead.

`.github/workflows/ci.yml` type-checks and builds every pull request.

## Adding a documentation page

Drop an `.mdx` file in `src/content/docs/`:

```mdx
---
title: Page title
description: One sentence, used under the heading and as the meta description.
order: 4
---
```

It appears in the sidebar in `order`, and in the previous/next links, with no
route to register. Components can be imported into the prose; `~/` resolves to
`src/`.

## Third-party requests

Fonts are self-hosted through Fontsource and icons are inlined as SVG at build
time, so no asset is fetched from anywhere else.

**The only requests that leave a page go to `api.github.com`**: the header's star
count on every page, and the latest release and chart version on the download
page. The visitor's browser reads them, so they stay current between deploys. The
star count is cached in `sessionStorage` for an hour — the anonymous API allows
60 requests an hour per address — and the button degrades to a plain link to the
repository when the API cannot answer, which is what happens while the repository
is private.
