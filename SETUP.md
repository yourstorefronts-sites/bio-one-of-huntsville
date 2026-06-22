# Set up your website

This bundle is your complete website — you own it outright. Follow these seven steps in order and you will have it live, with full in-place editing, in about 10–15 minutes. Everything runs on free tiers.

You will do this once, in order:

1. Create your Supabase project
2. Create the database (run `db/schema.sql`)
3. Load your content (run `db/seed.sql`)
4. Put the site online with Netlify (and enter your 5 settings)
5. Set your login URLs
6. Check your email settings
7. Activate editing and log in

---

## 1. Create your Supabase project

Supabase stores your site's content and logins. It is free.

1. Create a free account at [Supabase](https://supabase.com/dashboard), then click **New project**. Give it any name and wait ~2 minutes for it to finish setting up.
2. You will copy a few values from **Project Settings → API** in step 4 — no need to do anything with them yet.

---

## 2. Create your database

1. In the Supabase left sidebar open **SQL Editor → New query**.
2. Open `db/schema.sql` from this bundle, copy **all** of it, paste it in, and click **Run**.

Check it worked: in the sidebar open **Storage**. You should see a bucket named **`build-assets`** marked *Public* — that is where your replaced images are stored.

---

## 3. Load your content

1. Still in the **SQL Editor**, open another **New query**.
2. Open `db/seed.sql` from this bundle, copy **all** of it, paste it in, and click **Run**.

This loads your site's text, images, and settings. Always run `db/schema.sql` (step 2) **before** `db/seed.sql`.

---

## 4. Put the site online with Netlify

You will put the code on GitHub, then import it into Netlify with your settings already filled in — so your very first deploy is fully working (no broken first attempt).

**a. Put the code on GitHub.** Install [GitHub Desktop](https://desktop.github.com), sign in, then choose **File → Add local repository** and pick this folder (when asked, let it **create a repository** here). Click **Publish repository**. This uploads the whole bundle in one go — the website "upload files" page is not suited to a folder this size, so use GitHub Desktop for this step.

**b. Import it into Netlify.** Create a free account at [Netlify](https://app.netlify.com/start) → **Add new site → Import an existing project** → choose the repository you just published. Netlify reads the included `netlify.toml` and fills in the build settings automatically.

**c. Add your 5 settings before deploying.** On the import screen, open **Add environment variables** (or **Show advanced**) and add these five. Three come from Supabase → **Project Settings → API**:

| Variable | Where it comes from |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → **Project URL** |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → **`anon` public** key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → **`service_role`** key (keep this one secret) |
| `OWNER_EMAIL` | The email you will use to log in and edit — see step 6, it must be a specific address |
| `SITE_SLUG` | `bio-one-of-huntsville` — already correct, do not change it |

**d. Deploy.** Click **Deploy**. When it finishes, Netlify gives you an address like `https://your-site-name.netlify.app`. **Copy it — you need it in steps 5 and 7.**

---

## 5. Set your login URLs

Magic-link logins need your real web address, or the link will try to open `localhost` and fail.

In Supabase open **Authentication → URL Configuration** and set:

- **Site URL:** your Netlify address from step 4 (for example `https://your-site-name.netlify.app`) — your real domain, **not** `localhost`.
- **Redirect URLs:** click **Add URL** and enter your address with `/**` on the end, for example `https://your-site-name.netlify.app/**`.

Save.

---

## 6. Check your email settings

Your login link arrives by email, so this step decides whether you actually receive it.

> **Important:** on a brand-new Supabase project, the built-in email sender **only delivers to the email address you signed up to Supabase with.** So set `OWNER_EMAIL` (step 4) to that **same address.** Any other address and the link will silently never arrive.

Want to log in with a different email, or add more than one editor? Set up a free email sender (about 5 minutes):

1. Create a free account at [Resend](https://resend.com) or [Mailtrap](https://mailtrap.io) and get its SMTP details.
2. In Supabase open **Authentication → Emails → SMTP Settings**, turn on custom SMTP, and paste those details.

After that, `OWNER_EMAIL` can be any address you control. (If you change `OWNER_EMAIL` in Netlify later, redeploy so the new value takes effect.)

---

## 7. Activate editing and log in

1. **Activate (once):** in your browser, visit your site address followed by `/api/owner/claim` — for example `https://your-site-name.netlify.app/api/owner/claim`. You will see an "Editing activated" confirmation. (Safe to visit more than once — it will not create a second owner.)
2. **Log in:** go to your site and click the button in the **top-right corner**. Enter your `OWNER_EMAIL` and submit — you get a login link by email.
3. **Open the link** from your inbox. Back on your site, the button now reads **Owner**.
4. **Edit:** click the button again to find your tools — **Edit text**, **Edit images**, **Edit links**, **Special offer** (a promo banner), and **Customers** (people who signed up). Changes save instantly and show to your visitors.

That is it — your site is live and fully yours.

---

## If something does not work

- **No editing tools or no "Owner" button after logging in** → step 7 was not completed, or `OWNER_EMAIL` (step 4) does not match the email you logged in with.
- **The login email never arrives** → step 6: on the default sender, `OWNER_EMAIL` must be your Supabase signup address. Set up custom SMTP to use any address.
- **The login link opens `localhost` or fails** → step 5: set your **Site URL** to your real Netlify address.
