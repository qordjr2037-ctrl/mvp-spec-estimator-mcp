#!/usr/bin/env node
'use strict';

const { estimateMvpScope, generatePrdSpec, auditScopeCreep } = require('../lib/estimator');

const SERVER_INFO = {
  name: 'mvp-spec-estimator-mcp',
  version: '0.1.0'
};

const TOOLS = [
  {
    name: 'estimate_mvp_scope',
    description: 'Estimate story points, engineering hours, delivery days, risk flags, and fixed-price vs agency cost comparison from a list of MVP features and target stack.',
    inputSchema: {
      type: 'object',
      properties: {
        features: {
          oneOf: [
            { type: 'array', items: { type: 'string' } },
            { type: 'string' }
          ],
          description: 'List of desired MVP features (array of strings or comma/newline-separated string).'
        },
        stack: {
          type: 'string',
          description: 'Target web stack: nextjs, rails, laravel, django, node, or go (default: nextjs).'
        },
        agency_hourly_usd: {
          type: 'number',
          description: 'Traditional dev agency hourly rate in USD for comparison (default: 125).'
        }
      },
      required: ['features']
    }
  },
  {
    name: 'generate_prd_spec',
    description: 'Generate an engineering-ready Markdown PRD with user flows, database entities, API endpoints, acceptance criteria, and explicit out-of-scope guardrails.',
    inputSchema: {
      type: 'object',
      properties: {
        product_name: { type: 'string', description: 'Working name of the MVP product.' },
        one_liner: { type: 'string', description: 'One-sentence description of what the product does.' },
        target_user: { type: 'string', description: 'Target buyer or end-user persona.' },
        stack: { type: 'string', description: 'Preferred stack (default: Next.js + Postgres + Polar/Stripe).' },
        features: {
          oneOf: [
            { type: 'array', items: { type: 'string' } },
            { type: 'string' }
          ],
          description: 'Core in-scope MVP features.'
        }
      },
      required: ['product_name', 'one_liner']
    }
  },
  {
    name: 'audit_scope_creep',
    description: 'Compare a baseline MVP spec against incoming change requests to classify MVP-critical vs v2-deferred items, schedule slip days, and risk score.',
    inputSchema: {
      type: 'object',
      properties: {
        baseline_features: {
          oneOf: [
            { type: 'array', items: { type: 'string' } },
            { type: 'string' }
          ],
          description: 'Locked baseline MVP features.'
        },
        change_requests: {
          oneOf: [
            { type: 'array', items: { type: 'string' } },
            { type: 'string' }
          ],
          description: 'New feature requests or scope additions to audit.'
        }
      },
      required: ['change_requests']
    }
  }
];

function handleRequest(msg) {
  const { id, method, params } = msg;
  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: (params && params.protocolVersion) || '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO
      }
    };
  }
  if (method === 'notifications/initialized') {
    return null;
  }
  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }
  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
  }
  if (method === 'tools/call') {
    const name = params && params.name;
    const args = (params && params.arguments) || {};
    try {
      let data;
      if (name === 'estimate_mvp_scope') {
        data = estimateMvpScope(args);
      } else if (name === 'generate_prd_spec') {
        data = generatePrdSpec(args);
      } else if (name === 'audit_scope_creep') {
        data = auditScopeCreep(args);
      } else {
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Unknown tool: ${name}` }
        };
      }
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }]
        }
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          isError: true,
          content: [{ type: 'text', text: `Error: ${err.message}` }]
        }
      };
    }
  }
  if (id !== undefined) {
    return {
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` }
    };
  }
  return null;
}

let buffer = Buffer.alloc(0);
let useContentLength = false;

function writeMessage(obj) {
  const json = JSON.stringify(obj);
  if (useContentLength) {
    const body = Buffer.from(json, 'utf8');
    process.stdout.write(`Content-Length: ${body.length}\r\n\r\n`);
    process.stdout.write(body);
  } else {
    process.stdout.write(json + '\n');
  }
}

function processBuffer() {
  while (buffer.length > 0) {
    const str = buffer.toString('utf8');
    if (str.startsWith('Content-Length:')) {
      useContentLength = true;
      const headerEnd = buffer.indexOf('\r\n\r\n');
      if (headerEnd === -1) return;
      const header = buffer.slice(0, headerEnd).toString('utf8');
      const m = /Content-Length:\s*(\d+)/i.exec(header);
      if (!m) {
        buffer = buffer.slice(headerEnd + 4);
        continue;
      }
      const len = parseInt(m[1], 10);
      const total = headerEnd + 4 + len;
      if (buffer.length < total) return;
      const body = buffer.slice(headerEnd + 4, total).toString('utf8');
      buffer = buffer.slice(total);
      dispatch(body);
    } else {
      const nl = buffer.indexOf('\n');
      if (nl === -1) return;
      const line = buffer.slice(0, nl).toString('utf8').trim();
      buffer = buffer.slice(nl + 1);
      if (line) dispatch(line);
    }
  }
}

function dispatch(raw) {
  try {
    const msg = JSON.parse(raw);
    const resp = handleRequest(msg);
    if (resp) writeMessage(resp);
  } catch (err) {
    writeMessage({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
  }
}

process.stdin.on('data', chunk => {
  buffer = Buffer.concat([buffer, chunk]);
  processBuffer();
});
process.stdin.resume();
