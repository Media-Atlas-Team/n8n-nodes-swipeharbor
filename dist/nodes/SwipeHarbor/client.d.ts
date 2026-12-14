export type SwipeHarborAuthHeader = 'bearer' | 'x-api-key';
export type SwipeHarborOperation = 'searchAds' | 'getAdEvidence' | 'getHeadlineBank' | 'getFunnel' | 'getScriptHooks' | 'getTranscript' | 'listCategories' | 'domainPulse';
export interface SwipeHarborClientConfig {
    baseUrl?: string;
    apiToken?: string;
    authHeader?: SwipeHarborAuthHeader;
    fetchImpl?: typeof fetch;
}
export interface SwipeHarborOperationParams {
    q?: string;
    platform?: string;
    format?: string;
    category?: string;
    subcategory?: string;
    sort?: string;
    days?: string;
    minDays?: string;
    minSightings?: string;
    searchIn?: string;
    cursor?: string;
    id?: string;
    limit?: number;
    dedupe?: boolean;
    segmentOffset?: number;
    sliceScriptHooks?: boolean;
    domain?: string;
}
export declare class SwipeHarborApiError extends Error {
    readonly status: number;
    readonly code: string;
    readonly endpoint: string;
    readonly retryable: boolean;
    readonly details?: unknown;
    constructor(options: {
        message: string;
        status: number;
        code: string;
        endpoint: string;
        details?: unknown;
    });
}
export declare const DEFAULT_SWIPEHARBOR_BASE_URL = "https://swipeharbor.com";
export declare function normalizeBaseUrl(raw?: string): string;
export declare function normalizeDomainInput(raw: string): string;
export declare function buildSwipeHarborRequest(operation: SwipeHarborOperation, params: SwipeHarborOperationParams, config: SwipeHarborClientConfig): {
    url: string;
    headers: Record<string, string>;
    endpoint: string;
};
export declare function executeSwipeHarborOperation(operation: SwipeHarborOperation, params: SwipeHarborOperationParams, config: SwipeHarborClientConfig): Promise<Record<string, unknown>>;
