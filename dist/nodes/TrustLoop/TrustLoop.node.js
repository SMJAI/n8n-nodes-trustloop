"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TrustLoop = void 0;
const n8n_workflow_1 = require("n8n-workflow");
class TrustLoop {
    constructor() {
        this.description = {
            displayName: 'TrustLoop',
            name: 'trustLoop',
            icon: 'file:trustloop.svg',
            group: ['transform'],
            version: 1,
            subtitle: '={{$parameter["operation"]}}',
            description: 'Intercept AI tool calls, fetch audit logs, and get usage stats via TrustLoop governance infrastructure',
            defaults: {
                name: 'TrustLoop',
            },
            inputs: ['main'],
            outputs: ['main'],
            credentials: [
                {
                    name: 'trustLoopApi',
                    required: true,
                },
            ],
            properties: [
                {
                    displayName: 'Operation',
                    name: 'operation',
                    type: 'options',
                    noDataExpression: true,
                    options: [
                        {
                            name: 'Intercept Tool Call',
                            value: 'intercept',
                            description: 'Log and govern an AI tool call before it executes',
                            action: 'Intercept an AI tool call',
                        },
                        {
                            name: 'Get Audit Logs',
                            value: 'getLogs',
                            description: 'Fetch the audit log of all tool calls',
                            action: 'Get audit logs',
                        },
                        {
                            name: 'Get Stats',
                            value: 'getStats',
                            description: 'Get usage statistics and agent breakdown',
                            action: 'Get stats',
                        },
                        {
                            name: 'Get Pending Approvals',
                            value: 'getPending',
                            description: 'List tool calls currently awaiting human approval',
                            action: 'Get pending approvals',
                        },
                        {
                            name: 'Decide on Approval',
                            value: 'decide',
                            description: 'Approve or deny a pending tool call',
                            action: 'Decide on approval',
                        },
                        {
                            name: 'Block Tool',
                            value: 'blockTool',
                            description: 'Instantly kill-switch a tool so all agents are blocked from calling it',
                            action: 'Block a tool',
                        },
                    ],
                    default: 'intercept',
                },
                // ── Intercept ────────────────────────────────────────────────────────────
                {
                    displayName: 'Tool Name',
                    name: 'toolName',
                    type: 'string',
                    default: '',
                    placeholder: 'send_email',
                    required: true,
                    description: 'Name of the tool being called',
                    displayOptions: {
                        show: { operation: ['intercept'] },
                    },
                },
                {
                    displayName: 'Arguments (JSON)',
                    name: 'arguments',
                    type: 'json',
                    default: '{}',
                    description: 'The arguments being passed to the tool, as a JSON object',
                    displayOptions: {
                        show: { operation: ['intercept'] },
                    },
                },
                {
                    displayName: 'Agent Name',
                    name: 'agentName',
                    type: 'string',
                    default: '',
                    placeholder: 'my-n8n-agent',
                    description: 'Tag this call to a specific agent for per-agent reporting',
                    displayOptions: {
                        show: { operation: ['intercept', 'blockTool'] },
                    },
                },
                {
                    displayName: 'Stop Workflow If Blocked',
                    name: 'stopIfBlocked',
                    type: 'boolean',
                    default: true,
                    description: 'Whether to throw an error and stop the workflow when TrustLoop blocks the tool call',
                    displayOptions: {
                        show: { operation: ['intercept'] },
                    },
                },
                // ── Get Logs ─────────────────────────────────────────────────────────────
                {
                    displayName: 'Limit',
                    name: 'limit',
                    type: 'number',
                    default: 50,
                    description: 'Max number of log entries to return',
                    displayOptions: {
                        show: { operation: ['getLogs'] },
                    },
                },
                {
                    displayName: 'Filter by Status',
                    name: 'statusFilter',
                    type: 'options',
                    options: [
                        { name: 'All', value: '' },
                        { name: 'Allowed', value: 'ALLOWED' },
                        { name: 'Blocked', value: 'BLOCKED' },
                        { name: 'Pending', value: 'PENDING' },
                    ],
                    default: '',
                    description: 'Filter log entries by decision status',
                    displayOptions: {
                        show: { operation: ['getLogs'] },
                    },
                },
                // ── Decide ───────────────────────────────────────────────────────────────
                {
                    displayName: 'Approval ID',
                    name: 'approvalId',
                    type: 'string',
                    default: '',
                    required: true,
                    description: 'The ID of the pending approval to decide on',
                    displayOptions: {
                        show: { operation: ['decide'] },
                    },
                },
                {
                    displayName: 'Decision',
                    name: 'decision',
                    type: 'options',
                    options: [
                        { name: 'Approve', value: 'approved' },
                        { name: 'Deny', value: 'denied' },
                    ],
                    default: 'approved',
                    required: true,
                    displayOptions: {
                        show: { operation: ['decide'] },
                    },
                },
                // ── Block Tool ───────────────────────────────────────────────────────────
                {
                    displayName: 'Tool Name',
                    name: 'blockToolName',
                    type: 'string',
                    default: '',
                    placeholder: 'drop_table',
                    required: true,
                    description: 'Name of the tool to block',
                    displayOptions: {
                        show: { operation: ['blockTool'] },
                    },
                },
                {
                    displayName: 'Reason',
                    name: 'blockReason',
                    type: 'string',
                    default: '',
                    placeholder: 'Emergency: disable all DB writes',
                    description: 'Reason for blocking this tool (stored in audit log)',
                    displayOptions: {
                        show: { operation: ['blockTool'] },
                    },
                },
            ],
        };
    }
    async execute() {
        const items = this.getInputData();
        const credentials = await this.getCredentials('trustLoopApi');
        const baseUrl = credentials.baseUrl.replace(/\/$/, '');
        const apiKey = credentials.apiKey;
        const results = [];
        for (let i = 0; i < items.length; i++) {
            const operation = this.getNodeParameter('operation', i);
            const headers = {
                'x-api-key': apiKey,
                'Content-Type': 'application/json',
            };
            try {
                let responseData = {};
                if (operation === 'intercept') {
                    const toolName = this.getNodeParameter('toolName', i);
                    const rawArgs = this.getNodeParameter('arguments', i);
                    const agentName = this.getNodeParameter('agentName', i);
                    const stopIfBlocked = this.getNodeParameter('stopIfBlocked', i);
                    let parsedArgs = {};
                    try {
                        parsedArgs = typeof rawArgs === 'string' ? JSON.parse(rawArgs) : rawArgs;
                    }
                    catch {
                        parsedArgs = {};
                    }
                    const body = {
                        tool_name: toolName,
                        arguments: parsedArgs,
                    };
                    if (agentName)
                        body.agent_name = agentName;
                    const executionId = this.getExecutionId();
                    if (executionId)
                        body.n8n_execution_id = executionId;
                    const response = await this.helpers.request({
                        method: 'POST',
                        url: `${baseUrl}/api/intercept`,
                        headers,
                        body: JSON.stringify(body),
                    });
                    responseData = typeof response === 'string' ? JSON.parse(response) : response;
                    const data = responseData;
                    if (stopIfBlocked && data.allowed === false) {
                        const status = data.status;
                        const message = data.message || `Tool '${toolName}' was ${status} by TrustLoop`;
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), message, { itemIndex: i });
                    }
                }
                else if (operation === 'getLogs') {
                    const limit = this.getNodeParameter('limit', i);
                    const statusFilter = this.getNodeParameter('statusFilter', i);
                    let url = `${baseUrl}/api/logs?limit=${limit}`;
                    if (statusFilter)
                        url += `&status=${statusFilter}`;
                    const response = await this.helpers.request({ method: 'GET', url, headers });
                    responseData = typeof response === 'string' ? JSON.parse(response) : response;
                    if (Array.isArray(responseData)) {
                        return [responseData.map(item => ({ json: item }))];
                    }
                }
                else if (operation === 'getStats') {
                    const response = await this.helpers.request({
                        method: 'GET',
                        url: `${baseUrl}/api/stats`,
                        headers,
                    });
                    responseData = typeof response === 'string' ? JSON.parse(response) : response;
                }
                else if (operation === 'getPending') {
                    const response = await this.helpers.request({
                        method: 'GET',
                        url: `${baseUrl}/api/pending-approvals`,
                        headers,
                    });
                    responseData = typeof response === 'string' ? JSON.parse(response) : response;
                    if (Array.isArray(responseData)) {
                        return [responseData.map(item => ({ json: item }))];
                    }
                }
                else if (operation === 'decide') {
                    const approvalId = this.getNodeParameter('approvalId', i);
                    const decision = this.getNodeParameter('decision', i);
                    const response = await this.helpers.request({
                        method: 'POST',
                        url: `${baseUrl}/api/pending-approvals/${approvalId}/decide`,
                        headers,
                        body: JSON.stringify({ action: decision }),
                    });
                    responseData = typeof response === 'string' ? JSON.parse(response) : response;
                }
                else if (operation === 'blockTool') {
                    const blockToolName = this.getNodeParameter('blockToolName', i);
                    const blockReason = this.getNodeParameter('blockReason', i);
                    const agentName = this.getNodeParameter('agentName', i);
                    const body = {
                        tool_name: blockToolName,
                        reason: blockReason,
                    };
                    if (agentName)
                        body.agent_name = agentName;
                    const response = await this.helpers.request({
                        method: 'POST',
                        url: `${baseUrl}/api/blocked-tools`,
                        headers,
                        body: JSON.stringify(body),
                    });
                    responseData = typeof response === 'string' ? JSON.parse(response) : response;
                }
                results.push({ json: responseData });
            }
            catch (error) {
                if (this.continueOnFail()) {
                    results.push({ json: { error: error.message }, pairedItem: i });
                    continue;
                }
                throw error;
            }
        }
        return [results];
    }
}
exports.TrustLoop = TrustLoop;
