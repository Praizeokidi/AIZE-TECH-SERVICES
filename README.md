# AIZE-TECH SERVICES Website

Premium websites and digital solutions. A static multi-page site for Vercel, with a Resend-powered contact form (`/api/contact`).

## What is inside

```
index.html, services.html, packages.html, work.html,
about.html, contact.html, privacy.html, terms.html, 404.html
assets/            styles.css, site.js (form handler), logo and icons
api/contact.js     Vercel serverless function that emails enquiries through Resend
vercel.json        clean URLs, security headers, caching
.env.example       the three environment variables you need
robots.txt, sitemap.xml
```

No build step and no dependencies. The function uses Node's built-in `fetch`.

## 1. Set up Resend (email delivery)

1. Create an account at https://resend.com.
2. Go to **Domains**, add your domain and add the DNS records Resend shows you (SPF and DKIM). Wait until it shows **Verified**.
3. Go to **API Keys** and create a key with sending access. Copy it (it starts with `re_`).
4. Choose a sender address on your verified domain, for example `enquiries@your-domain.com`.

Testing before your domain is verified: use `onboarding@resend.dev` as the sender. Resend only delivers those test emails to the email address on your own Resend account.

## 2. Deploy on Vercel

1. Put this folder in a GitHub repository, then in Vercel choose **Add New > Project** and import it. (Or run `npm i -g vercel` and then `vercel` inside this folder.)
2. Framework Preset: **Other**. Leave the build command and output directory empty.
3. Before deploying, open **Settings > Environment Variables** and add:

| Name | Value |
|---|---|
| `RESEND_API_KEY` | your Resend API key |
| `CONTACT_TO_EMAIL` | `praizeokidi@gmail.com` (use commas for several recipients) |
| `CONTACT_FROM_EMAIL` | `AIZE-TECH SERVICES <enquiries@your-domain.com>` |

4. Deploy. After changing environment variables later, redeploy so they take effect.
5. Add your domain under **Settings > Domains**.

## 3. Test the form

Open `/contact`, send an enquiry and check the inbox (and spam folder). Replying to the email replies to the visitor, because their address is set as Reply-To.

How the form protects you: server-side validation, a hidden honeypot field for bots, a same-origin check, and a basic rate limit of 5 submissions per 10 minutes per visitor. The rate limit is held in memory per server instance, so for heavy traffic add Vercel's Firewall or a store such as Upstash Redis.

## 4. Before you go live

- Search the project for `[YOUR` and fill in each placeholder: `[YOUR REGISTERED BUSINESS NAME]`, `[YOUR RETENTION PERIOD]`, `[YOUR GOVERNING LAW AND JURISDICTION]` (privacy.html and terms.html), `[YOUR WARRANTY PERIOD]` (packages.html, terms.html) and `[YOUR MONTHLY PRICE]` (packages.html).
- Replace `YOUR-DOMAIN.com` in `robots.txt` and `sitemap.xml`.
- Confirm the naira prices on the Packages page match your costs.
- Have a lawyer review the Privacy Policy and Terms of Service. They are drafts based on your business kit.
- If you add analytics, ads or other tracking, update the Privacy Policy and the Content-Security-Policy in `vercel.json`.
- Concept projects on the Work page are labelled as concepts. Replace them with real case studies only when clients have approved publication.

## Local development

Windows PowerShell: `copy .env.example .env`   (Mac/Linux: `cp .env.example .env`). Fill in your values, then run:
```
npx vercel dev
```
The first run asks you to log in and link a project. If it offers to upgrade the CLI, you can answer no.
