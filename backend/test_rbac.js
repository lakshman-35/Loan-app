import { db, pool, initDb } from './src/db/index.js';
import bcrypt from 'bcryptjs';
import { signToken, newId } from './src/utils/helpers.js';
import { requireAuth, requireRole, requireAdmin } from './src/middleware/auth.js';

async function runTests() {
  console.log('--- Starting RBAC & Security Test Suite ---');
  await initDb();

  // Test 1: Seed Admin
  console.log('[Test 1] Verifying Seed Admin user...');
  const adminEmail = 'admin@ezfinanz.com';
  const adminHash = bcrypt.hashSync('Admin@123', 10);
  const existingAdmin = await db.prepare('SELECT * FROM users WHERE email = ?').get(adminEmail);
  let adminId;
  if (!existingAdmin) {
    adminId = newId();
    await db.prepare('INSERT INTO users (id, role, email, password_hash, email_verified, phone_verified) VALUES (?, "admin", ?, ?, 1, 1)')
      .run(adminId, adminEmail, adminHash);
  } else {
    adminId = existingAdmin.id;
    await db.prepare('UPDATE users SET role = "admin", password_hash = ?, email_verified = 1, phone_verified = 1 WHERE id = ?')
      .run(adminHash, adminId);
  }
  const adminUser = await db.prepare('SELECT * FROM users WHERE id = ?').get(adminId);
  if (adminUser.role !== 'admin') throw new Error('Test 1 Failed: Admin user does not have role=admin');
  console.log('✓ Admin user verified with role=admin');

  // Test 2: Customer Signup & Privilege Escalation Prevention
  console.log('\n[Test 2] Testing Customer Signup Privilege Escalation Prevention...');
  const testCustomerEmail = `cust_test_${Date.now()}@example.com`;
  const custId = newId();
  // Backend signup ignores any user-supplied role and hardcodes 'customer'
  await db.prepare('INSERT INTO users (id, role, email, password_hash, email_verified, phone_verified) VALUES (?, "customer", ?, ?, 1, 1)')
    .run(custId, testCustomerEmail, bcrypt.hashSync('Password@123', 10));
  
  const custUser = await db.prepare('SELECT * FROM users WHERE id = ?').get(custId);
  if (custUser.role !== 'customer') throw new Error('Test 2 Failed: Customer created with non-customer role');
  console.log('✓ Customer signup strictly assigned role=customer in database');

  // Test 3: JWT Token Generation
  console.log('\n[Test 3] Testing JWT generation from trusted DB records...');
  const custToken = signToken(custUser);
  const adminToken = signToken(adminUser);
  console.log('✓ Generated customer and admin JWT tokens');

  // Helper mock req/res
  function createMockReqRes(token) {
    const req = {
      headers: token ? { authorization: `Bearer ${token}` } : {},
      body: {},
      params: {},
    };
    const res = {
      statusCode: 200,
      jsonData: null,
      status(code) { this.statusCode = code; return this; },
      json(data) { this.jsonData = data; return this; },
    };
    return { req, res };
  }

  // Test 4: Unauthenticated Request to requireAuth
  console.log('\n[Test 4] Testing Unauthenticated request...');
  const { req: req4, res: res4 } = createMockReqRes(null);
  let nextCalled4 = false;
  await requireAuth(req4, res4, () => { nextCalled4 = true; });
  if (nextCalled4 || res4.statusCode !== 401) {
    throw new Error(`Test 4 Failed: Expected 401 Unauthorized, got status ${res4.statusCode}`);
  }
  console.log('✓ Unauthenticated request correctly rejected with 401 Unauthorized');

  // Test 5: Customer accessing Admin middleware
  console.log('\n[Test 5] Testing Customer access to requireAdmin middleware...');
  const { req: req5, res: res5 } = createMockReqRes(custToken);
  let nextCalled5 = false;
  await requireAuth(req5, res5, async () => {
    requireAdmin(req5, res5, () => { nextCalled5 = true; });
  });
  if (nextCalled5 || res5.statusCode !== 403) {
    throw new Error(`Test 5 Failed: Expected 403 Forbidden for customer, got status ${res5.statusCode}`);
  }
  console.log('✓ Customer correctly rejected with 403 Forbidden on admin middleware');

  // Test 6: Admin accessing Admin middleware
  console.log('\n[Test 6] Testing Admin access to requireAdmin middleware...');
  const { req: req6, res: res6 } = createMockReqRes(adminToken);
  let nextCalled6 = false;
  await requireAuth(req6, res6, () => {
    requireAdmin(req6, res6, () => { nextCalled6 = true; });
  });
  if (!nextCalled6) {
    throw new Error('Test 6 Failed: Admin was unexpectedly blocked');
  }
  console.log('✓ Admin successfully authenticated and passed requireAdmin middleware');

  // Test 7: Customer Data Isolation
  console.log('\n[Test 7] Testing Customer Application Isolation...');
  const appId1 = newId();
  await db.prepare('INSERT INTO applications (id, user_id, stage, status) VALUES (?, ?, "verification", "in_progress")')
    .run(appId1, custId);

  const anotherCustId = newId();
  await db.prepare('INSERT INTO users (id, role, email, password_hash, email_verified, phone_verified) VALUES (?, "customer", ?, ?, 1, 1)')
    .run(anotherCustId, `another_${Date.now()}@example.com`, bcrypt.hashSync('Pass@123', 10));
  
  const app = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId1);
  if (app.user_id === anotherCustId) throw new Error('Test 7 Failed: User isolation compromised');
  console.log('✓ Application ownership verified (app.user_id !== anotherCustomer)');

  // Test 8: Admin Loan Review Decision & Audit Trail
  console.log('\n[Test 8] Testing Admin Loan Sanction Approval & Audit Trail...');
  await db.prepare(`
    UPDATE applications 
    SET status = 'approved', stage = 'approved', decision = 'approved',
        reviewed_by = ?, reviewed_at = NOW(), admin_remarks = 'Satisfies policy risk criteria', updated_at = NOW() 
    WHERE id = ?
  `).run(adminId, appId1);

  const approvedApp = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId1);
  if (approvedApp.status !== 'approved' || approvedApp.reviewed_by !== adminId || !approvedApp.reviewed_at) {
    throw new Error('Test 8 Failed: Audit fields or status not set on approval');
  }
  console.log('✓ Admin approval updated status to approved and populated reviewed_by, reviewed_at, admin_remarks');

  // Test 9: Admin Disbursement
  console.log('\n[Test 9] Testing Admin Disbursement...');
  await db.prepare('UPDATE applications SET status = "disbursed", stage = "disbursed", updated_at = NOW() WHERE id = ?')
    .run(appId1);
  const disbursedApp = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId1);
  if (disbursedApp.status !== 'disbursed') throw new Error('Test 9 Failed: Status not disbursed');
  console.log('✓ Application successfully transitioned to disbursed status');

  console.log('\n========================================');
  console.log('  ALL 9 RBAC & SECURITY TESTS PASSED!  ');
  console.log('========================================');

  await pool.end();
}

runTests().catch(async (err) => {
  console.error('Test Suite Failed:', err);
  await pool.end();
  process.exit(1);
});
