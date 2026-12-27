/**
 * Assigns the `{ role: 'admin' }` custom claim to a Firebase Authentication user.
 *
 * Prerequisites:
 *   1. Download a Firebase Service Account JSON key from:
 *      Firebase Console -> Project Settings -> Service accounts -> Generate new private key
 *   2. Save it as `serviceAccountKey.json` in the project root (gitignored),
 *      OR set `GOOGLE_APPLICATION_CREDENTIALS=/path/to/key.json`.
 *
 * Usage:
 *   node scripts/setAdmin.js <FIREBASE_USER_UID>
 *   node scripts/setAdmin.js --uid=<FIREBASE_USER_UID>
 *   npm run set-admin -- <FIREBASE_USER_UID>
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { initializeApp, cert, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

function parseUidArg() {
  const args = process.argv.slice(2);
  for (const arg of args) {
    if (arg.startsWith('--uid=')) {
      return arg.slice('--uid='.length).trim();
    }
    if (!arg.startsWith('-')) {
      return arg.trim();
    }
  }
  return '';
}

async function main() {
  const uid = parseUidArg();
  if (!uid) {
    console.error('Error: Missing Firebase User UID.');
    console.error('Usage: node scripts/setAdmin.js <FIREBASE_USER_UID>');
    process.exit(1);
  }

  const localKeyPath = path.resolve(process.cwd(), 'serviceAccountKey.json');

  if (fs.existsSync(localKeyPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(localKeyPath, 'utf8'));
    initializeApp({
      credential: cert(serviceAccount),
      projectId: 'vk-real-estates',
    });
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    initializeApp({
      credential: applicationDefault(),
      projectId: 'vk-real-estates',
    });
  } else {
    console.error(
      'Error: No Firebase Admin credentials found.\n' +
        'Place serviceAccountKey.json in the project root or set GOOGLE_APPLICATION_CREDENTIALS.'
    );
    process.exit(1);
  }

  const adminAuth = getAuth();
  const user = await adminAuth.getUser(uid);
  await adminAuth.setCustomUserClaims(uid, {
    ...(user.customClaims || {}),
    // 'authenticated' is required by Supabase PostgREST (which runs SET LOCAL ROLE <jwt.role>);
    // 'app_role' is inspected by Supabase RLS policies for admin authorization.
    role: 'authenticated',
    app_role: 'admin',
  });

  console.log(`Successfully granted { role: "authenticated", app_role: "admin" } to user:`);
  console.log(`  UID:   ${user.uid}`);
  console.log(`  Email: ${user.email || '(no email)'}`);
  console.log('\nNote: The user must sign out and sign back in (or refresh their ID token) for claims to take effect.');
}

main().catch((err) => {
  console.error('Failed to set admin custom claim:', err);
  process.exit(1);
});
