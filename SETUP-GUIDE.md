# Clean Energy Forum: going live with the new Join page

## What changes for visitors
cleanenergyforum.in/join/ now offers four ways in. Each has its own short form, filled in on the site with no sign-in.

| Path | Who it is for | Saved to sheet tab | Site promise |
|---|---|---|---|
| Join the community | Anyone interested in clean energy | Members | Updates as events and projects open |
| Become a mentor | Faculty, researchers, industry experts | Mentors | We reply within 7 days |
| Partner with us | Companies, startups, labs, NGOs, institutions | Partners | We reply within 7 days |
| Support the work | Funders, sponsors, in-kind support | Supporters | We reply within 7 days, no payments on the site |
| Project applications | People applying to a research project (solo or team) | Project applications | We confirm teams by email |

Every Join, Partner, Mentor and Get notified button on the site opens the right form, with the right options already ticked.

How it works: visitor → form on the website → Cloudflare function (checks the answers, blocks spam) → a new row in your Google Sheet + an email to your team.

## What you need to do (about 30 minutes, once, all free)

### Step 1. Google Sheet and email alerts (10 min)
1. Sign in to the Google account that should own the data. A team account is better than a personal one.
2. Create a new sheet: https://sheets.new and name it **CEF website forms**. You do not need to add tabs or columns; they are created automatically.
3. In the sheet, choose **Extensions > Apps Script**. Delete what is there, paste in all of `apps-script/Code.gs` from the zip, then click Save.
4. Click the gear icon (**Project Settings**), scroll to **Script properties**, then **Add script property**, and add:
   - `SECRET`: a long random password of 30 or more letters and numbers. Write it down; you need it in Step 3.
   - `NOTIFY_EMAIL`: the email address for alerts. Separate several addresses with commas.
   - Optional: `NOTIFY_SKIP` set to `Members`, if you only want emails for mentors, partners, supporters and applications.
5. Click **Deploy > New deployment**, then the gear next to "Select type", then **Web app**. Set **Execute as: Me** and **Who has access: Anyone**. Click Deploy and allow the permissions Google asks for. Google may warn that the app isn't verified; click Advanced, then Go to project. That warning appears because it is your own script.
6. Copy the **Web app URL** (it ends in `/exec`).

"Anyone" only means the website can send rows to it. The script refuses anything that doesn't carry your SECRET.

### Step 2. Spam protection with Cloudflare Turnstile (5 min)
1. Open https://dash.cloudflare.com/?to=/:account/turnstile and click **Add widget**.
2. Name it **CEF website**, add the hostname `cleanenergyforum.in`, choose **Managed**, then click Create.
3. Copy the **Site key** and the **Secret key**. Send me the Site key; it is public, and I'll put it in the site. Keep the Secret key for Step 3.

### Step 3. Put the site on GitHub and connect Cloudflare Pages (15 min)
1. Create a free GitHub account if you need one, then create a **private** repository named `cef-website`: https://github.com/new
2. On the new repository page, click **uploading an existing file**. Unzip `cef-website-repo.zip` and drag in its contents in two goes, because GitHub takes up to 100 files at a time:
   - First the `dist`, `functions` and `lib` folders. Commit.
   - Then everything else. Commit.
3. Open https://dash.cloudflare.com/?to=/:account/workers-and-pages/create/pages and choose **Connect to Git**. Connect GitHub, pick `cef-website`, then set:
   - Production branch: `main`
   - Framework preset: **None**
   - Build command: leave empty
   - Build output directory: `dist`
4. Click **Save and Deploy**.
5. In the new project, open **Settings > Variables and secrets**, and add three secrets for **Production**:
   - `SHEET_WEBHOOK_URL`: the Web app URL from Step 1.6
   - `SHEET_SECRET`: the SECRET from Step 1.4
   - `TURNSTILE_SECRET`: the Secret key from Step 2.3
6. Open **Deployments**, then on the latest one choose **⋯ > Retry deployment**, so the secrets take effect.
7. Test it on the new address Cloudflare shows, such as `cef-website.pages.dev/join/`. Submit each of the four forms once. Check that four tabs appear in the sheet and that the alert emails arrive. Delete the test rows afterwards.
8. Move your domain. In your **old** Pages project (the drag-and-drop one), open **Custom domains** and remove `cleanenergyforum.in` and `www.cleanenergyforum.in`. In the **new** project, open **Custom domains > Set up a domain** and add both. Cloudflare updates DNS itself. The site may be unreachable for a minute or two while this happens.

## Using the sheet day to day
- Each tab has a **Status** column that starts as "New". Change it to Contacted, In conversation, Matched or Closed as you go. This is your pipeline for partners and mentors.
- Reply to any alert email to answer the person directly; the reply goes to their address.
- Share the sheet with teammates using the Share button. Never make it public.
- Keep the 7-day promise for mentors, partners and supporters. It is what makes a company take you seriously.

## Optional: confirmation emails to people who sign up
The sheet script can send each person a short "we got it" email with next steps.
1. Replace everything in Apps Script with the latest `apps-script/Code.gs` and click Save.
2. Choose **Deploy > Manage deployments**, click the **pencil** icon, set Version to **New version**, then Deploy. This keeps the same address, so Cloudflare needs no change.
3. In Project Settings > Script properties, add `AUTO_REPLY` = `on` and `REPLY_TO` = `admin@cleanenergyforum.in`.
The email is sent from the Google account that owns the sheet. Replies go to REPLY_TO.

## Invite links, short links and QR codes
- Share **cleanenergyforum.in/join**. Shared links show a proper preview card on WhatsApp, LinkedIn and iMessage.
- Short links go straight to the right form:
  - cleanenergyforum.in/**mentor**
  - cleanenergyforum.in/**partner**
  - cleanenergyforum.in/**support**
  - cleanenergyforum.in/**projects**
- Add `?ref=` to any link to see in the sheet's **Source** column where people came from, e.g. `cleanenergyforum.in/join/?ref=whatsapp` or `?ref=instagram`. The QR codes already use `ref=qr`.
- The QR codes (with the logo in the centre) and a printable "Scan to join" card are in `qr/out/`. To make new ones, run `python3 qr/make_qr.py`.

## Rolling out a research project
See **HOW-TO-ADD-A-PROJECT.md**. You can do it entirely on github.com: the site rebuilds itself in about 3 minutes.

## Rolling out a research project (details)
Add the project to `PROBLEMS` in `src/js/content.js`. Only slug, title, cat, status ("Open"), closes and desc are needed. Add `parts` such as 1A, 1B and 1C if the project has them. Then run `python3 build.py` and push to GitHub, or send me the details and I'll do it.

- The project gets its own page, with "Choose your part" and "How to join".
- People apply on their own, or as a team of 2 to 4 with teammates' names and emails. Solo applicants can tick "Match me with a team".
- Applications land in the **Project applications** tab, with columns for the project and part, solo or team, teammates, and match me. Filter by part, then form teams from the solo applicants who asked to be matched.
- After the closing date, the Apply button switches off by itself.

## Changing the site later
Edit `src/js/content.js` (all the wording, the form questions, projects and people), run `python3 build.py`, and push to GitHub. Cloudflare publishes within a minute. New form questions appear as new columns in the sheet automatically.
