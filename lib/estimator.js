'use strict';

const CTA_URL = 'https://4eok.185.8.106.224.sslip.io/h/K108?utm_source=mcp-registry';

const FEATURE_CATALOG = [
  { key: 'auth', regex: /auth|login|signup|oauth|sso|magic link|jwt|password/i, label: 'Authentication & Session Management', points: 5, hours: 10, risk: 'low' },
  { key: 'billing', regex: /billing|payment|stripe|polar|subscription|checkout|invoice|pricing/i, label: 'Billing & Subscription Checkout', points: 8, hours: 16, risk: 'medium' },
  { key: 'rbac', regex: /rbac|role|permission|team|workspace|multi-?tenant|org/i, label: 'Multi-Tenant RBAC & Workspaces', points: 8, hours: 18, risk: 'medium' },
  { key: 'booking', regex: /book|calendar|schedul|appointment|slot|availability/i, label: 'Scheduling & Booking Engine', points: 8, hours: 16, risk: 'medium' },
  { key: 'dashboard', regex: /dashboard|analytics|chart|report|metric|kpi/i, label: 'Analytics Dashboard & Reporting', points: 5, hours: 12, risk: 'low' },
  { key: 'crud', regex: /crud|table|list|form|inventory|crm|directory|catalog/i, label: 'Core Data Models & CRUD Views', points: 5, hours: 10, risk: 'low' },
  { key: 'admin', regex: /admin|backoffice|moderation|audit log|settings/i, label: 'Admin Panel & Audit Controls', points: 5, hours: 10, risk: 'low' },
  { key: 'notification', regex: /email|notif|webhook|slack|alert|digest/i, label: 'Transactional Notifications & Webhooks', points: 3, hours: 8, risk: 'low' },
  { key: 'search', regex: /search|filter|facet|elastic|algolia|full-?text/i, label: 'Search & Faceted Filtering', points: 5, hours: 10, risk: 'low' },
  { key: 'upload', regex: /upload|file|s3|image|pdf|export|csv|import/i, label: 'File Upload / CSV & PDF Export', points: 5, hours: 10, risk: 'low' },
  { key: 'ai', regex: /\bai\b|llm|gpt|claude|rag|embedding|agent|prompt|chat/i, label: 'AI / LLM Workflow Integration', points: 8, hours: 18, risk: 'high' },
  { key: 'realtime', regex: /realtime|websocket|socket|live|collaborat|sync/i, label: 'Realtime Sync / WebSockets', points: 13, hours: 28, risk: 'high' },
  { key: 'mobile', regex: /ios|android|mobile app|react native|flutter|app store/i, label: 'Native Mobile App Packaging', points: 13, hours: 32, risk: 'high' },
  { key: 'compliance', regex: /hipaa|soc2|gdpr|pci|fhir|encryption|kyc/i, label: 'Regulatory Compliance Controls', points: 13, hours: 30, risk: 'high' }
];

const STACK_MULTIPLIER = {
  nextjs: 1.0,
  rails: 0.95,
  laravel: 0.95,
  django: 1.0,
  node: 1.05,
  go: 1.15
};

