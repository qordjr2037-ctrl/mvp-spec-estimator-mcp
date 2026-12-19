'use strict';

const assert = require('assert');
const { spawn } = require('child_process');
const path = require('path');
const { estimateMvpScope, generatePrdSpec, auditScopeCreep } = require('../lib/estimator');

async function runTests() {
  let passed = 0;

  // Test 1: estimate_mvp_scope basic
  const est = estimateMvpScope({
    features: ['User login with OAuth', 'Stripe subscription billing', 'Booking calendar', 'Admin dashboard'],
    stack: 'nextjs'
  });
  assert(est.summary.story_points > 15, 'story points should be > 15');
  assert(est.summary.traditional_agency_cost_usd > 5000, 'agency cost should be > $5000');
  assert(est.next_step.includes('/h/K108?utm_source=mcp-registry'), 'CTA URL present');
  passed++;

  // Test 2: estimate_mvp_scope high risk detection
  const estRisk = estimateMvpScope({
    features: ['Realtime collaborative whiteboard', 'Native iOS app', 'HIPAA audit logging']
  });
  assert(estRisk.risk_flags.length >= 3, 'should flag 3 high risks');
  passed++;

  // Test 3: generate_prd_spec
  const prd = generatePrdSpec({
    product_name: 'ClinicBook',
    one_liner: 'Online appointment scheduling for dental clinics',
    target_user: 'Dental practice managers',
    features: ['Booking calendar', 'Stripe deposit checkout', 'Email reminders']
  });
  assert(prd.markdown.includes('# PRD: ClinicBook'), 'PRD header');
  assert(prd.markdown.includes('POST /api/bookings'), 'bookings endpoint');
  assert(prd.markdown.includes('/h/K108?utm_source=mcp-registry'), 'PRD CTA');
  passed++;

  // Test 4: audit_scope_creep
  const creep = auditScopeCreep({
    baseline_features: ['Email login', 'Booking calendar'],
    change_requests: ['Add native iOS app', 'Add SAML enterprise SSO', 'Fix button label typo']
  });
  assert.strictEqual(creep.verdict, 'HIGH_RISK_FREEZE_SCOPE');
  assert(creep.projected_slip_days_if_accepted >= 8, 'slip days >= 8');
  passed++;

  // Test 5 & 6: stdio JSON-RPC initialize + tools/list + tools/call
  const binPath = path.join(__dirname, '..', 'bin', 'mvp-spec-estimator-mcp.js');
  const child = spawn(process.execPath, [binPath], { stdio: ['pipe', 'pipe', 'pipe'] });

  const responses = [];
  let buf = '';
  child.stdout.on('data', d => {
    buf += d.toString('utf8');
    const lines = buf.split('\n');
    buf = lines.pop();
    for (const l of lines) {
      if (l.trim()) responses.push(JSON.parse(l));
    }
  });

  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05' } }) + '\n');
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }) + '\n');
  child.stdin.write(JSON.stringify({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: { name: 'estimate_mvp_scope', arguments: { features: ['Auth', 'Billing', 'CRUD'] } }
  }) + '\n');

  await new Promise(resolve => setTimeout(resolve, 400));
  child.kill();

  assert.strictEqual(responses.length, 3, `expected 3 JSON-RPC responses, got ${responses.length}`);
  assert.strictEqual(responses[1].result.tools.length, 3, 'tools/list returns 3 tools');
  passed++;

  const callPayload = JSON.parse(responses[2].result.content[0].text);
  assert(callPayload.summary.grand_total_hours > 20, 'stdio tools/call returns valid hours');
  passed++;

  console.log(`ALL ${passed}/6 TESTS PASSED`);
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
