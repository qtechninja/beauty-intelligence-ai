function parseComparison(row) {
  if (!row) return null;
  return { ...row, score_delta: JSON.parse(row.score_delta || '{}') };
}

function getAll(db, userId) {
  const rows = db.prepare(`
    SELECT c.*,
      b.skin_score as before_skin, b.hydration_score as before_hydration, b.texture_score as before_texture,
      b.image_url as before_image, b.created_at as before_date,
      a.skin_score as after_skin, a.hydration_score as after_hydration, a.texture_score as after_texture,
      a.image_url as after_image, a.created_at as after_date
    FROM comparisons c
    JOIN analyses b ON c.before_analysis_id = b.id
    JOIN analyses a ON c.after_analysis_id = a.id
    WHERE c.user_id = ?
    ORDER BY c.created_at DESC
  `).all(userId);
  return rows.map(parseComparison);
}

function getById(db, id, userId) {
  const row = db.prepare(`
    SELECT c.*,
      b.skin_score as before_skin, b.hydration_score as before_hydration, b.texture_score as before_texture,
      b.image_url as before_image, b.created_at as before_date, b.skin_tone as before_skin_tone,
      b.overall_summary as before_summary, b.concerns as before_concerns,
      a.skin_score as after_skin, a.hydration_score as after_hydration, a.texture_score as after_texture,
      a.image_url as after_image, a.created_at as after_date, a.skin_tone as after_skin_tone,
      a.overall_summary as after_summary, a.concerns as after_concerns
    FROM comparisons c
    JOIN analyses b ON c.before_analysis_id = b.id
    JOIN analyses a ON c.after_analysis_id = a.id
    WHERE c.id = ? AND c.user_id = ?
  `).get(id, userId);
  return parseComparison(row);
}

function create(db, userId, beforeId, afterId, beforeAnalysis, afterAnalysis) {
  const delta = JSON.stringify({
    skin_score: afterAnalysis.skin_score - beforeAnalysis.skin_score,
    hydration_score: afterAnalysis.hydration_score - beforeAnalysis.hydration_score,
    texture_score: afterAnalysis.texture_score - beforeAnalysis.texture_score
  });
  const stmt = db.prepare(`
    INSERT INTO comparisons (user_id, before_analysis_id, after_analysis_id, score_delta)
    VALUES (?, ?, ?, ?)
  `);
  const result = stmt.run(userId, beforeId, afterId, delta);
  return getById(db, result.lastInsertRowid, userId);
}

module.exports = { getAll, getById, create };
