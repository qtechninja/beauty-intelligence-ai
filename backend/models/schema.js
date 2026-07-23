const fs = require('fs');
const path = require('path');

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS analyses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      image_url TEXT,
      skin_score INTEGER NOT NULL,
      hydration_score INTEGER NOT NULL,
      texture_score INTEGER NOT NULL,
      skin_tone TEXT,
      skin_type TEXT,
      concerns TEXT DEFAULT '[]',
      strengths TEXT DEFAULT '[]',
      recommendations TEXT DEFAULT '[]',
      overall_summary TEXT,
      next_steps TEXT DEFAULT '[]',
      raw_response TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS comparisons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      before_analysis_id INTEGER NOT NULL,
      after_analysis_id INTEGER NOT NULL,
      score_delta TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (before_analysis_id) REFERENCES analyses(id),
      FOREIGN KEY (after_analysis_id) REFERENCES analyses(id)
    );
  `);

  const uploadsDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
}

module.exports = { initSchema };
