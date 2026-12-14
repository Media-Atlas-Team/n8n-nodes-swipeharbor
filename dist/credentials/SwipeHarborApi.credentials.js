"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SwipeHarborApi = void 0;
class SwipeHarborApi {
    name = 'swipeHarborApi';
    displayName = 'SwipeHarbor API';
    documentationUrl = 'https://swipeharbor.com/account#mcp';
    properties = [
        {
            displayName: 'Base URL',
            name: 'baseUrl',
            type: 'string',
            default: 'https://swipeharbor.com',
            required: true,
            description: 'SwipeHarbor hosted origin (default: https://swipeharbor.com).',
        },
        {
            displayName: 'Authentication Header',
            name: 'authHeader',
            type: 'options',
            default: 'bearer',
            options: [
                {
                    name: 'Authorization: Bearer (Recommended)',
                    value: 'bearer',
                    description: 'Standard SwipeHarbor REST API v1 Bearer token (shmcp_...).',
                },
                {
                    name: 'x-api-key Header',
                    value: 'x-api-key',
                    description: 'Send token via x-api-key header for gateway/proxy setups.',
                },
            ],
            description: 'HTTP header format used to send the SwipeHarbor API token.',
        },
        {
            displayName: 'API Token',
            name: 'apiToken',
            type: 'string',
            typeOptions: { password: true },
            default: '',
            required: false,
            description: 'SwipeHarbor Bearer/API token from https://swipeharbor.com/account#mcp. Required for /api/v1/* endpoints; optional for public Domain Pulse.',
        },
    ];
    test = {
        request: {
            baseURL: '={{$credentials.baseUrl}}',
            url: '/api/v1/categories',
            method: 'GET',
            headers: {
                Accept: 'application/json',
                Authorization: '={{$credentials.authHeader === "x-api-key" ? undefined : "Bearer " + $credentials.apiToken}}',
                'x-api-key': '={{$credentials.authHeader === "x-api-key" ? $credentials.apiToken : undefined}}',
            },
        },
    };
}
exports.SwipeHarborApi = SwipeHarborApi;
