# n8n-nodes-swipeharbor

Official thin n8n community node package by **Media Atlas** (`contact@mediaatl.as`) wrapping the hosted **SwipeHarbor** Ad Intelligence REST API v1 (`https://swipeharbor.com/api/v1/*`) and public Domain Pulse (`https://swipeharbor.com/api/public/domain-pulse`) across **11+ ad networks** — **NewsBreak**, **YouTube**, **Rumble** (with timed **Spoken Video Ad Transcripts**), **Taboola**, **Outbrain**, **MGID**, **RevContent**, **MSN Native**, **Yahoo Native**, **SmartNews**, and **Dianomi**, plus **Meta** Social + Native brand tracking (`745,922+` indexed creatives across `1,837` enabled native placements in `13` lanes).

> **Thin Closed-Source Client Notice:** This MIT-licensed package contains only typed HTTP client wrappers for documented public/authenticated SwipeHarbor endpoints. All ad intelligence data, capture pipelines, and storage remain hosted on SwipeHarbor.

## Supported Operations

| Operation | Endpoint | Auth |
| --- | --- | --- |
| `searchAds` | `GET /api/v1/ads/search` (11+ networks incl. `msn_native` & `yahoo_native`) | Bearer / `x-api-key` |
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

- Hosted MCP Docs (`v1.4.0`, 13 tools): `https://swipeharbor.com/mcp`
- Live 11+-Network Benchmarks: `https://swipeharbor.com/benchmarks`
- Free Funnel Audit: `https://swipeharbor.com/tools/funnel-audit`
- Free Cross-Channel Brand Lookup: `https://swipeharbor.com/brand-ad-lookup`
- OpenAPI Specification: `https://swipeharbor.com/openapi.json`
- Publisher: Media Atlas (`contact@mediaatl.as`)
