# hanneleland.com

Static site for Norwegian pop artist Hanne Leland. Hosted on Netlify (publish directory: repo root, no build step).

- `index.html` – front page
- `press/` – one press kit per single, `press/index.html` lists them
- `epk/` – full electronic press kit
- `thanks/` – shown after the inner-circle signup (Netlify Forms, form name `inner-circle`)
- `forms/inner-circle/` – the Netlify Forms definition. The visible forms (front page + the note) post here from `site.js`; robots that only read the HTML never see the form name. No reCAPTCHA; honeypot + a 2.5 s minimum. If spam comes back, add `data-netlify-recaptcha` to the definition and the front-page form again.
- `e/<name>/` – quiet stat signals (see `hlPing` in site.js): lapp-vist, lapp-apnet, lapp-skjema, lapp-pamelding, join-synlig, join-pamelding, se-takk …
- `_redirects` – old Wix addresses to new pages
- `assets/` – CSS, JS and images

The note ("lappen", `#hl-note` / `#hl-modal` in index.html) is swapped per release. Dec 2026 → Jan 2027: "The song that changed everything" (Stay, YouTube D3wRrm44wKM) with the signup form inside the note. `/#psst` shows the note at once (for Instagram bio/Stories).
