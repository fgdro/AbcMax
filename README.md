# AbcMax

One-page marketing site for **AbcMax** — a U.S.-based technology & marketing holding group.

Static HTML/CSS/JS. No backend. Contact form via [Tally](https://tally.so).

## Local preview

```bash
npx --yes serve .
```

Or open `index.html` in a browser.

## Deploy (Cloudflare Pages)

- Framework preset: **None**
- Build command: *(empty)*
- Build output directory: `/` (project root)

```bash
npx wrangler pages deploy . --project-name=abcmax
```

Live URL (after first deploy): `https://abcmax.pages.dev`

## SEO

- Meta description + Open Graph tags in `index.html`
- `robots.txt` and `sitemap.xml` point at the Pages URL
