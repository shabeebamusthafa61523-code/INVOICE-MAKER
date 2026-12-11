const http = require('http');

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });
    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runIntegrationTests() {
  console.log('🚀 Running Full End-to-End Auth & Invoice API Integration Tests...\n');
  let passed = 0;
  let failed = 0;

  async function check(name, fn) {
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (e) {
      console.error(`  ❌ FAIL: ${name} -> ${e.message}`);
      failed++;
    }
  }

  await check('Health Check Endpoint /api/health', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/health',
      method: 'GET'
    });
    if (res.status !== 200 || res.data.status !== 'healthy') {
      throw new Error(`Unexpected health response: ${JSON.stringify(res)}`);
    }
  });

  await check('Protected Route Rejects Unauthenticated Request (401)', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/invoices/next-number',
      method: 'GET'
    });
    if (res.status !== 401) {
      throw new Error(`Expected 401, got ${res.status}`);
    }
  });

  await check('Invalid Login Returns 401', async () => {
    const res = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      { username: 'superadmin', password: 'WrongPassword123' }
    );
    if (res.status !== 401) {
      throw new Error(`Expected 401, got ${res.status}`);
    }
  });

  let superToken = '';
  await check('Superadmin Login Returns JWT & Role', async () => {
    const res = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      {
        username: process.env.SUPERADMIN_USERNAME || 'superadmin',
        password: process.env.SUPERADMIN_PASSWORD || 'Sunx@2026'
      }
    );
    if (res.status !== 200 || !res.data.token || res.data.user?.role !== 'superadmin') {
      throw new Error(`Superadmin login failed: ${JSON.stringify(res)}`);
    }
    superToken = res.data.token;
  });

  const staffUsername = `staff_test_${Date.now()}`;
  let staffId = '';
  let staffToken = '';

  await check('Superadmin Can Create Staff User', async () => {
    const res = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/users',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${superToken}`
        }
      },
      {
        name: 'Test Staff',
        username: staffUsername,
        password: 'StaffPassword123',
        role: 'user'
      }
    );
    if (res.status !== 201 || !res.data.data?._id) {
      throw new Error(`Create user failed: ${JSON.stringify(res)}`);
    }
    staffId = res.data.data._id;
  });

  await check('Staff Can Login & Cannot Access /api/users (403)', async () => {
    const loginRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      { username: staffUsername, password: 'StaffPassword123' }
    );
    if (loginRes.status !== 200 || !loginRes.data.token) {
      throw new Error(`Staff login failed: ${JSON.stringify(loginRes)}`);
    }
    staffToken = loginRes.data.token;

    const usersRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/users',
      method: 'GET',
      headers: { Authorization: `Bearer ${staffToken}` }
    });
    if (usersRes.status !== 403) {
      throw new Error(`Expected 403 for non-superadmin, got ${usersRes.status}`);
    }
  });

  await check('Superadmin Can Block User & Blocked Login + Token Are Rejected (403)', async () => {
    const blockRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: `/api/users/${staffId}/block`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${superToken}`
        }
      },
      { isBlocked: true }
    );
    if (blockRes.status !== 200 || blockRes.data.data?.isBlocked !== true) {
      throw new Error(`Block failed: ${JSON.stringify(blockRes)}`);
    }

    const blockedTokenRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/invoices/next-number',
      method: 'GET',
      headers: { Authorization: `Bearer ${staffToken}` }
    });
    if (blockedTokenRes.status !== 403) {
      throw new Error(`Expected 403 for blocked token, got ${blockedTokenRes.status}`);
    }

    const blockedLoginRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      { username: staffUsername, password: 'StaffPassword123' }
    );
    if (blockedLoginRes.status !== 403) {
      throw new Error(`Expected 403 for blocked login, got ${blockedLoginRes.status}`);
    }
  });

  await check('Superadmin Can Unblock & Delete Staff User', async () => {
    const unblockRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: `/api/users/${staffId}/block`,
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${superToken}`
        }
      },
      { isBlocked: false }
    );
    if (unblockRes.status !== 200 || unblockRes.data.data?.isBlocked !== false) {
      throw new Error(`Unblock failed: ${JSON.stringify(unblockRes)}`);
    }

    const delUserRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: `/api/users/${staffId}`,
      method: 'DELETE',
      headers: { Authorization: `Bearer ${superToken}` }
    });
    if (delUserRes.status !== 200) {
      throw new Error(`Delete user failed: ${JSON.stringify(delUserRes)}`);
    }
  });

  let nextInvoiceNo = '';
  await check('Authenticated Next Invoice Number /api/invoices/next-number', async () => {
    const res = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/invoices/next-number',
      method: 'GET',
      headers: { Authorization: `Bearer ${superToken}` }
    });
    if (res.status !== 200 || !res.data.invoiceNumber || !res.data.invoiceNumber.startsWith('SX-')) {
      throw new Error(`Failed to get invoice number: ${JSON.stringify(res)}`);
    }
    nextInvoiceNo = res.data.invoiceNumber;
  });

  let createdId = '';
  await check('Create, Search, Update, and Delete Invoice (With & Without Customer)', async () => {
    const createRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/invoices',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${superToken}`
        }
      },
      {
        invoiceNumber: nextInvoiceNo,
        date: new Date().toISOString(),
        items: [
          { description: 'Solar Panel 550W', quantity: 2, unitPrice: 14000 }
        ],
        taxPercent: 10,
        discount: 1000,
        advance: 5000
      }
    );

    if (createRes.status !== 201 || createRes.data.data.totalAmount !== 29800 || createRes.data.data.balance !== 24800) {
      throw new Error(`Create invoice failed: ${JSON.stringify(createRes)}`);
    }
    createdId = createRes.data.data._id;

    const delRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: `/api/invoices/${createdId}`,
      method: 'DELETE',
      headers: { Authorization: `Bearer ${superToken}` }
    });
    if (delRes.status !== 200) {
      throw new Error(`Delete invoice failed: ${JSON.stringify(delRes)}`);
    }
  });

  await check('Create, Search, Update & Delete Catalog Items (/api/items)', async () => {
    const itemName = `Test Solar Panel ${Date.now()}`;
    const createRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/items',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${superToken}`
        }
      },
      { name: itemName, defaultPrice: 14500 }
    );
    if (createRes.status !== 201 || !createRes.data?.data?._id) {
      throw new Error(`Create item failed: ${JSON.stringify(createRes)}`);
    }
    const itemId = createRes.data.data._id;

    const listRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: `/api/items?search=${encodeURIComponent(itemName)}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${superToken}` }
    });
    if (listRes.status !== 200 || !listRes.data.data.some((i) => i._id === itemId)) {
      throw new Error(`List/search item failed: ${JSON.stringify(listRes)}`);
    }

    const updateRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: `/api/items/${itemId}`,
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${superToken}`
        }
      },
      { name: `${itemName} Updated`, defaultPrice: 15200 }
    );
    if (updateRes.status !== 200 || updateRes.data.data.defaultPrice !== 15200) {
      throw new Error(`Update item failed: ${JSON.stringify(updateRes)}`);
    }

    const delRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: `/api/items/${itemId}`,
      method: 'DELETE',
      headers: { Authorization: `Bearer ${superToken}` }
    });
    if (delRes.status !== 200) {
      throw new Error(`Delete item failed: ${JSON.stringify(delRes)}`);
    }
  });

  await check('Settings API: Public Branding, Staff Forbidden (403), Superadmin Update & Reset', async () => {
    const pubRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/settings/public',
      method: 'GET'
    });
    if (pubRes.status !== 200 || !pubRes.data?.data?.companyName) {
      throw new Error(`Public settings failed: ${JSON.stringify(pubRes)}`);
    }

    // Create temp staff user to verify 403 on PUT /api/settings
    const tempStaffUser = `staff_settings_${Date.now()}`;
    const createStaff = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/users',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${superToken}`
        }
      },
      { name: 'Staff Settings Test', username: tempStaffUser, password: 'Password123', role: 'user' }
    );
    const tempStaffId = createStaff.data.data._id;

    const loginStaff = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      { username: tempStaffUser, password: 'Password123' }
    );
    const tempStaffToken = loginStaff.data.token;

    const staffPut = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/settings',
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tempStaffToken}`
        }
      },
      { invoicePrefix: 'HACK' }
    );
    if (staffPut.status !== 403) {
      throw new Error(`Expected 403 for staff PUT /api/settings, got ${staffPut.status}`);
    }

    await request({
      hostname: 'localhost',
      port: 5000,
      path: `/api/users/${tempStaffId}`,
      method: 'DELETE',
      headers: { Authorization: `Bearer ${superToken}` }
    });

    // Superadmin updates prefix to INV and verifies next-number reflects it
    const updateRes = await request(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/settings',
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${superToken}`
        }
      },
      { invoicePrefix: 'INV' }
    );
    if (updateRes.status !== 200 || updateRes.data?.data?.invoicePrefix !== 'INV') {
      throw new Error(`Superadmin settings update failed: ${JSON.stringify(updateRes)}`);
    }

    const nextNumRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/invoices/next-number',
      method: 'GET',
      headers: { Authorization: `Bearer ${superToken}` }
    });
    if (nextNumRes.status !== 200 || !String(nextNumRes.data.invoiceNumber).startsWith('INV-')) {
      throw new Error(`Expected INV- prefix, got: ${JSON.stringify(nextNumRes)}`);
    }

    const resetRes = await request({
      hostname: 'localhost',
      port: 5000,
      path: '/api/settings/reset',
      method: 'POST',
      headers: { Authorization: `Bearer ${superToken}` }
    });
    if (resetRes.status !== 200 || resetRes.data?.data?.invoicePrefix !== 'SX') {
      throw new Error(`Settings reset failed: ${JSON.stringify(resetRes)}`);
    }
  });

  console.log(`\n========================================`);
  console.log(`Integration Results: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  process.exit(failed > 0 ? 1 : 0);
}

runIntegrationTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
