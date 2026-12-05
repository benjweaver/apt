// Draws a package's header and Featured banner from its own icon: the icon on
// its tile's colors, with a soft glow in its accent color. Sileo shows the
// header at the top of the package's depiction and the banner on the repo's
// Featured page, where it writes the package's name over the bottom left.
//
//   node scripts/make-package-art.mjs <package id> <icon.png> <top> <bottom> <accent>
//
// <icon.png> is the package's largest icon, <top> and <bottom> the colors its
// tile shades between, and <accent> its main color, each as #rrggbb. It writes
// public/art/<package id>/header.png and banner.png; list them as "header" and
// "banner" in packages/<package id>/package.json. The images are committed, so
// Cloudflare's build doesn't run this.
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const [id, iconPath, top, bottom, accent] = process.argv.slice(2)
const hex = /^#[0-9a-f]{6}$/i
if (!id || !iconPath || ![top, bottom, accent].every((c) => hex.test(c ?? ''))) {
  console.error(
    'Usage: node scripts/make-package-art.mjs <package id> <icon.png> <#top> <#bottom> <#accent>',
  )
  process.exit(1)
}

const out = new URL(`../public/art/${id}/`, import.meta.url)
await mkdir(out, { recursive: true })

/** The background: the tile's shading, with the accent glowing behind the
 * icon. `cx` and `cy` place the icon, as fractions of the width and height. */
const background = (width, height, cx, cy, glow) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    <linearGradient id="tile" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/>
      <stop offset="1" stop-color="${bottom}"/>
    </linearGradient>
    <radialGradient id="glow" cx="${cx}" cy="${cy}" r="${glow}" gradientUnits="objectBoundingBox">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.34"/>
      <stop offset="0.2" stop-color="${accent}" stop-opacity="0.24"/>
      <stop offset="0.4" stop-color="${accent}" stop-opacity="0.13"/>
      <stop offset="0.6" stop-color="${accent}" stop-opacity="0.055"/>
      <stop offset="0.8" stop-color="${accent}" stop-opacity="0.015"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#tile)"/>
  <rect width="100%" height="100%" fill="url(#glow)"/>
</svg>`)

/** The icon at `size` pixels, with a shadow so its tile reads against the
 * background of the same colors. */
async function iconWithShadow(size) {
  const pad = Math.round(size * 0.25)
  const icon = await sharp(iconPath).resize(size, size).png().toBuffer()
  const alpha = await sharp(icon).extractChannel('alpha').toBuffer()
  const shadow = await sharp({
    create: { width: size, height: size, channels: 3, background: '#000000' },
  })
    .joinChannel(alpha)
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#00000000' })
    .blur(size * 0.06)
    .linear(0.55, 0)
    .png()
    .toBuffer()
  return sharp(shadow)
    .composite([{ input: icon, top: pad - Math.round(size * 0.02), left: pad }])
    .png()
    .toBuffer()
}

async function draw(file, width, height, { cx, cy, size, glow }) {
  const icon = await iconWithShadow(size)
  const { width: w, height: h } = await sharp(icon).metadata()
  // A faint grain over the glow, so its gradient doesn't show bands.
  const grain = await sharp({
    create: {
      width,
      height,
      channels: 3,
      background: '#808080',
      noise: { type: 'gaussian', mean: 128, sigma: 40 },
    },
  })
    .ensureAlpha(0.14)
    .png()
    .toBuffer()
  await sharp(background(width, height, cx, cy, glow))
    .composite([
      { input: grain, blend: 'overlay' },
      {
        input: icon,
        left: Math.round(width * cx - w / 2),
        top: Math.round(height * cy - h / 2),
      },
    ])
    .png({ compressionLevel: 9 })
    .toFile(new URL(file, out).pathname)
  console.log(`Wrote public/art/${id}/${file} (${width}×${height})`)
}

// The header sits under Sileo's navigation bar, so the icon is a little below
// the middle. The banner leaves its bottom left to the package's name.
await draw('header.png', 1290, 806, { cx: 0.5, cy: 0.56, size: 300, glow: 0.55 })
await draw('banner.png', 789, 444, { cx: 0.72, cy: 0.42, size: 220, glow: 0.6 })
