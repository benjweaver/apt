// The repository's pages, drawn to match benjweaver.dev: the landing page, a
// web depiction for each package (Cydia, Zebra, and the browser), and a native
// depiction for Sileo (and Zebra, which reads the same format). Everything here
// is built from each package's control fields and its packages/<id>/ folder.

export const base = 'https://apt.benjweaver.dev'
export const site = 'https://benjweaver.dev'

const escape = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

// The site's icons (src/components/Icon.astro there), drawn inline.
const paths = {
  github:
    'M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z',
  arrow: 'M7 17 17 7M9 7h8v8',
  back: 'M19 12H5m6 6-6-6 6-6',
  download: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
}
const icon = (name) => {
  const filled = name === 'github'
  return `<svg class="icon" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false" fill="${filled ? 'currentColor' : 'none'}" stroke="${filled ? 'none' : 'currentColor'}"${filled ? '' : ' stroke-width="2"'} stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"></path></svg>`
}

/** One line of Markdown: **bold**, `code`, and links. */
function markdownInline(s) {
  return escape(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
}

/** Markdown as the changelogs and descriptions use it: ### headings,
 * paragraphs, "- " lists with wrapped lines, **bold**, `code`, and links. */
export function markdown(text) {
  const inline = markdownInline
  const html = []
  let list = null
  let paragraph = null
  const flush = () => {
    if (paragraph) html.push(`<p>${inline(paragraph.join(' '))}</p>`)
    if (list) html.push(`<ul>${list.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`)
    paragraph = list = null
  }
  for (const line of text.split('\n')) {
    const heading = /^(#{2,4})\s+(.*)$/.exec(line)
    if (heading) {
      flush()
      html.push(`<h4>${inline(heading[2])}</h4>`)
    } else if (/^- /.test(line)) {
      if (paragraph) flush()
      list ??= []
      list.push(line.slice(2))
    } else if (/^\s+\S/.test(line) && list) {
      list[list.length - 1] += ` ${line.trim()}`
    } else if (line.trim() === '') {
      flush()
    } else {
      if (list) flush()
      paragraph ??= []
      paragraph.push(line.trim())
    }
  }
  flush()
  return html.join('\n')
}

/** The changelog split into versions: [{ version, date, body }], newest first. */
export function changelogEntries(text) {
  return text
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const [title, ...rest] = part.split('\n')
      const [version, date] = title.split(' - ')
      return { version: version.trim(), date: date?.trim(), body: rest.join('\n').trim() }
    })
}

