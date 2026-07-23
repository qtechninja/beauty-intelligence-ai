function parseAnalysis(row) {
  if (!row) return null;
  return {
    ...row,
    concerns: JSON.parse(row.concerns || '[]'),
    strengths: JSON.parse(row.strengths || '[]'),
    recommendations: JSON.parse(row.recommendations || '[]'),
    next_steps: JSON.parse(row.next_steps || '[]'),
  };
}

function getAll(db, userId, { limit = 20, offset = 0 } = {}) {
  const rows = db.prepare(`
    SELECT * FROM analyses WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?
  `).all(userId, limit, offset);
  const total = db.prepare('SELECT COUNT(*) as count FROM analyses WHERE user_id = ?').get(userId);
  return { items: rows.map(parseAnalysis), total: total.count };
}

function getById(db, id, userId) {
  const row = db.prepare('SELECT * FROM analyses WHERE id = ? AND user_id = ?').get(id, userId);
  return parseAnalysis(row);
}

function create(db, userId, data) {
  const stmt = db.prepare(`
    INSERT INTO analyses (user_id, image_url, skin_score, hydration_score, texture_score,
      skin_tone, skin_type, concerns, strengths, recommendations, overall_summary, next_steps, raw_response)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    userId, data.image_url,
    data.skin_score, data.hydration_score, data.texture_score,
    data.skin_tone, data.skin_type,
    JSON.stringify(data.concerns || []),
    JSON.stringify(data.strengths || []),
    JSON.stringify(data.recommendations || []),
    data.overall_summary,
    JSON.stringify(data.next_steps || []),
    JSON.stringify(data)
  );
  return getById(db, result.lastInsertRowid, userId);
}

function remove(db, id, userId) {
  const result = db.prepare('DELETE FROM analyses WHERE id = ? AND user_id = ?').run(id, userId);
  return result.changes > 0;
}

module.exports = { getAll, getById, create, remove };
