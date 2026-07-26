import {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class NavigeApi implements ICredentialType {
  name = 'navigeApi';
  displayName = 'Navige API';
  documentationUrl = 'https://navige.ai/technical.html';
  properties: INodeProperties[] = [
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

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        'x-api-key': '={{$credentials.apiKey}}',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: '={{$credentials.baseUrl}}',
      url: '/api/stats',
    },
  };
}