// Colors from benjweaver.dev's global.css; each text color there passes 4.5:1
// against both its background and surface.
const css = `
:root {
  color-scheme: light dark;
  --bg: #e3ebe5; --surface: #f3f7f4; --text: #14231b; --muted: #4a5c52;
  --border: #b7c8bc; --accent: #1f6b45; --accent-soft: #d0e0d5;
  --shadow: 0 1px 2px rgb(20 35 27 / 6%), 0 10px 28px rgb(20 35 27 / 7%);
  --font: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  --mono: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0e1813; --surface: #15211a; --text: #e8efe4; --muted: #9fb0a5;
    --border: #26362d; --accent: #86c79a; --accent-soft: #1a2e22;
    --shadow: 0 1px 2px rgb(0 0 0 / 30%), 0 10px 28px rgb(0 0 0 / 28%);
  }
}
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; background: var(--bg); }
body { margin: 0; background: var(--bg); color: var(--text); font: 1.0625rem/1.6 var(--font); -webkit-font-smoothing: antialiased; }
.scene > *, main, footer { width: 100%; max-width: 44rem; margin-inline: auto; padding-inline: 1.25rem; }
h1, h2, h3, h4 { line-height: 1.15; text-wrap: balance; }
p { text-wrap: pretty; }
a { color: var(--accent); text-underline-offset: 0.18em; text-decoration-thickness: 1px; }
a:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 4px; }
code { font-family: var(--mono); font-size: 0.9em; }
.icon { flex: none; vertical-align: -0.125em; }
.scene { position: relative; isolation: isolate; padding: 1rem 0 clamp(9rem, 24vw, 15rem); background: url(/scenery/day.webp) center bottom / cover no-repeat; }
.scene::after { content: ''; position: absolute; inset: auto 0 0; z-index: -1; height: 3rem; background: linear-gradient(to bottom, transparent, var(--bg)); }
@media (prefers-color-scheme: dark) { .scene { background-image: url(/scenery/night.webp); } }
.scene + main > :first-child { margin-top: 0; }
/* A package's own header art, as Sileo shows it at the top of the depiction. */
.banner { aspect-ratio: 1290 / 806; max-height: 22rem; width: 100%; background: #1c1c1e center / cover no-repeat; }
.banner .top { width: 100%; max-width: 44rem; margin-inline: auto; padding: 1rem 1.25rem 0; }
.banner .top a { color: #e8efe4; }
.banner .top a:hover { color: #ffffff; }
.hero { width: 100%; max-width: 44rem; margin-inline: auto; padding-inline: 1.25rem; }
.top { display: block; }
.top a { display: inline-flex; align-items: center; gap: 0.4rem; min-height: 44px; color: var(--muted); font-size: 0.9375rem; text-decoration: none; }
.top a:hover { color: var(--accent); }
header { display: grid; grid-template-columns: auto 1fr; gap: 1rem; align-items: center; margin: 1.25rem 0 1rem; }
header img { width: 64px; height: 64px; border-radius: 15px; background: var(--accent-soft); box-shadow: 0 0 0 1px var(--border); }
.eyebrow { margin: 0; color: var(--muted); font-size: 0.75rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; }
h1 { margin: 0.1rem 0 0; font-size: clamp(1.9rem, 6vw, 2.6rem); letter-spacing: -0.02em; }
.lede { margin: 0 0 1rem; color: var(--muted); font-size: 1.125rem; }
.actions { display: flex; flex-wrap: wrap; gap: 0 1.25rem; margin: 0 0 1rem; padding: 0; list-style: none; }
.actions a { display: inline-flex; align-items: center; gap: 0.45rem; min-height: 44px; color: var(--text); font-weight: 600; text-decoration: none; border-bottom: 1px solid transparent; }
.actions a:hover { color: var(--accent); border-bottom-color: var(--accent); }
.address { display: block; padding: 0.7rem 1rem; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow-wrap: anywhere; user-select: all; -webkit-user-select: all; }
h2 { margin: 2.5rem 0 0.5rem; padding-top: 1.25rem; border-top: 1px solid var(--border); color: var(--muted); font-size: 0.8125rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; }
.package { display: grid; grid-template-columns: auto 1fr; gap: 0.9rem 1rem; padding: 1.15rem 0; border-bottom: 1px solid var(--border); }
.package img { width: 40px; height: 40px; margin-top: 0.15rem; border-radius: 10px; background: var(--accent-soft); box-shadow: 0 0 0 1px var(--border); }
.package h3 { margin: 0; font-size: 1.125rem; }
.package h3 a { color: var(--text); text-decoration: none; }
.package h3 a:hover { color: var(--accent); }
.package .version { color: var(--muted); font-weight: 400; font-size: 0.9375rem; }
.package p { margin: 0.35rem 0 0; color: var(--muted); }
.links { display: flex; flex-wrap: wrap; gap: 0 1.25rem; margin: 0.25rem 0 0; padding: 0; list-style: none; font-size: 0.9375rem; }
.links a { display: inline-flex; align-items: center; gap: 0.35rem; min-height: 44px; }
.prose ul { padding-left: 1.25rem; }
.prose li { margin: 0.35rem 0; }
.prose h4 { margin: 1.25rem 0 0.25rem; font-size: 1rem; }
.facts { display: grid; grid-template-columns: max-content 1fr; gap: 0.5rem 1.25rem; margin: 0; }
.facts dt { color: var(--muted); }
.facts dd { margin: 0; overflow-wrap: anywhere; }
.shots { display: flex; gap: 1rem; overflow-x: auto; padding-bottom: 0.5rem; }
.shots img { width: 200px; height: auto; border-radius: 18px; box-shadow: var(--shadow), 0 0 0 1px var(--border); }
details { border-bottom: 1px solid var(--border); padding: 0.75rem 0; }
summary { cursor: pointer; font-weight: 600; min-height: 44px; display: flex; align-items: center; }
summary .date { margin-left: 0.6rem; color: var(--muted); font-weight: 400; font-size: 0.9375rem; }
footer { margin-top: 3rem; padding-block: 1.5rem 2.5rem; border-top: 1px solid var(--border); color: var(--muted); font-size: 0.875rem; }
footer a { color: var(--muted); }
@media (prefers-reduced-motion: no-preference) { .actions a, .top a { transition: color 150ms ease, border-color 150ms ease; } }
`

const avatar = `<picture><source srcset="/avatar-dark.svg" media="(prefers-color-scheme: dark)"><img src="/avatar-light.svg" alt="Ben Weaver's logo"></picture>`

