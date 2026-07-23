function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  const db = req.app.locals.db;
  const session = db.prepare(
    "SELECT * FROM sessions WHERE id = ? AND expires_at > datetime('now')"
  ).get(token);
  if (!session) return res.status(401).json({ error: 'Session expired or invalid' });

  const user = db.prepare('SELECT id, email, name, created_at FROM users WHERE id = ?').get(session.user_id);
  if (!user) return res.status(401).json({ error: 'User not found' });

  req.user = user;
  req.token = token;
  next();
}

module.exports = { requireAuth };
