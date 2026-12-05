// Renders the scene behind benjweaver.dev's project pages (the sky, the
// mountains and the lake, and the forest) into images for this repository:
// day and night backdrops for the pages here, and the header image Sileo shows
// at the top of each depiction. It captures the site's own drawing, so the
// two stay one place, and it draws the clear-weather scene with the moon the
// site shows when its Worker hasn't set one.
//
// Run it after the scene changes on the site, from this repository's folder,
// with a built copy of the site (`npm run build` there) and Chrome or Chromium:
//
//   node scripts/make-scenery.mjs <path to benjweaver.dev>/dist
//
// CHROME_PATH picks the browser; otherwise the usual macOS and Linux places are
// tried. The images are committed, so Cloudflare's build doesn't run this.
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join, normalize, resolve, sep } from 'node:path'

const dist = process.argv[2] && resolve(process.argv[2])
if (!dist || !existsSync(join(dist, 'index.html'))) {
  console.error('Usage: node scripts/make-scenery.mjs <path to a built benjweaver.dev dist/>')
  process.exit(1)
}
const out = new URL('../public/scenery/', import.meta.url)
// A project page's scene is the shorter one, without the truck at the camp.
const page = '/projects/native-3d-touch'

const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((path) => path && existsSync(path))
if (!chrome) throw new Error('No Chrome or Chromium found; set CHROME_PATH')

// Serve the built site, hiding everything but the scene's backdrop.
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
}
const hide = `<style>
  .scene > :not(.backdrop), body > :not(.scene):not(:has(.scene)), main, footer { visibility: hidden !important; }
  * { animation-play-state: paused !important; transition: none !important; }
</style>`
const server = createServer(async (request, response) => {
  let path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname))
  if (!extname(path)) path = path === sep ? '/index.html' : `${path}.html`
  const file = join(dist, path)
  if (!file.startsWith(dist + sep) || !existsSync(file)) {
    response.writeHead(404).end()
    return
  }
  let body = await readFile(file)
  if (extname(file) === '.html')
    body = Buffer.from(String(body).replace('</head>', `${hide}</head>`))
  response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' })
  response.end(body)
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
const origin = `http://127.0.0.1:${server.address().port}`

const profile = mkdtempSync(join(tmpdir(), 'scenery-'))
const browser = spawn(
  chrome,
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--hide-scrollbars',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
)
const endpoint = await new Promise((done, fail) => {
  let log = ''
  browser.stderr.on('data', (chunk) => {
    log += chunk
    const match = /DevTools listening on (ws:\/\/\S+)/.exec(log)
    if (match) done(match[1])
  })
  browser.on('exit', () => fail(new Error(`Chrome exited:\n${log}`)))
})

// The Chrome DevTools Protocol, over the browser's WebSocket.
const socket = new WebSocket(endpoint)
await new Promise((done) => socket.addEventListener('open', done, { once: true }))
let nextId = 0
const pending = new Map()
const listeners = []
socket.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data)
  if (message.id && pending.has(message.id)) {
    const { done, fail } = pending.get(message.id)
    pending.delete(message.id)
    if (message.error) fail(new Error(message.error.message))
    else done(message.result)
  } else listeners.forEach((listen) => listen(message))
})
const send = (method, params = {}, sessionId) =>
  new Promise((done, fail) => {
    const id = ++nextId
    pending.set(id, { done, fail })
    socket.send(JSON.stringify({ id, method, params, sessionId }))
  })

const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
const cdp = (method, params) => send(method, params, sessionId)
await cdp('Page.enable')

/** One capture of the backdrop: its colour scheme, the window's width in CSS
 * pixels, the pixel ratio, the image format, and optionally a width-to-height
 * ratio to crop it to from the bottom. */
async function capture({ scheme, width, scale, format, quality, aspect }) {
  await cdp('Emulation.setDeviceMetricsOverride', {
    width,
    height: 900,
    deviceScaleFactor: scale,
    mobile: false,
  })
  await cdp('Emulation.setEmulatedMedia', {
    features: [
      { name: 'prefers-color-scheme', value: scheme },
      { name: 'prefers-reduced-motion', value: 'reduce' },
    ],
  })
  const loaded = new Promise((done) =>
    listeners.push(function listen(message) {
      if (message.method === 'Page.loadEventFired') {
        listeners.splice(listeners.indexOf(listen), 1)
        done()
      }
    }),
  )
  await cdp('Page.navigate', { url: origin + page })
  await loaded
  const { result } = await cdp('Runtime.evaluate', {
    expression: `document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 400))).then(() => {
      const box = document.querySelector('.scene > .backdrop').getBoundingClientRect()
      return JSON.stringify({ x: box.left, y: box.top + scrollY, width: box.width, height: box.height })
    })`,
    awaitPromise: true,
  })
  const box = JSON.parse(result.value)
  // A wider shape keeps the bottom of the scene, the mountains and the forest.
  const height = aspect ? Math.min(box.height, box.width / aspect) : box.height
  const clip = { ...box, y: box.y + box.height - height, height, scale: 1 }
  const { data } = await cdp('Page.captureScreenshot', {
    format,
    quality,
    clip,
    captureBeyondViewport: true,
  })
  return { data: Buffer.from(data, 'base64'), clip }
}

await mkdir(out, { recursive: true })
const shots = [
  // Behind the pages here: day in light mode, night in dark mode.
  { file: 'day.webp', scheme: 'light', width: 1600, scale: 1, format: 'webp', quality: 82 },
  { file: 'night.webp', scheme: 'dark', width: 1600, scale: 1, format: 'webp', quality: 82 },
  // Sileo's header image at the top of a depiction, and the banner on the
  // repo's Featured page: the night scene, at a phone's width.
  {
    file: 'header.jpg',
    scheme: 'dark',
    width: 430,
    scale: 3,
    format: 'jpeg',
    quality: 85,
    aspect: 1.6,
  },
  {
    file: 'banner.jpg',
    scheme: 'dark',
    width: 430,
    scale: 2,
    format: 'jpeg',
    quality: 85,
    aspect: 263 / 148,
  },
]
try {
  for (const { file, ...options } of shots) {
    const { data, clip } = await capture(options)
    await writeFile(new URL(file, out), data)
    console.log(
      `Wrote public/scenery/${file} (${Math.round(clip.width)}×${Math.round(clip.height)} CSS px, ${Math.round(data.length / 1024)} KB)`,
    )
  }
} finally {
  socket.close()
  const exited = new Promise((done) => browser.once('exit', done))
  browser.kill()
  await exited
  server.close()
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
