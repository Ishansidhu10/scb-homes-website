# SCB Homes Inc. — Website Deployment Guide

This site is a plain static site (no build step) with one working feature beyond
static pages: the Contact form, which uses **Netlify Forms** so submissions land
in your Netlify dashboard and can email you automatically — no server or database
required.

Total ongoing cost at normal traffic for a small business site: **$0/month** for
hosting (Netlify free tier covers 100 form submissions/month and generous
bandwidth), plus whatever you pay to register the domain (see Step 1).

---

## 0. Before you start — placeholders to swap out

Search the project for these and replace with your real info before launch:

- `info@scbhomesinc.ca` — placeholder contact email (appears in every page footer + contact page)
- `(780) 000-0000` / `tel:+17800000000` — placeholder phone number
- Logo: `assets/logo.svg`, `assets/logo-white.svg`, `assets/mark.svg` — a placeholder
  mark built from your known brand colors (Navy `#042C53`, Gold `#C9970A`) and an
  overlapping-squares concept. Swap in your real logo file whenever you have it —
  just keep the same filenames or update the `<img src="...">` references sitewide.
- Copy throughout is written to be accurate to how SCB Homes actually operates
  (infill focus, Edmonton/Calgary, NHBP Act 1-2-5-10 warranty, zoning-first
  approach) — review it and adjust anything that doesn't match current reality.

---

## 1. Register the domain — scbhomesinc.ca

`.ca` domains require a Canadian presence, which you have as an Alberta
corporation, but **Netlify does not sell `.ca` domains directly** — you'll
register through a CIRA-accredited registrar and then point it at Netlify.

Good options:
- **Namecheap** — cheap, supports `.ca`, easy DNS management
- **easyDNS** — Canadian-owned, CIRA-accredited
- **CIRA-listed registrars** — see cira.ca for the full accredited list

Steps:
1. Search `scbhomesinc.ca` at your chosen registrar and complete registration
   (you'll need to confirm Canadian Presence Requirements — a CBN/corporate
   registration number, which SCB Homes Inc. has as a registered corporation).
2. Leave DNS management with the registrar for now — you'll add one record in
   Step 3.

---

## 2. Push the site to GitHub (matches your existing workflow)

```bash
cd scb-homes-site
git init
git add .
git commit -m "Initial SCB Homes Inc. website"
```

Create a new empty repo on GitHub (e.g. `scb-homes-website`), then:

```bash
git remote add origin https://github.com/<your-username>/scb-homes-website.git
git branch -M main
git push -u origin main
```

---

## 3. Deploy on Netlify

1. Go to [app.netlify.com](https://app.netlify.com) and sign in (or create a
   free account).
2. **Add new site → Import an existing project → Deploy with GitHub**, and
   select the `scb-homes-website` repo.
3. Build settings: leave **Build command** blank and **Publish directory** as
   `.` (this is a static site, nothing to build). Click **Deploy**.
4. Netlify gives you a temporary URL like `random-name-123.netlify.app` —
   confirm the site loads correctly there first.

### Connect the domain
5. In the site dashboard: **Domain settings → Add a domain** → enter
   `scbhomesinc.ca`.
6. Netlify will show you DNS records to add. The simplest approach:
   - At your registrar (Namecheap/easyDNS), set Netlify's **nameservers**
     (Netlify will offer this as "Use Netlify DNS") — this lets Netlify manage
     everything automatically, including `www` redirect and SSL renewal.
   - *Or*, if you prefer to keep DNS at your registrar: add an `A` record for
     the root domain pointing to Netlify's load balancer IP (`75.2.60.5`) and a
     `CNAME` for `www` pointing to your `*.netlify.app` address. Netlify's
     domain settings page shows the exact current values to use.
7. Wait for DNS to propagate (usually minutes, sometimes up to 24 hours).
   Netlify automatically issues a **free SSL certificate** (Let's Encrypt)
   once it verifies the domain — no action needed from you.

---

## 4. Enable and test the contact form

Netlify Forms works automatically because `contact.html` already includes
`data-netlify="true"` on the form. Once the site is deployed:

1. Go to **Site settings → Forms** in Netlify — you should see a form named
   `contact` listed after your first deploy.
2. **Forms → Settings → Form notifications → Add notification → Email
   notification** — enter the email address where you want submissions sent
   (e.g. your real `info@scbhomesinc.ca` once that inbox exists, or your
   personal email in the meantime).
3. Submit a test message through the live Contact page and confirm you
   receive the email.
4. Spam protection is already built in via a hidden honeypot field
   (`bot-field`) — no extra setup needed.

---

## 5. Set up a real inbox for info@scbhomesinc.ca (optional but recommended)

If you register the domain through a registrar, you'll likely also want email
at that domain. Two common low-cost paths:
- **Google Workspace** or **Microsoft 365** (~$7–8 CAD/user/month) — full
  inbox, calendar, etc.
- **Email forwarding only** (often free with the registrar, e.g. Namecheap's
  free email forwarding) — forwards `info@scbhomesinc.ca` to your existing
  Gmail, no separate inbox to manage. This is the cheapest option if you just
  need to receive contact-form notifications and don't need to send *from*
  that address.

---

## 6. Ongoing edits

Because this deploys straight from GitHub, updating the live site is just:

```bash
# edit files locally
git add .
git commit -m "Update services copy"
git push
```

Netlify automatically redeploys within seconds of the push — no manual
re-upload needed.

---

## Estimated costs

| Item | Cost |
|---|---|
| `.ca` domain registration | ~$15–20 CAD/year |
| Netlify hosting | Free (well within free-tier limits for this site) |
| Netlify Forms | Free up to 100 submissions/month |
| SSL certificate | Free (auto-provisioned) |
| Email inbox (optional) | Free (forwarding) to ~$8 CAD/mo/user (full inbox) |
