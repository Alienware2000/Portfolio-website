import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import process from 'node:process'

// Serves llms.txt, resume.md and resume.json generated from src/data/profile.js,
// and puts a plain-HTML copy of the profile plus schema.org data into index.html,
// so AI agents and crawlers can read everything without running JavaScript.
function renderCasePage(base, m) {
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const url = `https://davidantwi.vercel.app/work/${m.slug}`
  const html = base
    .replace(/<title>.*?<\/title>/, `<title>${esc(m.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(m.description)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace('<meta property="og:type" content="website" />', '<meta property="og:type" content="article" />')
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(m.title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(m.description)}`)
    // The page's readable copy is this case study, not the home profile
    .replace(/<div id="static-profile">[\s\S]*?<\/div>/, `<div id="static-profile" data-project>\n${m.html}\n</div>`)
    .replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">${JSON.stringify(m.jsonLd)}</script>`,
    )
    .replace(
      '<link rel="alternate" type="text/markdown" href="/resume.md"',
      `<link rel="alternate" type="text/markdown" href="/work/${m.slug}.md"`,
    )
    .replace(
      'href="/work/' + m.slug + '.md" title="Full profile (Markdown)"',
      'href="/work/' + m.slug + '.md" title="Project write-up (Markdown)"',
    )
  return html
    .replace(/(<meta property="og:image" content=")[^"]*/, `$1${m.image}`)
    .replace(/(<meta name="twitter:image" content=")[^"]*/, `$1${m.image}`)
    .replace(/(image:alt" content=")[^"]*/g, () => `image:alt" content="${esc(m.title)}. ${esc(m.description)}`)
}

// Give crawlers a new image URL whenever its pixels change. Keep the original
// file available for previously shared links and local card generation.
async function versionCard(dir, slug, html) {
  const card = `og/${slug}.jpg`
  const image = await readFile(resolve(dir, card))
  const version = createHash('sha256').update(image).digest('hex').slice(0, 12)
  const path = `og/${slug}-${version}.jpg`
  await writeFile(resolve(dir, path), image)
  return html.replaceAll('/' + card, '/' + path)
}

function agentReadable() {
  // In dev, load through Vite so edits to profile.js show up without a restart
  const load = (server) =>
    server
      ? server.ssrLoadModule('/scripts/agent-files.mjs')
      : import(pathToFileURL(resolve(process.cwd(), 'scripts/agent-files.mjs')).href)
  return {
    name: 'agent-readable',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const name = req.url.split('?')[0].slice(1)
        const { FILES } = await load(server)
        if (!Object.hasOwn(FILES, name)) return next()
        const type = name.endsWith('.json')
          ? 'application/json'
          : name.endsWith('.xml')
            ? 'application/xml'
            : name.endsWith('.md')
              ? 'text/markdown; charset=utf-8'
              : 'text/plain; charset=utf-8'
        res.setHeader('Content-Type', type)
        res.end(FILES[name]())
      })
    },
    // Mirror the public /work/:slug rewrite for local preview and browser checks.
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        req.url = req.url.replace(/^\/work\/([\w-]+)(?=\?|$)/, '/work/$1/index.html')
        next()
      })
    },
    async generateBundle() {
      const { FILES } = await load()
      for (const [fileName, make] of Object.entries(FILES)) {
        this.emitFile({ type: 'asset', fileName, source: make() })
      }
    },
    // Each case study gets its own HTML file with its own title and share preview,
    // so a link pasted into Slack or iMessage shows that project, not the home page
    async writeBundle(options, bundle) {
      const { caseMeta } = await load()
      const dir = options.dir || 'dist'
      const base = await readFile(resolve(dir, 'index.html'), 'utf8')
      await writeFile(resolve(dir, 'index.html'), await versionCard(dir, 'home', base))
      // Request the viewer with the app on direct visits. Leave the homepage light.
      const reader = Object.values(bundle).find(
        (chunk) => chunk.type === 'chunk' && chunk.facadeModuleId?.endsWith('/components/CaseStudy.jsx'),
      )
      if (!reader) throw new Error('Missing project reader entry')
      const assets = [
        ...[reader.fileName, ...reader.imports.filter((file) => !bundle[file]?.isEntry)]
          .map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`),
        ...[...reader.viteMetadata.importedCss]
          .map((file) => `<link rel="preload" as="style" href="/${file}" crossorigin>`),
      ].join('\n    ')
      const article = base.replace('</head>', assets + '\n  </head>')
      for (const m of caseMeta()) {
        const html = await versionCard(dir, m.slug, renderCasePage(article, m))
        await mkdir(resolve(dir, 'work', m.slug), { recursive: true })
        await writeFile(resolve(dir, 'work', m.slug, 'index.html'), html)
      }
    },
    async transformIndexHtml(html, ctx) {
      const { toJsonLd, toStaticHtml, caseMeta } = await load(ctx.server)
      const person = toJsonLd()
      const tagline = person.description.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
      const base = html
        .replaceAll('__DAVID_TAGLINE__', () => tagline)
        .replace(
          '</head>',
          `  <script type="application/ld+json">${JSON.stringify(person)}</script>\n  </head>`,
        )
        .replace(
          '<div id="root"></div>',
          `<div id="root">\n<div id="static-profile">\n${toStaticHtml()}\n</div>\n</div>`,
        )
      const slug = ctx.server && ctx.originalUrl?.match(/^\/work\/([\w-]+)\/?(?:\?|$)/)?.[1]
      const project = slug && caseMeta().find((item) => item.slug === slug)
      return project ? renderCasePage(base, project) : base
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), agentReadable()],
  // The 3D engine only loads when the robot comes into view. Cache the
  // renderer and core independently from our frequently edited scene.
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core'
          if (id.endsWith('/three/build/three.module.js')) return 'three-webgl'
        },
      },
    },
  },
})
