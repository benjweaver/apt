# apt.benjweaver.dev

A package repository for jailbroken iOS devices, at <https://apt.benjweaver.dev/>.
Add that address to Sileo, Zebra, or another APT-based package manager on a
jailbroken iPhone, or open the page on the phone for one-tap links.

It's a flat repository (`deb https://apt.benjweaver.dev/ ./`) served as static
files by a Cloudflare Worker. The index isn't signed with a GPG key, so APT on a
desktop needs `[trusted=yes]`; Sileo and Zebra accept unsigned repositories.

## Packages

| Package                        | Source                                                             |
| ------------------------------ | ------------------------------------------------------------------ |
| `dev.benjweaver.native3dtouch` | [restore-3d-touch](https://github.com/benjweaver/restore-3d-touch) |

## Adding a release

1. Copy the released `.deb` into `debs/`, exactly as attached to the GitHub
   release, and keep earlier versions there so people can downgrade.
2. Copy the release's section from the project's `CHANGELOG.md` into
   `packages/<package id>/changelog.md`, and update `package.json` there if
   what the package does or supports changed.
3. `npm run build`, then check `dist/Packages` and the package's depiction.
4. Commit and push to main. Cloudflare Workers Builds runs `npm run build`,
   then `npx wrangler deploy`; other branches get a preview build.

For Native 3D Touch, `scripts/publish-apt.sh vX.Y.Z` in restore-3d-touch does
steps 1, 2, and 4 for a tagged release.

A new package also needs `packages/<package id>/package.json` (a summary, an
icon, and a tint are required; a header, a banner, description,
compatibility, devices, testing, limitations, known issues, project, source,
and issue links, and screenshots are optional, so a friend's package
or one without public source fits too), its icon in `public/icons/`, and any screenshots in
`public/screenshots/`. The build fails if a package has no folder.

## What it builds

Needs Node 24 or later. `npm run build` writes `dist/`:

- `Packages` (plain, gzip, and zstd) and `Release` with each index's hashes.
  Control fields come from each `.deb`; the build adds `Icon`, `Depiction`, and
  `SileoDepiction`, and leaves out `License`.
- The landing page, drawn to match benjweaver.dev, with Add to Sileo and Add to
  Zebra links and every package, linked to its project page.
- For each package, a web depiction at `depictions/<id>/` (for Cydia, Zebra, and
  browsers) and a native depiction at `depictions/<id>/sileo.json` (for Sileo and
  Zebra), both with details, screenshots, and the changelog.

It also writes `sileo-featured.json`, the banners on the repo's Featured page in
Sileo.

The landing page has the scene from benjweaver.dev behind its header, captured
from the site itself into `public/scenery/` by `scripts/make-scenery.mjs`; run
it with a built copy of the site after the scene changes there. A package's
depictions, on the web and in Sileo, use the package's own art instead: its
header and banner, drawn from its icon by `scripts/make-package-art.mjs` into
`public/art/<package id>/`. `npm run preview` serves the result through
Wrangler, with the headers in `public/_headers`.
