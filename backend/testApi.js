// Standalone verification script for the CloudPulse service API.
// Uses native fetch (Node 18+). Requires the backend server to be running.
// Usage: node testApi.js
// Base URL can be overridden with the BASE_URL environment variable.

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
const API_BASE = `${BASE_URL}/api`;

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`PASS: ${message}`);
  } else {
    failed++;
    console.log(`FAIL: ${message}`);
  }
}

async function request(method, path, body) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await response.json();
  } catch {
    // response may not be JSON
  }
  return { status: response.status, json };
}

async function main() {
  // 1. Create a service
  const createPayload = {
    name: 'Test Service',
    url: 'https://httpbin.org/status/200',
    environment: 'Development',
    expectedStatus: 200,
  };
  const createRes = await request('POST', '/api/services', createPayload);
  assert(createRes.status === 201, `create service returns 201 (got ${createRes.status})`);
  if (!createRes.json || !createRes.json.success || !createRes.json.data || !createRes.json.data._id) {
    console.log('FAIL: create service response missing data.data._id');
    failed++;
    process.exit(1);
  }
  const serviceId = createRes.json.data._id;
  console.log(`PASS: created service id=${serviceId}`);

  // 2. Ping a healthy endpoint
  const pingRes = await request('POST', `/api/services/${serviceId}/ping`);
  assert(pingRes.status === 200, `ping healthy returns 200 (got ${pingRes.status})`);
  if (pingRes.json && pingRes.json.data) {
    assert(pingRes.json.data.service.currentStatus === 'UP', 'healthy service currentStatus is UP');
    assert(pingRes.json.data.log.isUp === true, 'healthy ping log.isUp is true');
  } else {
    console.log('FAIL: ping healthy response missing data');
    failed++;
  }

  // 3. Ping a failing endpoint (returns HTTP 500 while expected 200)
  const failPayload = {
    name: 'Failing Service',
    url: 'https://httpbin.org/status/500',
    environment: 'Development',
    expectedStatus: 200,
  };
  const failCreateRes = await request('POST', '/api/services', failPayload);
  if (failCreateRes.status !== 201) {
    console.log(`FAIL: failed service create failed (${failCreateRes.status})`);
    failed++;
    process.exit(1);
  }
  const failServiceId = failCreateRes.json.data._id;

  const failPingRes = await request('POST', `/api/services/${failServiceId}/ping`);
  assert(failPingRes.status === 200, `ping failing returns 200 (got ${failPingRes.status})`);
  if (failPingRes.json && failPingRes.json.data) {
    assert(failPingRes.json.data.service.currentStatus === 'DOWN', 'failing service currentStatus is DOWN');
    assert(failPingRes.json.data.log.isUp === false, 'failing ping log.isUp is false');
  } else {
    console.log('FAIL: ping failing response missing data');
    failed++;
  }

  // 4. Fetch logs for the test service
  const logsRes = await request('GET', `/api/services/${serviceId}/logs`);
  assert(logsRes.status === 200, `logs returns 200 (got ${logsRes.status})`);
  if (logsRes.json && logsRes.json.success) {
    assert(logsRes.json.count >= 1, `logs count >= 1 (got ${logsRes.json.count})`);
    assert(Array.isArray(logsRes.json.data) && logsRes.json.data.length >= 1, 'logs data is a non-empty array');
  } else {
    console.log('FAIL: logs response missing success');
    failed++;
  }

  // 5. Delete the test service (and the failing service, for cleanup)
  const deleteRes = await request('DELETE', `/api/services/${serviceId}`);
  assert(deleteRes.status === 200, `delete returns 200 (got ${deleteRes.status})`);
  if (deleteRes.json && deleteRes.json.message === 'Service removed') {
    console.log('PASS: delete message is "Service removed"');
  } else {
    console.log('FAIL: delete response message unexpected');
    failed++;
  }

  const deleteFailRes = await request('DELETE', `/api/services/${failServiceId}`);
  assert(deleteFailRes.status === 200, `cleanup delete of failing service returns 200 (got ${deleteFailRes.status})`);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error('Script error:', err);
  process.exit(1);
});
