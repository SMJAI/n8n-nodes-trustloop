# n8n-nodes-navige

[Navige](https://navige.ai) is AI governance infrastructure — a compliance layer that intercepts AI agent tool calls, enforces plain-English policies, and logs everything to a tamper-proof audit trail.

This community node lets you use Navige directly in your n8n workflows.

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
n8n-nodes-navige
```

## Credentials

You need a Navige API key. Get one free at [navige.ai/signup](https://navige.ai/signup).

Set up the **Navige API** credential in n8n with your API key (`tl_...`).

## Example: Govern an AI tool call

1. Add a **Navige** node to your workflow
2. Select operation **Intercept Tool Call**
3. Set **Tool Name** to the tool your agent is about to call (e.g. `send_email`)
4. Set **Arguments** to the tool arguments from the previous node
5. Enable **Stop Workflow If Blocked** — Navige will halt the workflow if your governance rules block the action

The node outputs the full Navige decision object including `allowed`, `status`, and `message`.

## Links

- Website: [navige.ai](https://navige.ai)
- Documentation: [navige.ai/technical.html](https://navige.ai/technical.html)
- Dashboard: [app.navige.ai](https://app.navige.ai)