function layout({ title, description, hero, body, back, banner }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#e3ebe5" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0e1813" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/CydiaIcon.png">
<link rel="apple-touch-icon" href="/CydiaIcon.png">
<style>${css}</style>
</head>
<body>
${
  banner
    ? `<div class="banner" style="background-image: url('/${escape(banner)}')">
<nav class="top" aria-label="Back"><a href="${back.href}">${icon('back')}${escape(back.label)}</a></nav>
</div>
<div class="hero">
${hero}
</div>`
    : `<div class="scene">
<nav class="top" aria-label="Back"><a href="${back.href}">${icon('back')}${escape(back.label)}</a></nav>
<div>
${hero}
</div>
</div>`
}
<main>
${body}
</main>
<footer>
<p>Hosted by <a href="${site}">Ben Weaver</a>. The repo's own source is at <a href="https://github.com/benjweaver/apt">benjweaver/apt</a>.</p>
</footer>
</body>
</html>
`
}

// What a package may link to: its project page and its source, either optional,
// so a friend's package or one without public source fits too.
function packageLinks(info) {
  return [
    info.project && ['Project page', info.project],
    info.source && [/github\.com/.test(info.source) ? 'Source on GitHub' : 'Source', info.source],
  ].filter(Boolean)
}

function linkList(info, className) {
  const links = packageLinks(info)
  if (links.length === 0) return ''
  return `<ul class="${className}">${links
    .map(
      ([title, url]) =>
        `<li><a href="${escape(url)}">${icon(title.startsWith('Source on GitHub') ? 'github' : 'arrow')}${escape(title)}</a></li>`,
    )
    .join('')}</ul>`
}

function compatibilityLine(info) {
  const parts = [info.compatibility, info.devices].filter(Boolean)
  return parts.length ? `<p>${parts.map((p) => escape(p)).join('. ')}.</p>` : ''
}

/** The landing page: how to add the repository, and every package in it. */
export function landingPage(packages) {
  const cards = packages
    .map(
      ({ control, info }) => `<article class="package">
<img src="/${escape(info.icon)}" alt="" width="40" height="40">
<div>
<h3><a href="/depictions/${escape(control.Package)}">${escape(control.Name)}</a> <span class="version">${escape(control.Version)}</span></h3>
<p>${escape(info.summary)}</p>
${compatibilityLine(info)}
${linkList(info, 'links')}
</div>
</article>`,
    )
    .join('\n')
  return layout({
    title: "Ben Weaver's repo",
    description: 'A repo for jailbroken iOS devices, for Sileo, Zebra, and other package managers.',
    back: { href: site, label: 'Ben Weaver' },
    hero: `<header>
${avatar}
<div>
<p class="eyebrow">Package repository</p>
<h1>Ben Weaver's repo</h1>
</div>
</header>
<p class="lede">A repo for jailbroken iOS devices.</p>
<ul class="actions">
<li><a href="sileo://source/${base}/">${icon('download')}Add to Sileo</a></li>
<li><a href="zbra://sources/add/${base}/">${icon('download')}Add to Zebra</a></li>
<li><a href="${site}">${icon('arrow')}benjweaver.dev</a></li>
</ul>`,
    body: `<p>Or add this address in any APT-based package manager:</p>
<code class="address">${base}/</code>
<h2>Packages</h2>
${cards}`,
  })
}

// Package identifiers people know by another name, for the dependency list.
const knownNames = {
  mobilesubstrate: 'ElleKit or another tweak injector',
  preferenceloader: 'PreferenceLoader',
  'com.opa334.altlist': 'AltList',
}

/** The Depends field as people read it: names, without iOS version bounds. */
function dependencies(depends = '') {
  const names = depends
    .split(',')
    .map((d) => d.trim().split(/[\s(]/)[0])
    .filter((d) => d && d !== 'firmware')
  const list = [...new Set(names)].map((d) => knownNames[d] ?? d)
  if (list.length === 0) return 'Nothing else'
  if (list.length < 3) return list.join(' and ')
  return `${list.slice(0, -1).join(', ')}, and ${list.at(-1)}`
}

/** The facts shown under Details, in both depictions; empty ones are left out. */
function detailRows({ control, info, versions, changelog }) {
  const size = Number(control['Installed-Size'])
  return [
    ['Version', control.Version],
    ['Released', changelog.find((entry) => entry.version === control.Version)?.date],
    ['Compatible', info.compatibility],
    ['Devices', info.devices],
    ['Tested on', info.tested],
    ['Needs', dependencies(control.Depends)],
    ['Developer', control.Author],
    ['Size', size ? `${size.toLocaleString('en-US')} KB installed` : undefined],
    ['Identifier', control.Package],
    ['Versions here', versions.join(', ')],
  ].filter(([, value]) => value)
}

/** A package's web depiction, for Cydia, Zebra, and browsers. */
export function depictionPage({ control, info, versions, changelog }) {
  const facts = detailRows({ control, info, versions, changelog })
  const list = (items) =>
    `<ul>${items.map((item) => `<li>${markdownInline(item)}</li>`).join('')}</ul>`
  const shots = info.screenshots?.length
    ? `<h2>Screenshots</h2>
<div class="shots">${info.screenshots.map((s) => `<img src="/${escape(s.file)}" alt="${escape(s.alt)}" loading="lazy">`).join('')}</div>`
    : ''
  const changes = changelog
    .map(
      (entry, i) => `<details${i === 0 ? ' open' : ''}>
<summary>${escape(entry.version)}${entry.date ? `<span class="date">${escape(entry.date)}</span>` : ''}</summary>
<div class="prose">${markdown(entry.body)}</div>
</details>`,
    )
    .join('\n')
  return layout({
    title: `${control.Name} · Ben Weaver's repo`,
    description: info.summary,
    back: { href: '/', label: "Ben Weaver's repo" },
    banner: info.header,
    hero: `<header>
<img src="/${escape(info.icon)}" alt="" width="64" height="64">
<div>
<p class="eyebrow">${escape(control.Section ?? 'Package')}</p>
<h1>${escape(control.Name)}</h1>
</div>
</header>
<p class="lede">${escape(info.summary)}</p>
${linkList(info, 'actions')}`,
    body: `${info.description ? `<div class="prose">${markdown(info.description)}</div>` : ''}
${shots}
${info.limitations?.length ? `<h2>What it can't do</h2>\n<div class="prose">${list(info.limitations)}</div>` : ''}
${info.knownIssues?.length ? `<h2>Known issues</h2>\n<div class="prose">${list(info.knownIssues)}</div>` : ''}
<h2>Details</h2>
<dl class="facts">${facts
      .filter(([, v]) => v)
      .map(([k, v]) => `<dt>${escape(k)}</dt><dd>${escape(v)}</dd>`)
      .join('')}</dl>
${changes ? `<h2>Changelog</h2>\n${changes}` : ''}`,
  })
}

/** A package's native depiction, in the format Sileo and Zebra read. */
export function sileoDepiction({ control, info, versions, changelog }) {
  const row = (title, text) => (text ? [{ class: 'DepictionTableTextView', title, text }] : [])
  const section = (title, items) =>
    items?.length
      ? [
          { class: 'DepictionHeaderView', title, useBottomMargin: false },
          {
            class: 'DepictionMarkdownView',
            markdown: items.map((item) => `- ${item}`).join('\n'),
            useSpacing: true,
          },
          { class: 'DepictionSeparatorView' },
        ]
      : []
  const button = (title, url) => ({
    class: 'DepictionTableButtonView',
    title,
    action: url,
    openExternal: true,
  })
  const details = [
    ...(info.description
      ? [
          { class: 'DepictionMarkdownView', markdown: info.description, useSpacing: true },
          { class: 'DepictionSeparatorView' },
        ]
      : []),
    ...(info.screenshots?.length
      ? [
          {
            class: 'DepictionScreenshotsView',
            itemCornerRadius: 12,
            itemSize: '{160, 346}',
            screenshots: info.screenshots.map((s) => ({
              url: `${base}/${s.file}`,
              accessibilityText: s.alt,
            })),
          },
          { class: 'DepictionSeparatorView' },
        ]
      : []),
    ...section("What it can't do", info.limitations),
    ...section('Known issues', info.knownIssues),
    { class: 'DepictionHeaderView', title: 'Details', useBottomMargin: true },
    ...detailRows({ control, info, versions, changelog }).flatMap(([title, text]) =>
      row(title, text),
    ),
    { class: 'DepictionSeparatorView' },
    ...packageLinks(info).map(([title, url]) => button(title, url)),
    ...(info.issues ? [button('Report an issue', info.issues)] : []),
    button("Ben Weaver's repo", `${base}/`),
  ]
  const changes = changelog.flatMap((entry) => [
    {
      class: 'DepictionHeaderView',
      title: entry.date ? `${entry.version} · ${entry.date}` : entry.version,
      useBottomMargin: false,
    },
    { class: 'DepictionMarkdownView', markdown: entry.body, useSpacing: true },
    { class: 'DepictionSeparatorView' },
  ])
  return {
    minVersion: '0.1',
    class: 'DepictionTabView',
    ...(info.header ? { headerImage: `${base}/${info.header}` } : {}),
    tintColor: info.tint,
    tabs: [
      { tabname: 'Details', class: 'DepictionStackView', views: details },
      ...(changes.length
        ? [{ tabname: 'Changelog', class: 'DepictionStackView', views: changes }]
        : []),
    ],
  }
}
