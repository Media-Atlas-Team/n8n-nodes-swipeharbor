"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SwipeHarbor = void 0;
const client_1 = require("./client");
const PLATFORM_OPTIONS = [
    { name: 'All Networks', value: 'all' },
    { name: 'NewsBreak', value: 'newsbreak' },
    { name: 'Rumble', value: 'rumble' },
    { name: 'YouTube', value: 'youtube' },
    { name: 'SmartNews', value: 'smartnews' },
    { name: 'Taboola', value: 'taboola' },
    { name: 'MGID', value: 'mgid' },
    { name: 'RevContent', value: 'revcontent' },
    { name: 'Outbrain', value: 'outbrain' },
    { name: 'Dianomi', value: 'dianomi' },
    { name: 'MSN Native', value: 'msn_native' },
    { name: 'Yahoo Native', value: 'yahoo_native' },
];
const SINGLE_PLATFORM_OPTIONS = PLATFORM_OPTIONS.filter((opt) => opt.value !== 'all');
class SwipeHarbor {
    description = {
        displayName: 'SwipeHarbor',
        name: 'swipeHarbor',
        icon: 'file:swipeharbor.svg',
        group: ['transform'],
        version: 1,
        subtitle: '={{$parameter["operation"]}}',
        description: 'Thin REST API v1 & Domain Pulse client for SwipeHarbor 11+-network ad intelligence (incl. MSN Native & Yahoo Native) (Media Atlas)',
        defaults: {
            name: 'SwipeHarbor',
        },
        inputs: ['main'],
        outputs: ['main'],
        credentials: [
            {
                name: 'swipeHarborApi',
                required: false,
            },
        ],
        properties: [
            {
                displayName: 'Operation',
                name: 'operation',
                type: 'options',
                noDataExpression: true,
                default: 'searchAds',
                options: [
                    {
                        name: 'Search Ads',
                        value: 'searchAds',
                        description: 'GET /api/v1/ads/search — Search live native and video ads across 9 networks',
                        action: 'Search live ads',
                    },
                    {
                        name: 'Get Ad Evidence',
                        value: 'getAdEvidence',
                        description: 'GET /api/v1/ads/evidence — Fetch full stored creative and observation evidence',
                        action: 'Get ad evidence',
                    },
                    {
                        name: 'Get Headline Bank',
                        value: 'getHeadlineBank',
                        description: 'GET /api/v1/headlines — Extract deduplicated ad headline swipe bank',
                        action: 'Get headline swipe bank',
                    },
                    {
                        name: 'Get Funnel Redirect Chain',
                        value: 'getFunnel',
                        description: 'GET /api/v1/funnels — Inspect observed redirect hops and verified final landing page',
                        action: 'Get funnel redirect chain',
                    },
                    {
                        name: 'Get Rumble Script Hooks',
                        value: 'getScriptHooks',
                        description: 'GET /api/v1/script-hooks — Extract spoken Rumble VSL opening hooks and CTA slices',
                        action: 'Get Rumble VSL script hooks',
                    },
                    {
                        name: 'Get Rumble Transcript',
                        value: 'getTranscript',
                        description: 'GET /api/v1/transcripts — Read timestamped spoken transcript segments for a Rumble ad',
                        action: 'Get Rumble video transcript',
                    },
                    {
                        name: 'List Categories',
                        value: 'listCategories',
                        description: 'GET /api/v1/categories — List authoritative vertical category and subcategory slugs',
                        action: 'List vertical categories',
                    },
                    {
                        name: 'Domain Pulse (Public)',
                        value: 'domainPulse',
                        description: 'GET /api/public/domain-pulse — Check verified ad coverage for a brand domain',
                        action: 'Run domain ad pulse',
                    },
                ],
            },
            {
                displayName: 'Domain',
                name: 'domain',
                type: 'string',
                default: '',
                required: true,
                placeholder: 'example.com',
                description: 'Competitor or brand root domain to inspect via /api/public/domain-pulse.',
                displayOptions: {
                    show: { operation: ['domainPulse'] },
                },
            },
            {
                displayName: 'Query (q)',
                name: 'q',
                type: 'string',
                default: '',
                placeholder: 'joint pain, brand.com, supplement...',
                description: 'Literal keyword, phrase, advertiser, or domain (max 120 chars).',
                displayOptions: {
                    show: { operation: ['searchAds', 'getHeadlineBank', 'getScriptHooks'] },
                },
            },
            {
                displayName: 'Platform',
                name: 'platform',
                type: 'options',
                default: 'all',
                options: PLATFORM_OPTIONS,
                description: 'Ad network filter.',
                displayOptions: {
                    show: { operation: ['searchAds', 'getHeadlineBank', 'listCategories'] },
                },
            },
            {
                displayName: 'Platform',
                name: 'exactPlatform',
                type: 'options',
                default: 'newsbreak',
                required: true,
                options: SINGLE_PLATFORM_OPTIONS,
                description: 'Exact ad network for the target ad.',
                displayOptions: {
                    show: { operation: ['getAdEvidence', 'getFunnel'] },
                },
            },
            {
                displayName: 'Ad ID',
                name: 'id',
                type: 'string',
                default: '',
                required: true,
                description: 'Ad ID returned by Search Ads.',
                displayOptions: {
                    show: { operation: ['getAdEvidence', 'getFunnel', 'getTranscript'] },
                },
            },
            {
                displayName: 'Format',
                name: 'format',
                type: 'options',
                default: 'all',
                options: [
                    { name: 'All Formats', value: 'all' },
                    { name: 'Image', value: 'image' },
                    { name: 'Video', value: 'video' },
                ],
                displayOptions: {
                    show: { operation: ['searchAds', 'getHeadlineBank'] },
                },
            },
            {
                displayName: 'Category',
                name: 'category',
                type: 'string',
                default: '',
                description: 'Vertical category slug from List Categories.',
                displayOptions: {
                    show: { operation: ['searchAds', 'getHeadlineBank', 'getScriptHooks', 'listCategories'] },
                },
            },
            {
                displayName: 'Subcategory',
                name: 'subcategory',
                type: 'string',
                default: '',
                description: 'Vertical subcategory slug from List Categories.',
                displayOptions: {
                    show: { operation: ['searchAds', 'getHeadlineBank', 'getScriptHooks'] },
                },
            },
            {
                displayName: 'Sort',
                name: 'sort',
                type: 'options',
                default: 'newest',
                options: [
                    { name: 'Newest', value: 'newest' },
                    { name: 'Longest Running', value: 'longest_running' },
                    { name: 'Most Seen', value: 'most_seen' },
                ],
                displayOptions: {
                    show: { operation: ['searchAds', 'getHeadlineBank', 'getScriptHooks'] },
                },
            },
            {
                displayName: 'Recency Window (days)',
                name: 'days',
                type: 'options',
                default: 'all',
                options: [
                    { name: 'All Time', value: 'all' },
                    { name: 'Last 7 Days', value: '7' },
                    { name: 'Last 30 Days', value: '30' },
                    { name: 'Last 90 Days', value: '90' },
                ],
                displayOptions: {
                    show: { operation: ['searchAds', 'getHeadlineBank', 'getScriptHooks'] },
                },
            },
            {
                displayName: 'Minimum Run Span (minDays)',
                name: 'minDays',
                type: 'options',
                default: 'all',
                options: [
                    { name: 'Any', value: 'all' },
                    { name: '7+ Days', value: '7' },
                    { name: '30+ Days', value: '30' },
                    { name: '90+ Days', value: '90' },
                ],
                displayOptions: {
                    show: { operation: ['searchAds', 'getHeadlineBank', 'getScriptHooks'] },
                },
            },
            {
                displayName: 'Minimum Sightings',
                name: 'minSightings',
                type: 'options',
                default: 'all',
                options: [
                    { name: 'Any', value: 'all' },
                    { name: '2+', value: '2' },
                    { name: '5+', value: '5' },
                    { name: '10+', value: '10' },
                    { name: '25+', value: '25' },
                    { name: '50+', value: '50' },
                    { name: '100+', value: '100' },
                ],
                displayOptions: {
                    show: { operation: ['searchAds', 'getHeadlineBank', 'getScriptHooks'] },
                },
            },
            {
                displayName: 'Search In',
                name: 'searchIn',
                type: 'options',
                default: 'all',
                options: [
                    { name: 'All Metadata', value: 'all' },
                    { name: 'Spoken Transcript (Rumble Video)', value: 'transcript' },
                ],
                displayOptions: {
                    show: { operation: ['searchAds', 'getScriptHooks'] },
                },
            },
            {
                displayName: 'Limit',
                name: 'limit',
                type: 'number',
                default: 10,
                description: 'Maximum results to return (script-hooks supports 1-10).',
                displayOptions: {
                    show: { operation: ['getHeadlineBank', 'getScriptHooks'] },
                },
            },
            {
                displayName: 'Deduplicate Headlines',
                name: 'dedupe',
                type: 'boolean',
                default: true,
                displayOptions: {
                    show: { operation: ['getHeadlineBank'] },
                },
            },
            {
                displayName: 'Segment Offset',
                name: 'segmentOffset',
                type: 'number',
                default: 0,
                description: 'Zero-based transcript segment offset (0-1000).',
                displayOptions: {
                    show: { operation: ['getTranscript'] },
                },
            },
            {
                displayName: 'Slice Script Hooks',
                name: 'sliceScriptHooks',
                type: 'boolean',
                default: true,
                description: 'Include parsed opening, body, and CTA hook slices.',
                displayOptions: {
                    show: { operation: ['getTranscript'] },
                },
            },
            {
                displayName: 'Pagination Cursor',
                name: 'cursor',
                type: 'string',
                default: '',
                description: 'Opaque cursor returned by a previous call.',
                displayOptions: {
                    show: { operation: ['searchAds', 'getHeadlineBank', 'getScriptHooks'] },
                },
            },
        ],
    };
    async execute() {
        const items = this.getInputData();
        const returnData = [];
        let creds = {};
        try {
            creds = (await this.getCredentials('swipeHarborApi')) ?? {};
        }
        catch {
            creds = {};
        }
        const clientConfig = {
            baseUrl: typeof creds.baseUrl === 'string' && creds.baseUrl.trim()
                ? creds.baseUrl.trim()
                : client_1.DEFAULT_SWIPEHARBOR_BASE_URL,
            apiToken: typeof creds.apiToken === 'string' ? creds.apiToken : '',
            authHeader: (creds.authHeader === 'x-api-key' ? 'x-api-key' : 'bearer'),
        };
        for (let i = 0; i < items.length; i++) {
            try {
                const operation = this.getNodeParameter('operation', i);
                const params = {};
                if (operation === 'domainPulse') {
                    params.domain = String(this.getNodeParameter('domain', i, '') ?? '');
                }
                else if (operation === 'getAdEvidence' || operation === 'getFunnel') {
                    params.platform = String(this.getNodeParameter('exactPlatform', i, '') ?? '');
                    params.id = String(this.getNodeParameter('id', i, '') ?? '');
                }
                else if (operation === 'getTranscript') {
                    params.platform = 'rumble';
                    params.id = String(this.getNodeParameter('id', i, '') ?? '');
                    params.segmentOffset = Number(this.getNodeParameter('segmentOffset', i, 0));
                    params.sliceScriptHooks = Boolean(this.getNodeParameter('sliceScriptHooks', i, true));
                }
                else if (operation === 'listCategories') {
                    params.platform = String(this.getNodeParameter('platform', i, 'all') ?? 'all');
                    params.category = String(this.getNodeParameter('category', i, '') ?? '');
                }
                else {
                    params.q = String(this.getNodeParameter('q', i, '') ?? '');
                    params.category = String(this.getNodeParameter('category', i, '') ?? '');
                    params.subcategory = String(this.getNodeParameter('subcategory', i, '') ?? '');
                    params.sort = String(this.getNodeParameter('sort', i, 'newest') ?? 'newest');
                    params.days = String(this.getNodeParameter('days', i, 'all') ?? 'all');
                    params.minDays = String(this.getNodeParameter('minDays', i, 'all') ?? 'all');
                    params.minSightings = String(this.getNodeParameter('minSightings', i, 'all') ?? 'all');
                    params.cursor = String(this.getNodeParameter('cursor', i, '') ?? '');
                    if (operation === 'searchAds' || operation === 'getHeadlineBank') {
                        params.platform = String(this.getNodeParameter('platform', i, 'all') ?? 'all');
                        params.format = String(this.getNodeParameter('format', i, 'all') ?? 'all');
                    }
                    if (operation === 'searchAds' || operation === 'getScriptHooks') {
                        params.searchIn = String(this.getNodeParameter('searchIn', i, 'all') ?? 'all');
                    }
                    if (operation === 'getHeadlineBank' || operation === 'getScriptHooks') {
                        params.limit = Number(this.getNodeParameter('limit', i, 10));
                    }
                    if (operation === 'getHeadlineBank') {
                        params.dedupe = Boolean(this.getNodeParameter('dedupe', i, true));
                    }
                }
                const result = await (0, client_1.executeSwipeHarborOperation)(operation, params, clientConfig);
                returnData.push({
                    json: result,
                    pairedItem: { item: i },
                });
            }
            catch (error) {
                if (this.continueOnFail()) {
                    const err = error;
                    returnData.push({
                        json: {
                            ok: false,
                            error: err.message,
                            code: err.code ?? 'SWIPEHARBOR_ERROR',
                            status: err.status ?? 0,
                            endpoint: err.endpoint ?? '',
                        },
                        pairedItem: { item: i },
                    });
                    continue;
                }
                throw error;
            }
        }
        return [returnData];
    }
}
exports.SwipeHarbor = SwipeHarbor;