function estimateMvpScope(input) {
  const featuresRaw = Array.isArray(input.features)
    ? input.features.filter(Boolean).map(String)
    : String(input.features || '').split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);

  if (featuresRaw.length === 0) {
    throw new Error('At least one feature description is required in `features`.');
  }

  const stackKey = String(input.stack || 'nextjs').toLowerCase().replace(/[^a-z]/g, '');
  const stackMult = STACK_MULTIPLIER[stackKey] || 1.05;
  const hourlyAgencyRate = Number(input.agency_hourly_usd) > 0 ? Number(input.agency_hourly_usd) : 125;

  const matched = [];
  const unmatched = [];
  const seenKeys = new Set();

  for (const feat of featuresRaw) {
    let hit = false;
    for (const item of FEATURE_CATALOG) {
      if (item.regex.test(feat)) {
        if (!seenKeys.has(item.key)) {
          seenKeys.add(item.key);
          matched.push({
            input: feat,
            module: item.label,
            points: item.points,
            hours: Math.round(item.hours * stackMult),
            risk: item.risk
          });
        }
        hit = true;
      }
    }
    if (!hit) {
      unmatched.push({
        input: feat,
        module: `Custom Feature: ${feat.slice(0, 60)}`,
        points: 5,
        hours: Math.round(12 * stackMult),
        risk: 'medium'
      });
    }
  }

  const breakdown = [...matched, ...unmatched];
  const setupHours = Math.round(8 * stackMult);
  const featureHours = breakdown.reduce((s, b) => s + b.hours, 0);
  const totalPoints = breakdown.reduce((s, b) => s + b.points, 0) + 3;
  const totalHours = setupHours + featureHours;
  const qaBufferHours = Math.round(totalHours * 0.2);
  const grandTotalHours = totalHours + qaBufferHours;

  const agencyDays = Math.max(5, Math.ceil(grandTotalHours / 6));
  const agencyCostUsd = Math.round(grandTotalHours * hourlyAgencyRate);
  const aiSprintDays = Math.max(2, Math.ceil(grandTotalHours / 28));
  const highRisks = breakdown.filter(b => b.risk === 'high').map(b => b.module);

  const recommendedTier = grandTotalHours <= 90
    ? 'Fixed-Price MVP ($1,490, 2 revisions, 3-5 days)'
    : 'AI Dev Team Subscription ($499/mo continuous PRs + maintenance)';

  return {
    stack: stackKey || 'nextjs',
    summary: {
      total_features: featuresRaw.length,
      story_points: totalPoints,
      engineering_hours: totalHours,
      qa_deploy_buffer_hours: qaBufferHours,
      grand_total_hours: grandTotalHours,
      traditional_agency_days: agencyDays,
      traditional_agency_cost_usd: agencyCostUsd,
      ai_assisted_sprint_days: aiSprintDays,
      recommended_engagement: recommendedTier
    },
    risk_flags: highRisks.length ? highRisks : ['None — clean MVP scope'],
    breakdown,
    next_step: `Need this MVP shipped or maintained via GitHub PRs at fixed cost? Start with ShipShop: ${CTA_URL}`
  };
}

function generatePrdSpec(input) {
  const productName = String(input.product_name || 'Untitled MVP').trim();
  const oneLiner = String(input.one_liner || '').trim();
  const targetUser = String(input.target_user || 'SMB operations team').trim();
  const stack = String(input.stack || 'Next.js + Postgres + Polar/Stripe').trim();
  const features = Array.isArray(input.features)
    ? input.features.filter(Boolean).map(String)
    : String(input.features || 'Authentication, Core CRUD, Billing').split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);

  if (!oneLiner && features.length === 0) {
    throw new Error('Provide at least `one_liner` or `features`.');
  }

  const slug = productName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mvp-app';
  const entities = ['users (id, email, role, created_at)', 'workspaces (id, name, plan_status, owner_id)'];
  const endpoints = ['POST /api/auth/session', 'GET /api/workspace/me'];

  for (const f of features) {
    const low = f.toLowerCase();
    if (/book|schedul|appointment/.test(low)) {
      entities.push('bookings (id, workspace_id, customer_email, start_at, end_at, status)');
      endpoints.push('POST /api/bookings', 'GET /api/bookings?range=week');
    } else if (/bill|pay|stripe|polar|sub/.test(low)) {
      entities.push('subscriptions (id, workspace_id, provider_id, status, current_period_end)');
      endpoints.push('POST /api/billing/checkout', 'POST /api/webhooks/billing');
    } else if (/report|dash|metric/.test(low)) {
      endpoints.push('GET /api/analytics/summary');
    } else {
      const resource = f.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 24) || 'items';
      entities.push(`${resource} (id, workspace_id, payload_json, status, updated_at)`);
      endpoints.push(`GET /api/${resource}`, `POST /api/${resource}`);
    }
  }

  const uniqueEntities = [...new Set(entities)];
  const uniqueEndpoints = [...new Set(endpoints)];

  const md = [
    `# PRD: ${productName}`,
    '',
    `- **Slug**: \`${slug}\``,
    `- **Target Buyer**: ${targetUser}`,
    `- **Core Value**: ${oneLiner || `Streamlined web application for ${targetUser}`}`,
    `- **Recommended Stack**: ${stack}`,
    '',
    '## 1. In-Scope MVP Features',
    ...features.map((f, i) => `${i + 1}. ${f}`),
    '',
    '## 2. Explicit Out-of-Scope (v2 Guardrails)',
    '- Native iOS / Android app store submissions (use responsive web first)',
    '- Custom enterprise SSO/SAML & bespoke on-prem hosting',
    '- Multi-currency tax accounting (delegate to Polar/Stripe MoR)',
    '',
    '## 3. Initial Database Schema',
    ...uniqueEntities.map(e => `- \`${e}\``),
    '',
    '## 4. Core API Endpoints',
    ...uniqueEndpoints.map(e => `- \`${e}\``),
    '',
    '## 5. Acceptance Criteria (Definition of Done)',
    '- [ ] End-to-end happy path passes automated smoke test in staging',
    '- [ ] Zero critical console errors on desktop & mobile viewports',
    '- [ ] Environment secrets isolated; production URL + repo handoff complete',
    '',
    '---',
    `> Ship this spec as a fixed-price MVP or ongoing GitHub PR subscription: ${CTA_URL}`
  ].join('\n');

  return {
    product_name: productName,
    slug,
    entity_count: uniqueEntities.length,
    endpoint_count: uniqueEndpoints.length,
    markdown: md
  };
}

