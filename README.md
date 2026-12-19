# MVP Spec & Software Scope Estimator MCP (`mvp-spec-estimator-mcp`)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-qordjr2037-ctrl-mvp-spec-estimator-mcp-b3d531b3/badge.svg)](https://www.tensorblock.co/mcp/servers/github-qordjr2037-ctrl-mvp-spec-estimator-mcp-b3d531b3)

[![mvp-spec-estimator-mcp MCP server](https://glama.ai/mcp/servers/qordjr2037-ctrl/mvp-spec-estimator-mcp/badges/score.svg)](https://glama.ai/mcp/servers/qordjr2037-ctrl/mvp-spec-estimator-mcp)

An **offline, zero-dependency MCP server** and **free browser tool** that estimates MVP software scope, generates engineering-ready PRDs, and audits scope creep for Next.js, Rails, Laravel, and Django web apps.

- **Free Browser Estimator (No Login)**: https://qordjr2037-ctrl.github.io/mvp-spec-estimator-mcp/
- **Fixed-Price MVP & AI Dev Team Subscription (ShipShop)**: https://4eok.185.8.106.224.sslip.io/h/K108?utm_source=mcp-registry
- **Official MCP Registry**: `io.github.qordjr2037-ctrl/mvp-spec-estimator-mcp`

## Tools

1. **`estimate_mvp_scope`**: Calculates story points, engineering hours, QA/deploy buffer, traditional agency cost vs AI-assisted sprint timeline, and high-risk scope flags.
2. **`generate_prd_spec`**: Generates a Markdown PRD with in-scope features, explicit v2 out-of-scope guardrails, initial database schema, API endpoints, and Definition of Done.
3. **`audit_scope_creep`**: Evaluates incoming change requests against your locked baseline MVP spec to classify `keep_in_mvp` vs `defer_to_v2`, schedule slip days, and scope-creep risk score.

## Quick Start (Claude Desktop / Cursor / VS Code)

### Option A: `.mcpb` Desktop Bundle
Download `mvp-spec-estimator-mcp-0.1.0.mcpb` from [GitHub Releases](https://github.com/qordjr2037-ctrl/mvp-spec-estimator-mcp/releases) and open it in Claude Desktop.

### Option B: Local Node (stdio)
```json
{
  "mcpServers": {
    "mvp-spec-estimator": {
      "command": "node",
      "args": ["/path/to/mvp-spec-estimator-mcp/bin/mvp-spec-estimator-mcp.js"]
    }
  }
}
```

## Run Tests
```bash
npm test
```

## Need Your MVP Built or Maintained?
Turn your generated PRD into production GitHub PRs with **ShipShop** — fixed-price MVP builds ($1,490) or ongoing AI dev team maintenance ($499/mo):
👉 https://4eok.185.8.106.224.sslip.io/h/K108?utm_source=mcp-registry

## License
MIT
