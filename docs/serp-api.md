# 7-Engine Live SERP & Parallel Rank Tracking API

> **Omnichannel Rank Tracking** · `LIVE | 7 Engines` · Live Interactive Docs: [serpspur.com/api-docs/serp-api/](https://serpspur.com/api-docs/serp-api/)

Fetch live organic results, paid ads, AI Overviews (markdown & citations), Featured Snippets, Knowledge Graph, People Also Ask, Local Pack, Related Searches, Videos, Shopping, Top Stories, Images, Discussions & Forums, Spellcheck ("Did you mean"), and instant target-domain rank matching across 7 global search engines — individually or all in parallel with one `POST /api/v1/serp/multi` request.

## Key Capabilities

- 7 Search Engines in 1 API: Google, Bing (+ChatGPT search index), Yahoo!, YouTube, Seznam.cz, Naver (KR), Baidu (CN)
- Full Structured SERP Parsing: Organic results (sitelinks, breadcrumbs, site names, publish dates, ratings, prices, FAQ rich snippets, thumbnails), Paid Ads, AI Overview, Featured Snippet, Knowledge Graph, People Also Ask, Local Pack, Related Searches, Videos, Shopping, Top Stories, Images, Discussions & Forums, and Spellcheck
- Built-In Domain Rank Matching: Pass `domain=` to get exact position, ranking URL, `is_top_3` & `is_top_10` automatically (includes breadcrumb domain recovery)
- Smart 24h SERP Vault & Transparent Surcharges: `mode=auto` costs **`1 Cr` flat** on cached SERPs vs **`2 Cr` base live** (`depth=10`, `$3.40/1k` on Enterprise) + dynamic add-ons for deeper pages (`depth > 10`), async AI Overview, PAA click depth, and Google search operators; `mode=live` always runs a fresh real-time lookup
- Supports both JSON and RFC-4180 CSV (`?format=csv`) output

> **Architecture & Billing Note:** `POST /api/v1/serp/multi` executes all uncached requested engines in parallel in a single HTTP request (default `depth=10`), blending 24-hour Vault hits (`1 Cr` flat) with dynamic Live crawls (`2 Cr` base/engine + surcharges). Every response — including 0-credit `mode=sandbox` — returns `billing.cost_breakdown` and `X-SerpSpur-Cost-Breakdown`. Failed engines always charge **`0 Cr`**.

## Endpoints Summary

| Method | Endpoint | Credit Cost | Caching |
| :--- | :--- | :--- | :--- |
| `GET` | [`/api/v1/serp`](#get-apiv1serp) | Vault (24h): `1 Cr` flat · Live: **`2 Cr` base** (`depth=10`) + [surcharges](#dynamic-live-credit-surcharges--google-search-operators) | 24-Hour SERP Vault (`mode=live` bypasses cache) |
| `POST` | [`/api/v1/serp/multi`](#post-apiv1serpmulti) | **`2 Cr` base** / Live Engine (`depth=10`) + surcharges (`1 Cr` flat if 24h Cached) | Per-Engine 24h Hybrid |

---

## Dynamic Live Credit Surcharges & Google Search Operators

To keep standard page-1 live SERP lookups ultra-affordable (**`2 Cr` = `$3.40 / 1,000` on API Enterprise**), live credit charges scale transparently with upstream search-engine complexity — mirroring DataForSEO's exact billing rules. **24-hour Vault cache hits always cost a flat `1 Cr`**, regardless of `depth`, add-ons, or operators.

### Live Formula

```text
total_credits = (base_live + extra_pages × 2 + ai_overview_add + paa_depth × 1) × operator_multiplier
```

- **`extra_pages`** = `max(0, ceil(effective_depth / 10) - 1)` *(YouTube & Baidu auto-clamp to `depth=20`, so you are never overcharged beyond 20 results).*
- **Free Cost Preview:** Call any endpoint with **`mode=sandbox`** (`0 Cr`) using your exact `keyword`, `depth`, `ai_overview`, and `paa_depth` to inspect `billing.estimated_live_cost` and `billing.cost_breakdown` before spending any credits.
- **Pre-Flight Protection:** Wallet balance (`HTTP 402`) and per-key daily caps (`HTTP 429`) are checked against the exact total *before* querying upstream search engines (returning `cost_breakdown` at `0 Cr`).

### Surcharge Components

| Component | Default Rate | Applies To | Notes |
| :--- | ---: | :--- | :--- |
| **24h Vault Hit** | **`1 Cr` flat** | All 7 engines | Same `1 Cr` regardless of `depth`, AI Overview, or operators (`$0` upstream cost) |
| **Live Base (`depth` 1–10)** | **`2 Cr`** | All 7 engines | First 10 results (page 1) + all inline ads, featured snippet, PAA, knowledge graph, local pack, videos, shopping, related searches & spellcheck |
| **Extra Depth (`depth` 11–100)** | **`+2 Cr` / +10 res** | All 7 engines | Rounded up to the next 10 results (`ceil(effective_depth / 10) - 1`) |
| **Async AI Overview (`ai_overview=full`)** | **`+2 Cr`** | Google only | Explicitly loads full async AI Overview markdown, structured items & citations (`inline` AI Overviews are included free) |
| **PAA Expansion (`paa_depth=1..2`)** | **`+1 Cr` / level** | Google only | Simulates click expansion on People Also Ask questions to load deeper answers |
| **Exact / No-Autocorrect (`exact=1` / `nfpr=1`)** | **`0 Cr`** | Google only | No extra surcharge |
| **Google Advanced Search Operators** | **`5×` multiplier** | Google only | Mirrors Google / upstream SERP processing multiplier (configurable once-per-query default) |

### Google Advanced Search Operators (Upstream `5×` Multiplier)

Just like DataForSEO's Google Organic SERP API, queries submitted to `engine=google` that include any of the **19 supported advanced search operators** (with **no space after the colon**) require specialized upstream search processing and trigger the **`5×` live multiplier**:

| Category | Supported Operators (`5×` on `engine=google`) |
| :--- | :--- |
| **Domain & URL** | `site:`, `inurl:`, `allinurl:`, `link:`, `related:`, `info:`, `id:` |
| **Title, Text & Anchor** | `intitle:`, `allintitle:`, `intext:`, `allintext:`, `inanchor:`, `allinanchor:` |
| **File, Source & Date** | `filetype:`, `ext:`, `define:`, `source:`, `before:`, `after:` |

- **Unsupported / Retired Operator (`cache:`):** Google retired the `cache:` operator. Any `engine=google` request containing `cache:` is rejected immediately with **`HTTP 400` (`unsupported_search_operator`)** and **`0 credits charged`**.
- **False-Positive Safe:** Exclusions like `-site:reddit.com` and grouped queries like `(inurl:pricing OR intitle:plans)` are detected accurately, while normal text like `website:example.com`, `https://serpspur.com`, or `site: with space` does **not** trigger the multiplier.
- **Non-Google Engines:** `bing`, `yahoo`, `youtube`, `seznam`, `naver`, and `baidu` do **not** incur the Google operator, `ai_overview=full`, or `paa_depth` surcharges (in `POST /api/v1/serp/multi`, only the `google` row applies them).

### Worked Live Pricing Examples (`engine=google`)

| Example Request | Calculation | Total Credits | Enterprise (`$0.0017/Cr`) |
| :--- | :--- | ---: | ---: |
| `keyword=seo+api` (`depth=10`, default) | `2` | **`2 Cr`** | **`$3.40 / 1k`** |
| `keyword=seo+api&depth=20` | `2 + (1 × 2)` | **`4 Cr`** | `$6.80 / 1k` |
| `keyword=seo+api&depth=50` | `2 + (4 × 2)` | **`10 Cr`** | `$17.00 / 1k` |
| `keyword=seo+api&depth=100` | `2 + (9 × 2)` | **`20 Cr`** | `$34.00 / 1k` |
| `keyword=seo+api&depth=10&ai_overview=full` | `2 + 2` | **`4 Cr`** | `$6.80 / 1k` |
| `keyword=seo+api&depth=10&ai_overview=full&paa_depth=2` | `2 + 2 + (2 × 1)` | **`6 Cr`** | `$10.20 / 1k` |
| `keyword=site:serpspur.com` (`depth=10`) | `2 × 5` | **`10 Cr`** | `$17.00 / 1k` |
| `keyword=site:serpspur.com+inurl:blog&depth=20` | `(2 + 2) × 5` | **`20 Cr`** | `$34.00 / 1k` |
| `keyword=site:serpspur.com&depth=100` | `(2 + 18) × 5` | **`100 Cr`** | `$170.00 / 1k` |
| `keyword=cache:serpspur.com` | Rejected (`HTTP 400`) | **`0 Cr`** | Free |

> **Telemetry Header:** Every SERP response returns `X-SerpSpur-Cost-Breakdown: base=2;extra_pages=0;depth_add=0;aio_add=0;paa_add=0;op_mult=1;total=2` (or `vault_flat=1;live_saved=...` on Vault hits). All rates are configurable in WordPress Admin under **API Gateway & Logs → Card 7 (7-Engine Live SERP & Rank API)**.

---

## `GET` `/api/v1/serp`

### Single-Engine Live SERP & Dynamic Rank Match

- **Base URL:** `https://serpspur.com/api/v1/serp`
- **Credit Cost:** Vault (24h): `1 Cr` flat | Live: `2 Cr` base (`depth=10`) + `+2 Cr / +10 res` · `+2 Cr` async AIO · `+1 Cr / PAA lvl` · `5×` Google search operators
- **Cache Policy:** 24-Hour SERP Vault (`mode=live` always returns fresh real-time results)

Fetches structured organic results, ads, AI Overview, Featured Snippet, Knowledge Graph, People Also Ask, Local Pack, Related Searches, Videos, Shopping, Top Stories, Images, Discussions & Forums, and Spellcheck ("Did you mean") for a keyword on any of the 7 supported engines. Supplying `domain=` automatically computes `target_domain_rank` without extra credits.

#### Parameters

| Parameter | Required | Type | Default | Description |
| :--- | :---: | :--- | :--- | :--- |
| `keyword` | **Yes** | `string` | `—` | Search query to check (alias: `q`). Google advanced operators (`site:`, `inurl:`, `intitle:`, etc.) trigger `5×` live cost; retired `cache:` returns HTTP `400` (`0 Cr`). |
| `engine` | No | `enum` | `"google"` | `"google"`, `"bing"`, `"yahoo"`, `"youtube"`, `"seznam"`, `"naver"`, or `"baidu"`. |
| `location` | No | `string` | `"United States"` | Country / market name or ISO-2 code (e.g. `United States` or `us`, `gb`, `de`, `in`). Aliases: `country`, `gl`. |
| `language` | No | `string` | `"en"` | ISO-2 language code (`en`, `es`, `de`, `fr`, `ja`, `ar`) or full name (e.g. `English`, automatically normalized). Alias: `hl`. |
| `device` | No | `enum` | `"desktop"` | `"desktop"` or `"mobile"` (Google, Bing, Yahoo, YouTube). |
| `domain` | No | `string` | `null` | Optional root domain for automatic organic rank & URL matching (`0` extra Cr). |
| `depth` | No | `integer` | `10` | SERP result depth (`10`–`100`). Base (`2 Cr`) covers up to `10` results (~1.6 s). Each extra `10` results adds `+2 Cr` live (YouTube/Baidu clamped to `20`). |
| `mode` | No | `enum` | `"auto"` | `"sandbox"` (`0 Cr` + returns `estimated_live_cost` preview), `"vault"` (`1 Cr` flat 24h cache), `"live"` (always fresh), or `"auto"`. |
| `ai_overview` | No | `enum` | `"inline"` | Google only: pass `"full"` to also load asynchronous AI Overviews with markdown & references (`+2 Cr` live; adds ~10 s latency). |
| `paa_depth` | No | `integer` | `0` | Google only: People Also Ask expansion click depth (`0`–`2`; `+1 Cr` per level live). |
| `exact` | No | `boolean` | `false` | Google only: set `1`/`true` to pass `nfpr=1` (disables spellcheck auto-correction; `0` extra surcharge). Alias: `nfpr`. |
| `format` | No | `enum` | `"json"` | `"json"` or `"csv"` (RFC-4180 organic results export). |

#### Response Fields

**Organic Results, Rich Snippets & Rank Match**

| Field | Type | Description |
| :--- | :--- | :--- |
| `total_results_estimate / organic_results_count / ads_count` | `integer` | Estimated total indexed results, parsed organic result count, and paid ads count. |
| `organic_results[]` | `array` | Ordered results with `position`, `rank_absolute`, `page`, `domain`, `url`, `is_redirect_url`, `displayed_link`, `site_name`, `favicon`, `title`, `description`, `extended_snippet`, `pre_snippet`, `date`, `highlighted[]`, `sitelinks[]`, `rating`, `price`, `faq[]`, `thumbnail_url`, `images[]`, `is_video`, `is_featured_snippet`, `amp_version`, `type` (plus YouTube `channel_name`, `views_count`, `duration`). |
| `target_domain_rank` | `object\|null` | `{ domain, found, position, url, title, is_top_3, is_top_10 }` with automatic breadcrumb domain recovery. |
| `search_metadata / public_serp_url / verification` | `object / string` | Upstream `se_domain`, `location_code`, `language_code`, `device`, `items_count`, `check_url`, `unresolved_goto_urls`, and UTC `verification.{scan_mode, verified_at, cache_age_minutes}`. |

**Structured SERP Feature Blocks (All 11 Modules)**

| Field | Type | Description |
| :--- | :--- | :--- |
| `ads[]` | `array` | Paid search ads (`position`, `rank_absolute`, `title`, `url`, `domain`, `displayed_link`, `advertiser`, `description`, `sitelinks[]`, `rating`, `price`, `images[]`). |
| `has_ai_overview / ai_overview` | `bool / object\|null` | AI Overview presence flag plus `{ is_async, markdown, text, items[], references[] }`. |
| `featured_snippet / answer_box` | `object\|null` | Top-level Featured Snippet (`title`, `featured_title`, `description`, `url`, `table`, `images`) and direct Answer Box cards. |
| `knowledge_graph` | `object\|null` | Entity panel `{ title, subtitle, description, url, domain, image_url, items[] }`. |
| `people_also_ask[]` | `array` | `{ question, seed_question, answer, title, url, domain, displayed_link, date }`. |
| `local_pack[]` | `array` | Local map pack listings (`position`, `title`, `description`, `domain`, `url`, `phone`, `address`, `rating`, `votes_count`, `cid`). |
| `related_searches[]` | `array` | Related search suggestions (`{ query, url }`). |
| `videos[] / shopping[] / top_stories[] / images[] / discussions_and_forums[]` | `array` | Structured rich carousels including video durations/key moments, shopping prices/ratings/sellers, top stories, image packs, and forum discussions. |
| `spell / refinement_chips[] / serp_features[]` | `object\|null / array` | `"Did you mean"` spellcheck object `{ keyword, type }`, refinement chips, and detected SERP module slugs. |

#### Code Examples

**cURL**
```bash
curl -X GET "https://serpspur.com/api/v1/serp?keyword=seo+audit+tool&engine=google&location=us&language=en&depth=10&domain=serpspur.com&mode=live" \
  -H "Authorization: Bearer ss_live_YOUR_API_KEY"
```

**Node.js (fetch)**
```javascript
fetch('https://serpspur.com/api/v1/serp?keyword=seo+audit+tool&engine=google&location=us&language=en&domain=serpspur.com&mode=auto', { headers: { 'Authorization': 'Bearer ss_live_YOUR_API_KEY' } });
```

**Python (requests)**
```python
requests.get("https://serpspur.com/api/v1/serp", headers={"Authorization": "Bearer ss_live_YOUR_API_KEY"}, params={"keyword": "seo audit tool", "engine": "google", "location": "us", "language": "en", "mode": "live"})
```

**PHP (cURL)**
```php
<?php
$apiKey = getenv('SERPSPUR_API_KEY') ?: 'ss_live_YOUR_API_KEY';
$ch = curl_init('https://serpspur.com/api/v1/serp?keyword=seo+audit+tool&engine=google&location=us&language=en&domain=serpspur.com&mode=auto');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER     => [
        'Authorization: Bearer ' . $apiKey,
        'Accept: application/json',
    ],
]);
$response = curl_exec($ch);
curl_close($ch);
$data = json_decode($response, true);
print_r($data);
```

#### Example Responses

**JSON Response**
```json
{
  "success": true,
  "data": {
    "keyword": "seo audit tool",
    "engine": "google",
    "market": "United States",
    "language": "en",
    "device": "desktop",
    "depth_requested": 10,
    "total_results_estimate": 48200000,
    "has_ai_overview": true,
    "ai_overview": { "is_async": false, "markdown": "Top SEO audit tools...", "references": [] },
    "featured_snippet": { "position": 1, "domain": "ahrefs.com", "title": "Free Site Audit" },
    "knowledge_graph": null,
    "spell": null,
    "ads_count": 1,
    "ads": [ { "position": 1, "domain": "semrush.com", "title": "Semrush Site Audit" } ],
    "serp_features": ["paid","ai_overview","featured_snippet","people_also_ask","related_searches"],
    "target_domain_rank": { "domain": "serpspur.com", "found": true, "position": 4, "is_top_3": false, "is_top_10": true },
    "organic_results_count": 4,
    "organic_results": [
      {
        "position": 1,
        "rank_absolute": 2,
        "domain": "ahrefs.com",
        "site_name": "Ahrefs",
        "displayed_link": "https://ahrefs.com › site-audit",
        "url": "https://ahrefs.com/site-audit",
        "title": "Free Site Audit",
        "sitelinks": [],
        "rating": { "value": 4.8, "votes_count": 1420 }
      }
    ],
    "people_also_ask": [ { "question": "What is the best SEO audit tool?" } ],
    "related_searches": [ { "query": "seo audit tool free", "url": "https://www.google.com/search?q=seo%20audit%20tool%20free" } ],
    "local_pack": [],
    "videos": [],
    "shopping": []
  },
  "billing": { "credits_deducted": 2, "billing_tier": "live", "cost_breakdown": { "base_credits": 2, "effective_depth": 10, "extra_pages": 0, "depth_surcharge": 0, "ai_overview_requested": false, "ai_overview_surcharge": 0, "paa_depth": 0, "paa_surcharge": 0, "detected_operators": [], "operator_multiplier": 1, "operator_surcharge": 0, "total_credits": 2 } }
}
```

---

## `POST` `/api/v1/serp/multi`

### Parallel Multi-Engine SERP & Rank Comparison (1–7 Engines)

- **Base URL:** `https://serpspur.com/api/v1/serp/multi`
- **Credit Cost:** 2 Cr base / Live Engine (`depth=10`) + surcharges (1 Cr flat if 24h Cached)
- **Cache Policy:** Per-Engine 24h Hybrid

Dispatches up to 7 search engines concurrently in one request (default `depth=10`) and returns side-by-side positions, AI Overview presence, organic results, and per-engine `billing.per_engine_cost_breakdown`. Failed engines charge `0 Cr`.

#### Parameters

| Parameter | Required | Type | Default | Description |
| :--- | :---: | :--- | :--- | :--- |
| `keyword` | **Yes** | `string` | `—` | Target keyword. Google search operators apply `5×` only to the `google` engine; retired `cache:` returns HTTP `400` (`0 Cr`). |
| `engines` | No | `array<enum>` | `["google","bing","yahoo","youtube"]` | 1 to 7 engines: `google`, `bing`, `yahoo`, `youtube`, `seznam`, `naver`, `baidu`. |
| `depth` | No | `integer` | `10` | Results depth per engine (`10`–`100`). Base (`2 Cr`/live eng) covers `10`; each extra `10` adds `+2 Cr` per live engine (YouTube/Baidu clamped to `20`). |
| `domain` | No | `string` | `null` | Optional target domain for side-by-side rank comparison. |
| `location / mode` | No | `string / enum` | `"United States" / "auto"` | Geo market (name or ISO-2 code) and `"sandbox"\|"auto"\|"live"`. Optional Google-only fields: `ai_overview` (`"full"`, `+2 Cr`), `paa_depth` (`0`–`2`, `+1 Cr/lvl`). |

#### Response Fields

**Multi-Engine Response Map**

| Field | Type | Description |
| :--- | :--- | :--- |
| `data.engines[engine_name]` | `map<object>` | Full SERP payload (identical to `GET /api/v1/serp`) keyed by each requested engine. |
| `billing.{vault_hits, live_engines, depth, credits_deducted, per_engine_cost_breakdown}` | `object` | Exact count of 24h vault hits (`1 Cr` flat) vs fresh live engines billed, plus per-engine surcharge breakdown (sandbox includes `estimated_live_cost`). |

#### Code Examples

**cURL**
```bash
curl -X POST "https://serpspur.com/api/v1/serp/multi" \
  -H "Authorization: Bearer ss_live_YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"keyword":"seo audit tool","domain":"serpspur.com","engines":["google","bing","yahoo","youtube"],"mode":"auto"}'
```

**Node.js (fetch)**
```javascript
fetch('https://serpspur.com/api/v1/serp/multi', { method: 'POST', headers: { 'Authorization': 'Bearer ss_live_YOUR_API_KEY', 'Content-Type': 'application/json' }, body: JSON.stringify({ keyword: 'seo audit tool', engines: ['google','bing','youtube'] }) });
```

**Python (requests)**
```python
requests.post("https://serpspur.com/api/v1/serp/multi", headers={"Authorization": "Bearer ss_live_YOUR_API_KEY"}, json={"keyword": "seo audit tool", "engines": ["google", "bing", "youtube"]})
```

**PHP (cURL)**
```php
<?php
$apiKey = getenv('SERPSPUR_API_KEY') ?: 'ss_live_YOUR_API_KEY';
$ch = curl_init('https://serpspur.com/api/v1/serp/multi');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST           => true,
    CURLOPT_HTTPHEADER     => [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json',
        'Accept: application/json',
    ],
    CURLOPT_POSTFIELDS     => '{"keyword":"seo audit tool","domain":"serpspur.com","engines":["google","bing","yahoo","youtube"],"mode":"auto"}',
]);
$response = curl_exec($ch);
curl_close($ch);
$data = json_decode($response, true);
print_r($data);
```

#### Example Responses

**JSON Response**
```json
{
  "success": true,
  "data": { "keyword": "seo audit tool", "depth": 10, "engines": { "google": { "target_domain_rank": { "position": 4 } }, "bing": { "target_domain_rank": { "position": 2 } } } },
  "billing": { "credits_deducted": 4, "vault_hits": 0, "live_engines": 2, "depth": 10, "billing_tier": "live_multi" }
}
```

---

← [Back to SERPSpur API Overview](../README.md) · [Interactive Cost Calculator](https://serpspur.com/api-docs/pricing-calculator/) · [OpenAPI 3.1 Spec](../openapi.yaml)
