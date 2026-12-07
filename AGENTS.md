# AbcMax

One-page marketing site for AbcMax, a U.S.-based technology and marketing holding group. Static HTML, CSS, and JS. No backend. Contact form via Tally.

There is no `package.json` and no npm scripts. Commands in use:

- Local preview: `npx --yes serve .` (or open `index.html`)
- Manual deploy: `npx wrangler pages deploy . --project-name=abcmax`

## Conturi (Accounts)

- GitHub: user `fgdro`. Never use the GuavaDev-LTD org or userguava.
- Cloudflare: account abcmax.net, id 429ba10e3979a0696d7c8719b4d9913d. Secret: `CLOUDFLARE_API_TOKEN_ABCMAX`. Never use `CLOUDFLARE_API_TOKEN` (Guava account) here.
- Resources: Pages project `abcmax` (abcmax.net), Git-connected, so merges to main auto-deploy.
- Rule: before any deploy or Cloudflare write, run `CLOUDFLARE_API_TOKEN=$CLOUDFLARE_API_TOKEN_ABCMAX npx wrangler whoami` and confirm account id 429ba10e3979a0696d7c8719b4d9913d; if it doesn't match, stop and report. Never print secrets.
