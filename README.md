# n8n-nodes-swipeharbor

Official thin n8n community node package by **Media Atlas** (`contact@mediaatl.as`) wrapping the hosted **SwipeHarbor** Ad Intelligence REST API v1 (`https://swipeharbor.com/api/v1/*`) and public Domain Pulse (`https://swipeharbor.com/api/public/domain-pulse`) across **12 live searchable ad networks** — **Meta (Facebook & Instagram)**, **NewsBreak**, **YouTube**, **Rumble** (with timed spoken English video ad transcripts), **Taboola**, **Outbrain**, **MGID**, **RevContent**, **MSN Native**, **Yahoo Native**, **SmartNews**, and **Dianomi** (`825,257+` indexed creatives across `1,837` enabled native placements in `13` lanes).

> **Thin Closed-Source Client Notice:** This MIT-licensed package contains only typed HTTP client wrappers for documented public/authenticated SwipeHarbor endpoints. All ad intelligence data, capture pipelines, and storage remain hosted on SwipeHarbor.

## Supported Operations

| Operation | Endpoint | Auth |
| --- | --- | --- |
| `searchAds` | `GET /api/v1/ads/search` (12 live networks incl. `meta`, `msn_native` & `yahoo_native`) | Bearer / `x-api-key` |
| `getAdEvidence` | `GET /api/v1/ads/evidence` | Bearer / `x-api-key` |
| `getHeadlineBank` | `GET /api/v1/headlines` | Bearer / `x-api-key` |
| `getFunnel` | `GET /api/v1/funnels` | Bearer / `x-api-key` |
| `getScriptHooks` | `GET /api/v1/script-hooks` (Spoken Rumble Video Ad Transcripts) | Bearer / `x-api-key` |
| `getTranscript` | `GET /api/v1/transcripts` | Bearer / `x-api-key` |
| `listCategories` | `GET /api/v1/categories` | Bearer / `x-api-key` |
| `domainPulse` | `GET /api/public/domain-pulse` | Public (token optional) |

## Credentials

1. Create a SwipeHarbor Pro API/MCP token (`shmcp_...`) at `https://swipeharbor.com/account#mcp`.
2. In n8n, create a **SwipeHarbor API** credential:
   - **Base URL:** `https://swipeharbor.com` (default)
   - **Authentication Header:** `Authorization: Bearer` (default) or `x-api-key`
   - **API Token:** Your `shmcp_...` token

## Fail-Closed Guarantees

- Missing tokens on `/api/v1/*` operations fail immediately before issuing a network call.
- Non-2xx HTTP responses (`400`, `401`, `403`, `429`, `5xx`) throw a structured `SwipeHarborApiError` with zero retry loops and zero synthetic fallback data.
- Malformed or non-JSON responses fail closed.

## Ready-to-Import Workflows

- `workflows/daily-competitor-ad-slack-digest.json`
- `workflows/weekly-brand-funnel-audit-to-sheets.json`

## Support & Free Tools

- Hosted MCP Docs (`v1.4.1`, 13 tools): `https://swipeharbor.com/mcp`
- Chrome Extension `v1.8.0` (1-Click Store & Funnel X-Ray): `https://chromewebstore.google.com/detail/swipeharbor-save-ads-and/amhpaiflbdngkpenmdlbdchgkfkfilka` · `https://swipeharbor.com/extensions`
- Live 12-Network Benchmarks (`825,257+` ads): `https://swipeharbor.com/benchmarks`
- Free Funnel Audit & `/xray/<domain>` Dossiers: `https://swipeharbor.com/tools/funnel-audit` · `https://swipeharbor.com/brand-ad-lookup`
- Meta / Facebook Ad Spy & Switch Playbooks: `https://swipeharbor.com/facebook-ad-spy` · `https://swipeharbor.com/switch`
- OpenAPI Specification: `https://swipeharbor.com/openapi.json`
- Publisher: Media Atlas (`contact@mediaatl.as`)
