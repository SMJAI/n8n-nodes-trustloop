# n8n-nodes-trustloop

[TrustLoop](https://trustloop.live) is AI governance infrastructure — a compliance layer that intercepts AI agent tool calls, enforces plain-English policies, and logs everything to a tamper-proof audit trail.

This community node lets you use TrustLoop directly in your n8n workflows.

## Operations

| Operation | Description |
|---|---|
| **Intercept Tool Call** | Log and govern a tool call before it executes. Returns `allowed: true/false` and stops the workflow if blocked. |
| **Get Audit Logs** | Fetch the audit log of all tool calls with optional status filter. |
| **Get Stats** | Get usage statistics and per-agent breakdown. |
| **Get Pending Approvals** | List tool calls currently awaiting human approval. |
| **Decide on Approval** | Approve or deny a pending tool call. |
| **Block Tool** | Instantly kill-switch a tool so all agents are blocked. |

## Installation

In your n8n instance, go to **Settings → Community Nodes → Install** and enter:

```
n8n-nodes-trustloop
```

## Credentials

You need a TrustLoop API key. Get one free at [trustloop.live/signup](https://trustloop.live/signup).

Set up the **TrustLoop API** credential in n8n with your API key (`tl_...`).

## Example: Govern an AI tool call

1. Add a **TrustLoop** node to your workflow
2. Select operation **Intercept Tool Call**
3. Set **Tool Name** to the tool your agent is about to call (e.g. `send_email`)
4. Set **Arguments** to the tool arguments from the previous node
5. Enable **Stop Workflow If Blocked** — TrustLoop will halt the workflow if your governance rules block the action

The node outputs the full TrustLoop decision object including `allowed`, `status`, and `message`.

## Links

- Website: [trustloop.live](https://trustloop.live)
- Documentation: [trustloop.live/technical.html](https://trustloop.live/technical.html)
- Dashboard: [app.trustloop.live](https://app.trustloop.live)
