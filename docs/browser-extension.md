# SERPSpur Browser Extension

The **SERPSpur SEO & TAI™ Forensics Toolbar** is a free Manifest V3 extension for Chrome, Edge, Firefox, Brave, Arc, Opera and Vivaldi.

- **Without an account:** it inspects the on-page SEO of any page you open, locally in your browser, at 0 credits.
- **With a connected SERPSpur account:** it adds TAI™ traffic checks, domain traffic, backlinks, AI citations and Google keyword metrics, on demand.

- **Current version:** 1.1.2
- **Product page:** https://serpspur.com/browser-extension/
- **Step-by-step setup guide:** https://serpspur.com/help-article/serpspur-browser-extension-guide/

This repository holds documentation only. The extension itself is distributed through the browser stores below.

---

## Install

| Browser | Where to install |
| :--- | :--- |
| Google Chrome | [Chrome Web Store](https://chromewebstore.google.com/detail/serpspur-seo-tai-forensic/ddcdcodpipchmgabiofakfkfbnflcgpb) |
| Microsoft Edge | [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/serpspur-seo-tai%E2%84%A2-foren/ljmjlelpeijdnfnpdajfaohacgejkahh) |
| Mozilla Firefox (version 140 or newer) | [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/serpspur-seo-tai-toolbar/) |
| Brave, Arc, Vivaldi | [Chrome Web Store](https://chromewebstore.google.com/detail/serpspur-seo-tai-forensic/ddcdcodpipchmgabiofakfkfbnflcgpb) |
| Opera | [Chrome Web Store](https://chromewebstore.google.com/detail/serpspur-seo-tai-forensic/ddcdcodpipchmgabiofakfkfbnflcgpb), after adding Opera's free "Install Chrome Extensions" add-on |

After installing, pin the SERPSpur shield icon to your toolbar.

---

## What it does

### Free local mode (no account, 0 credits)

Open any `http://` or `https://` page and click the SERPSpur icon. The **On-Page & OG** tab runs entirely in your browser:

- **Meta and indexability:**
  - title and meta description length in characters and pixels;
  - canonical, meta robots / noindex and hreflang;
  - word count and reading time, with copy buttons.
- **Headings:** the full H1–H6 outline with tag filters and missing or duplicate H1 alerts.
- **Links:** internal, external and nofollow links in a searchable list. The **Unique** view groups repeated addresses with a count; the **All** view lists every link in page order.
- **Images:** images missing ALT text and legacy PNG/JPG files, with the same Unique and All views.
- **Social cards:** a live LinkedIn, X and Facebook preview built from the page's Open Graph and Twitter tags.
- **Structured data and speed:** every JSON-LD `@type` on the page, plus the browser's own TTFB and FCP timings.

### Connected mode (uses SERPSpur credits)

- **TAI™ & Domain tab:**
  - **TAI™ (Traffic Authenticity Index):** scores how much of a site's traffic looks genuine, across four pillars: Intent Authenticity, Referral Hygiene, Authority Equilibrium and Routing Integrity.
  - Organic traffic and its estimated value.
  - Backlink authority.
  - ChatGPT and Google AI Overview citations.
- **Google results bar:**
  - **Get Keyword Metrics** in the top bar: volume, CPC, difficulty, intent, year-on-year trend and a 12-month chart.
  - **TAI™**, **Traffic** and **Links** buttons under each organic result.

Every button shows its credit cost before you click, and ⚡ marks data SERPSpur already has saved. Nothing is charged until you click: Auto-Enrich is off by default, so ordinary Google searches cost nothing.

---

## Connecting your account

1. Click **Connect SERPSpur →** in the popup. This opens https://serpspur.com/extension-connect/ (sign in if asked).
2. Choose a daily credit cap and click **Authorize Browser Extension**. The extension receives a revocable `ss_live_...` token and connects automatically.

To use several browser profiles without signing in to each one:

1. Copy the token from the connect page.
2. In the other profile, click **Paste Key** in the popup, paste the token and click **Save**.

Authorizing again creates a new token and switches off the old one, so paste the new token into your other profiles as well.

The extension draws on the same credit balance as your SERPSpur account and API. Safeguards:

- **Daily credit cap:** default 250 credits a day, enforced both in the extension and on SERPSpur's server.
- **15-minute session cache:** re-opening the popup on the same domain is never charged twice.
- **Credit history:** every credit the extension spends is listed in [Credit Usage History](https://serpspur.com/credit-history/).
- **Disconnect:** click **Disconnect** in the **Agency & Settings** tab, or revoke the token at https://serpspur.com/extension-connect/.

---

## Permissions and privacy

| Permission | Why it is needed |
| :--- | :--- |
| `activeTab`, `scripting` | Runs the on-page inspection on the current tab only when you click the icon. Apart from Google Search and serpspur.com, the extension never runs on a page by itself. |
| `storage` | Keeps your settings, daily cap and token in your browser. |
| Access to `serpspur.com` | Talks to your SERPSpur account. |
| Access to Google Search pages | Shows the results bar on google.com, google.co.uk, google.ca, google.com.au, google.de, google.nl, google.fr and google.co.in. |

What the extension sends to SERPSpur, always over HTTPS:

| When | What is sent |
| :--- | :--- |
| Not connected | Nothing. The on-page inspection runs in your browser. |
| You connect | Which browser, operating system and extension version you use, recorded with the connection. |
| You open the popup while connected | The current site's domain, to show which data is already saved and what each check costs (free). |
| You search Google while connected (with the results bar on, the default) | Your search query, country and language, and up to 25 result domains, for the same free cost preview. |
| You click a check | The domain or keyword you chose, with your token. |

To stop the Google preview, turn off **Google SERP Overlay** in the **Agency & Settings** tab.

Each request is logged against your SERPSpur account for 90 days. The log records the date, your browser, operating system and extension version, and the domain or search query. SERPSpur collects no other browsing history, sells no data and runs no remote code in the extension. Full details: https://serpspur.com/privacy-policy/#browser-extension

On Firefox, the add-on declares the data types it may send: authentication info, browsing activity and search terms.

Privacy policy: https://serpspur.com/privacy-policy/

---

## Updating

Your browser updates the extension automatically from its store, usually within a day of a new release. The version number is shown next to the SERPSpur name at the top of the popup. Your settings, daily cap and connected account stay in place after an update.

To update straight away:

- **Chrome, Edge, Brave, Arc, Opera, Vivaldi:**
  1. Open `chrome://extensions` (or `edge://extensions`).
  2. Turn on **Developer mode**.
  3. Click **Update**.
- **Firefox:**
  1. Open `about:addons`.
  2. Click the gear icon.
  3. Choose **Check for Updates**.

---

## Release notes

### 1.1.2

- **Unique and All views:** the Links and Images lists can group repeated addresses with a count (Unique) or show every link or image in page order (All).
- **Bigger lists:** each list holds up to 1,000 unique addresses (was 250), and the totals show how many are unique.
- **Per-address counts:** repeated nofollow links and images missing ALT text are counted per address.
- **Keyword metrics on Google:** if saved keyword data expires between the preview and your click, the extension runs a fresh check at the normal price instead of failing. Your daily cap still applies.
- **Credit balance:** it now updates correctly after every check.
- **Bulk unlock removed:** the "Unlock cached results" button is gone from the Google results bar. Use the TAI™, Traffic and Links buttons under each result instead.

### 1.0.0

First public release (December 2026).

---

## Support

- Contact form: https://serpspur.com/contact-us/
- Email: support@serpspur.com
