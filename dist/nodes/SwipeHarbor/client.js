"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_SWIPEHARBOR_BASE_URL = exports.SwipeHarborApiError = void 0;
exports.normalizeBaseUrl = normalizeBaseUrl;
exports.normalizeDomainInput = normalizeDomainInput;
exports.buildSwipeHarborRequest = buildSwipeHarborRequest;
exports.executeSwipeHarborOperation = executeSwipeHarborOperation;
class SwipeHarborApiError extends Error {
    status;
    code;
    endpoint;
    retryable;
    details;
    constructor(options) {
        super(options.message);
        this.name = 'SwipeHarborApiError';
        this.status = options.status;
        this.code = options.code;
        this.endpoint = options.endpoint;
        this.retryable = false;
        this.details = options.details;
    }
}
exports.SwipeHarborApiError = SwipeHarborApiError;
exports.DEFAULT_SWIPEHARBOR_BASE_URL = 'https://swipeharbor.com';
const ENDPOINT_MAP = {
    searchAds: { path: '/api/v1/ads/search', requiresAuth: true },
    getAdEvidence: { path: '/api/v1/ads/evidence', requiresAuth: true },
    getHeadlineBank: { path: '/api/v1/headlines', requiresAuth: true },
    getFunnel: { path: '/api/v1/funnels', requiresAuth: true },
    getScriptHooks: { path: '/api/v1/script-hooks', requiresAuth: true },
    getTranscript: { path: '/api/v1/transcripts', requiresAuth: true },
    listCategories: { path: '/api/v1/categories', requiresAuth: true },
    domainPulse: { path: '/api/public/domain-pulse', requiresAuth: false },
};
function normalizeBaseUrl(raw) {
    const candidate = (raw ?? exports.DEFAULT_SWIPEHARBOR_BASE_URL).trim();
    let parsed;
    try {
        parsed = new URL(candidate);
    }
    catch {
        throw new SwipeHarborApiError({
            message: `Invalid SwipeHarbor base URL: "${candidate}"`,
            status: 0,
            code: 'INVALID_BASE_URL',
            endpoint: candidate,
        });
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        throw new SwipeHarborApiError({
            message: `Unsupported SwipeHarbor base URL protocol: ${parsed.protocol}`,
            status: 0,
            code: 'INVALID_BASE_URL',
            endpoint: candidate,
        });
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
}
function normalizeDomainInput(raw) {
    const trimmed = (raw ?? '').trim();
    if (!trimmed) {
        throw new SwipeHarborApiError({
            message: 'Domain is required for domainPulse.',
            status: 0,
            code: 'MISSING_PARAMETER',
            endpoint: '/api/public/domain-pulse',
        });
    }
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    let host;
    try {
        host = new URL(withScheme).hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
    }
    catch {
        throw new SwipeHarborApiError({
            message: `Invalid domain: "${raw}"`,
            status: 0,
            code: 'INVALID_DOMAIN',
            endpoint: '/api/public/domain-pulse',
        });
    }
    if (!host || !host.includes('.') || !/^[a-z0-9.-]+$/.test(host)) {
        throw new SwipeHarborApiError({
            message: `Invalid domain: "${raw}"`,
            status: 0,
            code: 'INVALID_DOMAIN',
            endpoint: '/api/public/domain-pulse',
        });
    }
    return host;
}
function appendParam(search, key, value) {
    if (value === undefined || value === null || value === '')
        return;
    if (typeof value === 'boolean') {
        search.set(key, value ? 'true' : 'false');
        return;
    }
    if (typeof value === 'number') {
        if (!Number.isFinite(value))
            return;
        search.set(key, String(value));
        return;
    }
    const str = String(value).trim();
    if (str)
        search.set(key, str);
}
function buildSwipeHarborRequest(operation, params, config) {
    const spec = ENDPOINT_MAP[operation];
    if (!spec) {
        throw new SwipeHarborApiError({
            message: `Unsupported SwipeHarbor operation: ${String(operation)}`,
            status: 0,
            code: 'UNSUPPORTED_OPERATION',
            endpoint: '',
        });
    }
    const baseUrl = normalizeBaseUrl(config.baseUrl);
    const token = (config.apiToken ?? '').trim();
    if (spec.requiresAuth && !token) {
        throw new SwipeHarborApiError({
            message: `SwipeHarbor API token is required for ${operation} (${spec.path}). Create one at https://swipeharbor.com/account#mcp.`,
            status: 401,
            code: 'MISSING_API_TOKEN',
            endpoint: spec.path,
        });
    }
    const search = new URLSearchParams();
    switch (operation) {
        case 'searchAds':
            appendParam(search, 'q', params.q);
            appendParam(search, 'platform', params.platform);
            appendParam(search, 'format', params.format);
            appendParam(search, 'category', params.category);
            appendParam(search, 'subcategory', params.subcategory);
            appendParam(search, 'sort', params.sort);
            appendParam(search, 'days', params.days);
            appendParam(search, 'minDays', params.minDays);
            appendParam(search, 'minSightings', params.minSightings);
            appendParam(search, 'searchIn', params.searchIn);
            appendParam(search, 'cursor', params.cursor);
            break;
        case 'getAdEvidence':
        case 'getFunnel':
            if (!params.platform?.trim() || !params.id?.trim()) {
                throw new SwipeHarborApiError({
                    message: `Both "platform" and "id" are required for ${operation}.`,
                    status: 0,
                    code: 'MISSING_PARAMETER',
                    endpoint: spec.path,
                });
            }
            appendParam(search, 'platform', params.platform);
            appendParam(search, 'id', params.id);
            break;
        case 'getHeadlineBank':
            appendParam(search, 'q', params.q);
            appendParam(search, 'platform', params.platform);
            appendParam(search, 'format', params.format);
            appendParam(search, 'category', params.category);
            appendParam(search, 'subcategory', params.subcategory);
            appendParam(search, 'sort', params.sort);
            appendParam(search, 'days', params.days);
            appendParam(search, 'minDays', params.minDays);
            appendParam(search, 'minSightings', params.minSightings);
            appendParam(search, 'limit', params.limit);
            appendParam(search, 'dedupe', params.dedupe);
            appendParam(search, 'cursor', params.cursor);
            break;
        case 'getScriptHooks':
            appendParam(search, 'q', params.q);
            appendParam(search, 'category', params.category);
            appendParam(search, 'subcategory', params.subcategory);
            appendParam(search, 'sort', params.sort);
            appendParam(search, 'days', params.days);
            appendParam(search, 'minDays', params.minDays);
            appendParam(search, 'minSightings', params.minSightings);
            appendParam(search, 'searchIn', params.searchIn);
            appendParam(search, 'limit', params.limit);
            appendParam(search, 'cursor', params.cursor);
            break;
        case 'getTranscript':
            if (!params.id?.trim()) {
                throw new SwipeHarborApiError({
                    message: 'Parameter "id" is required for getTranscript.',
                    status: 0,
                    code: 'MISSING_PARAMETER',
                    endpoint: spec.path,
                });
            }
            appendParam(search, 'platform', params.platform || 'rumble');
            appendParam(search, 'id', params.id);
            appendParam(search, 'segmentOffset', params.segmentOffset);
            appendParam(search, 'sliceScriptHooks', params.sliceScriptHooks);
            break;
        case 'listCategories':
            appendParam(search, 'platform', params.platform);
            appendParam(search, 'category', params.category);
            break;
        case 'domainPulse': {
            const normalized = normalizeDomainInput(params.domain ?? '');
            search.set('domain', normalized);
            break;
        }
    }
    const qs = search.toString();
    const url = `${baseUrl}${spec.path}${qs ? `?${qs}` : ''}`;
    const headers = {
        Accept: 'application/json',
        'User-Agent': 'n8n-nodes-swipeharbor/1.0.0 (Media Atlas)',
    };
    if (token) {
        if (config.authHeader === 'x-api-key') {
            headers['x-api-key'] = token;
        }
        else {
            headers.Authorization = `Bearer ${token}`;
        }
    }
    return { url, headers, endpoint: spec.path };
}
function extractErrorMessage(bodyText, status, endpoint) {
    try {
        const parsed = JSON.parse(bodyText);
        const detailMsg = typeof parsed.error === 'string'
            ? parsed.error
            : typeof parsed.message === 'string'
                ? parsed.message
                : typeof parsed.error?.message === 'string'
                    ? String(parsed.error.message)
                    : undefined;
        if (detailMsg) {
            return {
                message: `SwipeHarbor API error (${status}) on ${endpoint}: ${detailMsg}`,
                details: parsed,
            };
        }
        return {
            message: `SwipeHarbor API request failed with HTTP ${status} on ${endpoint}.`,
            details: parsed,
        };
    }
    catch {
        const snippet = bodyText.replace(/\s+/g, ' ').trim().slice(0, 180);
        return {
            message: snippet
                ? `SwipeHarbor API request failed with HTTP ${status} on ${endpoint}: ${snippet}`
                : `SwipeHarbor API request failed with HTTP ${status} on ${endpoint}.`,
        };
    }
}
async function executeSwipeHarborOperation(operation, params, config) {
    const { url, headers, endpoint } = buildSwipeHarborRequest(operation, params, config);
    const fetchFn = config.fetchImpl ?? globalThis.fetch;
    if (typeof fetchFn !== 'function') {
        throw new SwipeHarborApiError({
            message: 'Global fetch is unavailable in this Node runtime (requires Node 18+).',
            status: 0,
            code: 'FETCH_UNAVAILABLE',
            endpoint,
        });
    }
    // Strictly single request — fail closed on non-2xx with zero retry loops.
    const response = await fetchFn(url, {
        method: 'GET',
        headers,
    });
    const bodyText = await response.text();
    if (!response.ok) {
        const { message, details } = extractErrorMessage(bodyText, response.status, endpoint);
        const code = response.status === 401
            ? 'UNAUTHORIZED'
            : response.status === 403
                ? 'FORBIDDEN'
                : response.status === 429
                    ? 'QUOTA_EXCEEDED'
                    : `HTTP_${response.status}`;
        throw new SwipeHarborApiError({
            message,
            status: response.status,
            code,
            endpoint,
            details,
        });
    }
    let parsed;
    try {
        parsed = JSON.parse(bodyText);
    }
    catch {
        throw new SwipeHarborApiError({
            message: `SwipeHarbor API returned non-JSON response (HTTP ${response.status}) on ${endpoint}.`,
            status: response.status,
            code: 'INVALID_JSON_RESPONSE',
            endpoint,
        });
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new SwipeHarborApiError({
            message: `SwipeHarbor API returned unexpected JSON shape on ${endpoint}.`,
            status: response.status,
            code: 'UNEXPECTED_PAYLOAD',
            endpoint,
            details: parsed,
        });
    }
    const record = parsed;
    if (record.ok === false) {
        const errText = typeof record.error === 'string'
            ? record.error
            : typeof record.message === 'string'
                ? record.message
                : 'Authoritative API returned ok=false.';
        throw new SwipeHarborApiError({
            message: `SwipeHarbor API returned failure on ${endpoint}: ${errText}`,
            status: response.status,
            code: 'API_ERROR_PAYLOAD',
            endpoint,
            details: record,
        });
    }
    return record;
}
