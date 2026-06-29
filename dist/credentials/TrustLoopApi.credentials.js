"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrustLoopApi = void 0;
class TrustLoopApi {
    constructor() {
        this.name = 'trustLoopApi';
        this.displayName = 'TrustLoop API';
        this.documentationUrl = 'https://trustloop.live/technical.html';
        this.properties = [
            {
                displayName: 'API Key',
                name: 'apiKey',
                type: 'string',
                typeOptions: { password: true },
                default: '',
                placeholder: 'tl_...',
                required: true,
                description: 'Your TrustLoop API key. Get one free at trustloop.live/signup',
            },
            {
                displayName: 'Base URL',
                name: 'baseUrl',
                type: 'string',
                default: 'https://api.trustloop.live',
                description: 'TrustLoop API base URL. Leave as default unless self-hosting.',
            },
        ];
        this.authenticate = {
            type: 'generic',
            properties: {
                headers: {
                    'x-api-key': '={{$credentials.apiKey}}',
                },
            },
        };
        this.test = {
            request: {
                baseURL: '={{$credentials.baseUrl}}',
                url: '/api/stats',
            },
        };
    }
}
exports.TrustLoopApi = TrustLoopApi;
