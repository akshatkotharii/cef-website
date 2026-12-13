# Clean Energy Forum: source

`cef-website.zip` is the finished site you upload. This folder is the source, for changing it.

## What to edit
- `src/js/content.js` is the only file you need for content: wording, problem statements, events, dispatches, mentors, leadership, the questions on the About page (`FAQ`), the contact email, social profile links (`CONFIG.social`) and the search-engine title and description for each page (`SEO`).
- Photos go in `src/img/people/` (400 x 500 pixels, WebP). Add the file name in `content.js` as `photo:"/img/people/first-last.webp"`. The build makes the smaller phone-size copy automatically.
- `src/css/site.css` holds the design and colours. `src/js/app.js` holds the page logic. `src/body.html` and `src/page.html` are the shared header, footer and page shell.

## Rebuild
Needs Python 3 and Playwright (`pip install playwright pillow`, then `playwright install chromium`). For smaller files also run `npm install terser csso-cli` in this folder (optional).

    python3 build.py

This writes the finished site to `dist/`: a real HTML page per address, sitemap with images, robots.txt, llms.txt, a 404 page and the Hostinger `.htaccess`. Commit `dist/` along with the source and push to GitHub (see SETUP-FORM.md).

## Rules that matter for search
- Add a problem to `PROBLEMS` and rebuild: it gets its own page at `/research/<slug>/` and joins the sitemap automatically.
- Events and Dispatches stay out of search results while empty and switch on at the rebuild after you add the first entry.
- Keep `siteUrl` in `content.js` set to the live address.
- Keep images under 100KB and always give people a photo file name, since the page uses it for the image description.

## Forms and joining
- The Join page (`/join/`) has four paths: community, mentor, partner and supporter. Project applications work the same way. All are defined in `FORMS` in `src/js/content.js`: questions, options, and which sheet tab each saves to.
- `functions/api/join.js` is the Cloudflare function that checks and saves answers. It uses `lib/forms.gen.js`, which `build.py` writes from `FORMS`, so the server and page always agree. `apps-script/Code.gs` is the Google Sheet side.
- Setup, deployment and day-to-day use are in `SETUP-GUIDE.md`.
- Tests:
  - `node tests/fn.test.mjs` and `node tests/gs.test.cjs` (backend)
  - `python3 tests/join_e2e.py` (all four paths in a real browser)
  - `python3 tests/apply_e2e.py` (project applications; build the test site first with `python3 build.py --out dist-test --content tests/content.test.js`)
  - `python3 tests/audit.py` (accessibility, layout and links on every page)
- Deploying: push to GitHub. The GitHub Action (`.github/workflows/build.yml`) builds `dist/` for you, then Cloudflare Pages publishes it. You can also run `python3 build.py` yourself and push the result.
- Adding projects: see `HOW-TO-ADD-A-PROJECT.md`.
- QR codes: `python3 qr/make_qr.py` (needs `pip install qrcode opencv-python-headless`), then `python3 qr/make_card.py`.
