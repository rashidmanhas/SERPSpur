# 7-Engine Live SERP & Parallel Rank Tracking API

> **Omnichannel Rank Tracking** · `LIVE | 7 Engines` · Live Interactive Docs: [serpspur.com/api-docs/serp-api/](https://serpspur.com/api-docs/serp-api/)

Fetch live organic results, paid ads, AI Overviews (markdown & citations), Featured Snippets, Knowledge Graph, People Also Ask, Local Pack, Related Searches, Videos, Shopping, Top Stories, Images, Discussions & Forums, Spellcheck ("Did you mean"), and instant target-domain rank matching across 7 global search engines — individually or all in parallel with one `POST /api/v1/serp/multi` request.

## Key Capabilities

- 7 Search Engines in 1 API: Google, Bing (+ChatGPT search index), Yahoo!, YouTube, Seznam.cz, Naver (KR), Baidu (CN)
- Full Structured SERP Parsing: Organic results (sitelinks, breadcrumbs, site names, publish dates, ratings, prices, FAQ rich snippets, thumbnails), Paid Ads, AI Overview, Featured Snippet, Knowledge Graph, People Also Ask, Local Pack, Related Searches, Videos, Shopping, Top Stories, Images, Discussions & Forums, and Spellcheck
- Built-In Domain Rank Matching: Pass `domain=` to get exact position, ranking URL, `is_top_3` & `is_top_10` automatically (includes breadcrumb domain recovery)
- Smart 24h SERP Vault: `mode=auto` costs only 3 Cr on cached SERPs vs 15 Cr live (10 Cr/eng in multi); `mode=live` always runs a fresh real-time lookup
- Supports both JSON and RFC-4180 CSV (`?format=csv`) output

> **Architecture & Billing Note:** `POST /api/v1/serp/multi` executes all uncached requested engines in parallel in a single HTTP request, blending 24-hour Vault hits (3 Cr each) with fresh Live crawls (10 Cr each) to cut rank-tracking costs dramatically.

## Endpoints Summary

| Method | Endpoint | Credit Cost | Caching |
| :--- | :--- | :--- | :--- |
| `GET` | [`/api/v1/serp`](#get-apiv1serp) | Vault (24h): 3 Cr · Live: 15 Cr | 24-Hour SERP Vault (`mode=live` bypasses cache) |
| `POST` | [`/api/v1/serp/multi`](#post-apiv1serpmulti) | 10 Cr / Live Engine (3 Cr if 24h Cached) | Per-Engine 24h Hybrid |

---

## `GET` `/api/v1/serp`

### Single-Engine Live SERP & Dynamic Rank Match

- **Base URL:** `https://serpspur.com/api/v1/serp`
- **Credit Cost:** Vault (24h): 3 Cr | Live: 15 Cr
- **Cache Policy:** 24-Hour SERP Vault (`mode=live` always returns fresh real-time results)

Fetches structured organic results, ads, AI Overview, Featured Snippet, Knowledge Graph, People Also Ask, Local Pack, Related Searches, Videos, Shopping, Top Stories, Images, Discussions & Forums, and Spellcheck ("Did you mean") for a keyword on any of the 7 supported engines. Supplying `domain=` automatically computes `target_domain_rank` without extra credits.

#### Parameters

| Parameter | Required | Type | Default | Description |
| :--- | :---: | :--- | :--- | :--- |
| `keyword` | **Yes** | `string` | `—` | Search query to check (alias: `q`). |
| `engine` | No | `enum` | `"google"` | `"google"`, `"bing"`, `"yahoo"`, `"youtube"`, `"seznam"`, `"naver"`, or `"baidu"`. |
| `location` | No | `string` | `"United States"` | Country / market name or ISO-2 code (e.g. `United States` or `us`, `gb`, `de`, `in`). Aliases: `country`, `gl`. |
| `language` | No | `string` | `"en"` | ISO-2 language code (`en`, `es`, `de`, `fr`, `ja`, `ar`) or full name (e.g. `English`, automatically normalized). Alias: `hl`. |
| `device` | No | `enum` | `"desktop"` | `"desktop"` or `"mobile"` (Google, Bing, Yahoo, YouTube). |
| `domain` | No | `string` | `null` | Optional root domain for automatic organic rank & URL matching. |
| `depth` | No | `integer` | `10` | SERP result depth (10–100). Defaults to `10` (page 1) for lowest live latency (~1.6 s). |
| `mode` | No | `enum` | `"auto"` | `"sandbox"` (0 Cr), `"vault"` (24h cache), `"live"` (always fresh), or `"auto"`. |
| `ai_overview` | No | `enum` | `"inline"` | Google only: pass `"full"` to also load asynchronous AI Overviews with markdown & references (adds latency). |
| `paa_depth` | No | `integer` | `0` | Google only: People Also Ask expansion click depth (`0`–`2`). |
| `exact` | No | `boolean` | `false` | Google only: set `1`/`true` to pass `nfpr=1` (disables spellcheck auto-correction). Alias: `nfpr`. |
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
  "billing": { "credits_deducted": 15 }
}
```

---

## `POST` `/api/v1/serp/multi`

### Parallel Multi-Engine SERP & Rank Comparison (1–7 Engines)

- **Base URL:** `https://serpspur.com/api/v1/serp/multi`
- **Credit Cost:** 10 Cr / Live Engine (3 Cr if 24h Cached)
- **Cache Policy:** Per-Engine 24h Hybrid

Dispatches up to 7 search engines concurrently in one request and returns side-by-side positions, AI Overview presence, and organic results for every engine.

#### Parameters

| Parameter | Required | Type | Default | Description |
| :--- | :---: | :--- | :--- | :--- |
| `keyword` | **Yes** | `string` | `—` | Target keyword. |
| `engines` | No | `array<enum>` | `["google","bing","yahoo","youtube"]` | 1 to 7 engines: google, bing, yahoo, youtube, seznam, naver, baidu. |
| `domain` | No | `string` | `null` | Optional target domain for side-by-side rank comparison. |
| `location / mode` | No | `string / enum` | `"United States" / "auto"` | Geo market (name or ISO-2 code) and `"sandbox"\|"auto"\|"live"`. |

#### Response Fields

**Multi-Engine Response Map**

| Field | Type | Description |
| :--- | :--- | :--- |
| `data.engines[engine_name]` | `map<object>` | Full SERP payload (identical to `GET /api/v1/serp`) keyed by each requested engine. |
| `billing.{cached_engines, live_engines, credits_deducted}` | `object` | Exact count of 24h vault hits vs fresh live engines billed. |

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
  "data": { "keyword": "seo audit tool", "engines": { "google": { "target_domain_rank": { "position": 4 } }, "bing": { "target_domain_rank": { "position": 2 } } } },
  "billing": { "credits_deducted": 20 }
}
```

---

← [Back to SERPSpur API Overview](../README.md) · [Interactive Cost Calculator](https://serpspur.com/api-docs/pricing-calculator/) · [OpenAPI 3.1 Spec](../openapi.yaml)