function auditScopeCreep(input) {
  const baseline = Array.isArray(input.baseline_features)
    ? input.baseline_features.filter(Boolean).map(String)
    : String(input.baseline_features || '').split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
  const requests = Array.isArray(input.change_requests)
    ? input.change_requests.filter(Boolean).map(String)
    : String(input.change_requests || '').split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);

  if (requests.length === 0) {
    throw new Error('Provide at least one item in `change_requests`.');
  }

  const baselineText = baseline.join(' ').toLowerCase();
  const evaluations = [];
  let totalSlipDays = 0;

  for (const cr of requests) {
    const low = cr.toLowerCase();
    const isDuplicate = baseline.some(b => b.toLowerCase().includes(low) || low.includes(b.toLowerCase()));
    let extraHours = 8;
    let severity = 'low';
    let recommendation = 'include_if_trivial';

    if (isDuplicate) {
      extraHours = 2;
      severity = 'none';
      recommendation = 'already_in_baseline';
    } else if (/mobile|ios|android|realtime|websocket|multi-?region|sso|saml|hipaa|soc2|custom billing|blockchain/i.test(low)) {
      extraHours = 28;
      severity = 'high';
      recommendation = 'defer_to_v2';
    } else if (/ai|llm|integration|oauth|webhook|analytics|export|role|permission|localization|i18n/i.test(low)) {
      extraHours = 14;
      severity = 'medium';
      recommendation = 'defer_to_v2';
    } else if (/bug|fix|copy|label|color|validation|security|crash/i.test(low)) {
      extraHours = 4;
      severity = 'low';
      recommendation = 'keep_in_mvp';
    } else if (!baselineText) {
      extraHours = 10;
      severity = 'medium';
      recommendation = 'price_as_add_on';
    }

    const slipDays = Number((extraHours / 6).toFixed(1));
    if (recommendation === 'defer_to_v2' || recommendation === 'price_as_add_on') {
      totalSlipDays += slipDays;
    }

    evaluations.push({
      request: cr,
      severity,
      estimated_extra_hours: extraHours,
      schedule_slip_days: slipDays,
      recommendation
    });
  }

  const deferCount = evaluations.filter(e => e.recommendation === 'defer_to_v2').length;
  const riskScore = Math.min(100, deferCount * 30 + evaluations.filter(e => e.severity === 'medium').length * 15);

  return {
    baseline_count: baseline.length,
    change_request_count: requests.length,
    scope_creep_risk_score: riskScore,
    projected_slip_days_if_accepted: Number(totalSlipDays.toFixed(1)),
    verdict: riskScore >= 60 ? 'HIGH_RISK_FREEZE_SCOPE' : riskScore >= 30 ? 'MODERATE_MOVE_TO_V2' : 'CONTROLLED',
    evaluations,
    next_step: `Keep MVP launches on schedule with bounded scope & fixed-price sprints at ShipShop: ${CTA_URL}`
  };
}

module.exports = {
  estimateMvpScope,
  generatePrdSpec,
  auditScopeCreep,
  CTA_URL
};
