import bcrypt from 'bcryptjs';
import { db, pool, initDb } from './index.js';
import { newId } from '../utils/helpers.js';

async function upsertAdmin(email, password) {
  const hash = bcrypt.hashSync(password, 10);
  const existing = await db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    await db.prepare('UPDATE users SET role = "admin", password_hash = ?, email_verified = 1, phone_verified = 1 WHERE id = ?')
      .run(hash, existing.id);
    console.log(`Admin account verified/updated: ${email}`);
    return;
  }
  const id = newId();
  await db.prepare('INSERT INTO users (id, role, email, password_hash, email_verified, phone_verified) VALUES (?, "admin", ?, ?, 1, 1)')
    .run(id, email, hash);
  console.log(`Created admin: ${email} / ${password}`);
}

async function main() {
  await initDb(); // safe to re-run — CREATE TABLE IF NOT EXISTS
  await upsertAdmin('admin@ezfinanz.com', 'Admin@123');
  console.log('Seed complete.');
  await pool.end();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
