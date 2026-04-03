const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../config/db');
const config = require('../config');

const USERS_COLLECTION = 'users';

function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

function verifyPassword(plain, hashed) {
  return bcrypt.compareSync(plain, hashed);
}

function createAccessToken(userId, email, role) {
  return jwt.sign(
    { sub: userId, email, role, type: 'access' },
    config.jwtSecret,
    { expiresIn: '24h' }
  );
}

async function findUserByEmail(email) {
  const db = getDb();
  return db.collection(USERS_COLLECTION).findOne({ email: email.toLowerCase() });
}

async function createUser({ email, password, name, role = 'viewer' }) {
  const db = getDb();
  const doc = {
    email: email.toLowerCase(),
    passwordHash: hashPassword(password),
    name,
    role,
    createdAt: new Date(),
  };
  const result = await db.collection(USERS_COLLECTION).insertOne(doc);
  return { id: result.insertedId.toString(), email: doc.email, name: doc.name, role: doc.role };
}

async function seedAdmin() {
  const db = getDb();
  const existing = await db.collection(USERS_COLLECTION).findOne({ email: config.adminEmail.toLowerCase() });
  if (!existing) {
    await db.collection(USERS_COLLECTION).insertOne({
      email: config.adminEmail.toLowerCase(),
      passwordHash: hashPassword(config.adminPassword),
      name: 'Admin',
      role: 'admin',
      createdAt: new Date(),
    });
    console.log(`[auth] Seeded admin: ${config.adminEmail}`);
  } else {
    // Update password if changed
    if (!verifyPassword(config.adminPassword, existing.passwordHash)) {
      await db.collection(USERS_COLLECTION).updateOne(
        { email: config.adminEmail.toLowerCase() },
        { $set: { passwordHash: hashPassword(config.adminPassword) } }
      );
      console.log('[auth] Updated admin password');
    }
  }
  // Create indexes
  await db.collection(USERS_COLLECTION).createIndex({ email: 1 }, { unique: true });
}

module.exports = { hashPassword, verifyPassword, createAccessToken, findUserByEmail, createUser, seedAdmin };
