"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Navige = void 0;
const n8n_workflow_1 = require("n8n-workflow");
// Rebuilt against the current gateway (api.navige.ai), not the old
// TrustLoop-era API this package originally targeted. Only two operations
// are exposed, both intentionally: they're the only capabilities reachable
// with a virtual (per-agent) API key in the current architecture. The old
// version of this node also had "Get Audit Logs", "Get Stats", "Get/Decide
// Pending Approvals", and "Block Tool" — none of those have an equivalent
// today. In the current system they're all session-authenticated dashboard
// routes (a real human login, not an API key), because exposing them to a
// virtual key would mean a single leaked agent credential could also read
// an org's full audit log or trigger its kill switch — a real widening of
// what that key can do, not just a rename. Dropped rather than faked.
class Navige {
    constructor() {
        this.description = {
            displayName: 'Navige',
            name: 'navige',
            icon: 'file:navige.svg',
            group: ['transform'],
            version: 2,
            subtitle: '={{$parameter["operation"]}}',
            description: 'Get a real-time governance decision before your workflow performs an action',
            defaults: {
                name: 'Navige',
            },
            inputs: ['main'],
            outputs: ['main'],
            credentials: [
                {
                    name: 'navigeApi',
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
                            name: 'Check Governance Decision',
                            value: 'enforce',
                            description: 'Ask Navige whether this action is allowed, denied, or needs human approval, before your workflow performs it',
                            action: 'Check governance decision',
                        },
                        {
                            name: 'Check Approval Status',
                            value: 'status',
                            description: "Poll the result of a decision that came back \"pending\" (used with Wait For Decision off)",
                            action: 'Check approval status',
                        },
                    ],
                    default: 'enforce',
                },
                // ── Check Governance Decision ───────────────────────────────────────────
                {
                    displayName: 'Tool Name',
                    name: 'tool',
                    type: 'string',
                    default: '',
                    placeholder: 'send_invoice',
                    required: true,
                    description: 'Name of the action your workflow is about to take',
                    displayOptions: { show: { operation: ['enforce'] } },
                },
                {
                    displayName: 'System',
                    name: 'system',
                    type: 'string',
                    default: 'n8n',
                    description: 'Groups this action in your Navige registry — defaults to "n8n", set it to your workflow\'s name for clearer audit logs',
                    displayOptions: { show: { operation: ['enforce'] } },
                },
                {
                    displayName: 'Classification',
                    name: 'classification',
                    type: 'options',
                    options: [
                        { name: 'Auto-detect', value: '' },
                        { name: 'Read', value: 'read' },
                        { name: 'Write', value: 'write' },
                        { name: 'Destructive', value: 'destructive' },
                        { name: 'Financial', value: 'financial' },
                    ],
                    default: '',
                    description: 'How this action is classified for policy matching. Leave as auto-detect unless you need to override it.',
                    displayOptions: { show: { operation: ['enforce'] } },
                },
                {
                    displayName: 'Arguments (JSON)',
                    name: 'arguments',
                    type: 'json',
                    default: '{}',
                    description: 'Optional context stored with this decision in your audit log',
                    displayOptions: { show: { operation: ['enforce'] } },
                },
                {
                    displayName: 'Wait for Decision',
                    name: 'wait',
                    type: 'boolean',
                    default: true,
                    description: 'Whether to hold this node until an approval is resolved (up to 5 minutes). Turn off if your workflow has a shorter timeout — you\'ll get "pending" back immediately and can poll with Check Approval Status instead.',
                    displayOptions: { show: { operation: ['enforce'] } },
                },
                {
                    displayName: 'Stop Workflow If Not Allowed',
                    name: 'stopIfBlocked',
                    type: 'boolean',
                    default: true,
                    description: 'Whether to throw an error and stop the workflow on deny/rejected/expired, instead of just passing the decision through',
                    displayOptions: { show: { operation: ['enforce'] } },
                },
                // ── Check Approval Status ───────────────────────────────────────────────
                {
                    displayName: 'Approval ID',
                    name: 'approvalId',
                    type: 'string',
                    default: '',
                    required: true,
                    placeholder: '={{$json.approvalId}}',
                    description: 'The approvalId returned by a Check Governance Decision call with Wait For Decision off',
                    displayOptions: { show: { operation: ['status'] } },
                },
            ],
        };
    }
    async execute() {
        const items = this.getInputData();
        const credentials = await this.getCredentials('navigeApi');
        const baseUrl = credentials.baseUrl.replace(/\/$/, '');
        const apiKey = credentials.apiKey;
        const headers = {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        };
        const results = [];
        for (let i = 0; i < items.length; i++) {
            const operation = this.getNodeParameter('operation', i);
            try {
                let responseData = {};
                if (operation === 'enforce') {
                    const tool = this.getNodeParameter('tool', i);
                    const system = this.getNodeParameter('system', i);
                    const classification = this.getNodeParameter('classification', i);
                    const rawArgs = this.getNodeParameter('arguments', i);
                    const wait = this.getNodeParameter('wait', i);
                    const stopIfBlocked = this.getNodeParameter('stopIfBlocked', i);
                    let parsedArgs;
                    try {
                        parsedArgs = rawArgs && rawArgs !== '{}' ? (typeof rawArgs === 'string' ? JSON.parse(rawArgs) : rawArgs) : undefined;
                    }
                    catch {
                        parsedArgs = undefined;
                    }
                    const body = { tool };
                    if (system)
                        body.system = system;
                    if (classification)
                        body.classification = classification;
                    if (parsedArgs)
                        body.arguments = parsedArgs;
                    if (!wait)
                        body.wait = false;
                    const response = await this.helpers.request({
                        method: 'POST',
                        url: `${baseUrl}/enforce`,
                        headers,
                        body: JSON.stringify(body),
                    });
                    responseData = typeof response === 'string' ? JSON.parse(response) : response;
                    const decision = responseData.decision;
                    if (stopIfBlocked && ['deny', 'rejected', 'expired', 'error'].includes(decision)) {
                        const reason = responseData.reason || `Navige returned "${decision}" for tool "${tool}"`;
                        throw new n8n_workflow_1.NodeOperationError(this.getNode(), reason, { itemIndex: i });
                    }
                }
                else if (operation === 'status') {
                    const approvalId = this.getNodeParameter('approvalId', i);
                    const response = await this.helpers.request({
                        method: 'GET',
                        url: `${baseUrl}/enforce/status/${approvalId}`,
                        headers,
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
exports.Navige = Navige;
