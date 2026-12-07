# abcmax-leads

Archived backup of the Cloudflare Worker `abcmax-leads`, deleted on 2026-12-07. It was served at `https://abcmax-leads.fabian-429.workers.dev`.

The worker accepts `POST /lead` and `POST /job-apply`. Both routes check Cloudflare Turnstile, then send mail from `leads@abcmax.net` to `office@abcmax.net`. `POST /job-apply` accepts a CV of up to 8 MB (PDF, DOC, or DOCX).

The live AbcMax and Click2Leads sites use [Tally](https://tally.so) for their forms.

## Versions

All three versions, newest first. The deployed version is at 100%.

| Version | Created (UTC) | Trigger | Deployment |
| --- | --- | --- | --- |
| `adb57f0f-1e78-486b-b876-e4f9bc27b610` (3) | 2026-11-08T07:50:40.750812Z | version upload | 100% from 2026-11-08T07:50:41.700529Z |
| `e2db6af1-ab8a-4229-9f1a-4b0d983b3ce0` (2) | 2026-11-08T07:32:50.954452Z | secret | 100% at 2026-11-08T07:32:50.954452Z |
| `4c21c037-d257-41d5-955d-6aba58579feb` (1) | 2026-11-08T07:32:36.61086Z | upload | 100% at 2026-11-08T07:32:36.61086Z |

## Config

`wrangler.toml` reconstructs the deployed settings.

- Compatibility date `2026-11-01`. Compatibility flags: none.
- `workers.dev` and preview URLs were enabled. No cron triggers. No custom domains on this worker.
- Bindings: `EMAIL` (`send_email`), `TURNSTILE_HOSTNAMES` (plain text), `TURNSTILE_SECRET` (secret, name only). The secret value is not in this archive.

## Source

`index.js` is the deployed ES module, saved byte for byte. It is the bundle of `src/index.ts`. The file references `index.js.map`, which was not part of the deployed script.

`GET /accounts/429ba10e3979a0696d7c8719b4d9913d/workers/scripts/abcmax-leads/content` returned HTTP 405 `method_not_allowed`. The module was taken from `GET .../content/v2` and matches `GET .../workers/scripts/abcmax-leads`.

SHA-256 of `index.js`: `a51f9ea2f174ab161c928af98e36ec152a347afd70410ec9112f2d5eed996216`
