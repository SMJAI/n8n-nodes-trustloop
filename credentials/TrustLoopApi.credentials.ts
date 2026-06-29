import {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class TrustLoopApi implements ICredentialType {
  name = 'trustLoopApi';
  displayName = 'TrustLoop API';
  documentationUrl = 'https://trustloop.live/technical.html';
  properties: INodeProperties[] = [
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
