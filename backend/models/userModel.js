const crypto = require('crypto');

function hashPassword(pwd) {
  return crypto.createHash('sha256').update(pwd).digest('hex');
}

function getById(db, id) {
  return db.prepare('SELECT id, email, name, created_at FROM users WHERE id = ?').get(id);
}

function getByEmail(db, email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

function create(db, { email, password, name }) {
  const stmt = db.prepare('INSERT INTO users (email, password, name) VALUES (?, ?, ?)');
  const result = stmt.run(email, hashPassword(password), name || '');
  return getById(db, result.lastInsertRowid);
}

function verifyPassword(plaintext, stored) {
  return hashPassword(plaintext) === stored;
}

module.exports = { getById, getByEmail, create, verifyPassword };
