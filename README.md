# apt.benjweaver.dev

The package repository for my jailbreak tweaks, at <https://apt.benjweaver.dev/>.
Add that address to Sileo, Zebra, or another APT-based package manager on a
jailbroken iPhone, or open the page on the phone for one-tap links.

It's a flat repository (`deb https://apt.benjweaver.dev/ ./`) served as static
files by a Cloudflare Worker. The index isn't signed with a GPG key, so APT on a
desktop needs `[trusted=yes]`; Sileo and Zebra accept unsigned repositories.

## Packages

| Package                     | Source                                                             |
| --------------------------- | ------------------------------------------------------------------ |
| `org.restore3dtouch.native` | [restore-3d-touch](https://github.com/benjweaver/restore-3d-touch) |

## Adding a release

1. Copy the released `.deb` into `debs/`, exactly as attached to the GitHub
   release, and keep earlier versions there so people can downgrade.
2. For a new package, add its icon and depiction page to `packages.json`.
3. `npm run build`, then check `dist/Packages`.
4. Commit and push to main. Cloudflare runs `npm run build` and
   `npx wrangler deploy`.

## Working on it

Needs Node 24 or later. `npm run build` writes `dist/`: the landing page,
`Packages` (plain, gzip, and zstd), `Release` with each index's hashes, and the
packages themselves. Control fields come from each `.deb`; nothing in the index
is written by hand. `npm run preview` serves the result through Wrangler, with
the headers in `public/_headers`.
