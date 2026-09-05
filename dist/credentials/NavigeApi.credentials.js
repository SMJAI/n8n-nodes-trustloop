"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NavigeApi = void 0;
class NavigeApi {
    constructor() {
        this.name = 'navigeApi';
        this.displayName = 'Navige API';
        this.documentationUrl = 'https://navige.ai/setup.html';
        this.properties = [
            {
                displayName: 'API Key',
                name: 'apiKey',
                type: 'string',
                typeOptions: { password: true },
                default: '',
                placeholder: 'nv_...',
                required: true,
                description: 'A virtual key from an agent in your Navige dashboard (Agents → + New agent). Each key is scoped to one agent.',
            },
            {
                displayName: 'Base URL',
                name: 'baseUrl',
                type: 'string',
                default: 'https://api.navige.ai',
                description: 'Navige gateway base URL. Leave as default unless self-hosting.',
            },
        ];
        // No credential test endpoint: the current gateway (api.navige.ai) has no
        // read-only "validate this key" route that doesn't either require a real
        // resource id or write a new audit/registry row as a side effect. Rather
        // than fake a test against a side-effecting endpoint, this is left
        // unimplemented — n8n's node itself is the real test.
        this.authenticate = {
            type: 'generic',
            properties: {
                headers: {
                    Authorization: '=Bearer {{$credentials.apiKey}}',
                },
            },
        };
    }
}
exports.NavigeApi = NavigeApi;
