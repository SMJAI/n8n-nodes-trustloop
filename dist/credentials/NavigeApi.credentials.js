"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NavigeApi = void 0;
class NavigeApi {
    constructor() {
        this.name = 'navigeApi';
        this.displayName = 'Navige API';
        this.documentationUrl = 'https://navige.ai/technical.html';
        this.properties = [
            {
                displayName: 'API Key',
                name: 'apiKey',
                type: 'string',
                typeOptions: { password: true },
                default: '',
                placeholder: 'tl_...',
                required: true,
                description: 'Your Navige API key. Get one free at navige.ai/signup',
            },
            {
                displayName: 'Base URL',
                name: 'baseUrl',
                type: 'string',
                default: 'https://api.navige.ai',
                description: 'Navige API base URL. Leave as default unless self-hosting.',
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
exports.NavigeApi = NavigeApi;
