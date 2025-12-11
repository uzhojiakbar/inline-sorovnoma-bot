// SQLite3 bazali ma'lumotlar bazasi
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const DB_FILE = path.join(__dirname, "votes.db");

// Ma'lumotlar bazasini yaratish va ulanish
const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error("❌ Ma'lumotlar bazasiga ulanishda xatolik:", err.message);
  } else {
    console.log("✅ Ma'lumotlar bazasiga ulandi");
    initDB();
  }
});

// Jadvallarni yaratish
function initDB() {
  db.serialize(() => {
    // Ovozlar jadvali - har bir nomzod uchun ovozlar soni
    db.run(`
      CREATE TABLE IF NOT EXISTS votes (
        candidate_id INTEGER PRIMARY KEY,
        vote_count INTEGER DEFAULT 0
      )
    `);

    // Foydalanuvchilar jadvali - kim qaysi nomzodga ovoz bergan
    db.run(`
      CREATE TABLE IF NOT EXISTS user_votes (
        user_id INTEGER PRIMARY KEY,
        candidate_id INTEGER NOT NULL,
        voted_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Sozlamalar jadvali - kanal post ID ni saqlash uchun
    db.run(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      )
    `);

    console.log("✅ Ma'lumotlar bazasi tayyor");
  });
}

// Ovoz qo'shish
function addVote(userId, candidateId) {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("BEGIN TRANSACTION");

      // Foydalanuvchi ovozini saqlash
      db.run(
        "INSERT INTO user_votes (user_id, candidate_id) VALUES (?, ?)",
        [userId, candidateId],
        function (err) {
          if (err) {
            db.run("ROLLBACK");
            reject(err);
            return;
          }

          // Ovozlar sonini yangilash yoki yaratish
          db.run(
            `INSERT INTO votes (candidate_id, vote_count) VALUES (?, 1)
             ON CONFLICT(candidate_id) DO UPDATE SET vote_count = vote_count + 1`,
            [candidateId],
            function (err) {
              if (err) {
                db.run("ROLLBACK");
                reject(err);
              } else {
                db.run("COMMIT");
                resolve(true);
              }
            }
          );
        }
      );
    });
  });
}

// Nomzod uchun ovozlarni olish
function getVotes(candidateId) {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT vote_count FROM votes WHERE candidate_id = ?",
      [candidateId],
      (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row ? row.vote_count : 0);
        }
      }
    );
  });
}

// Nomzod uchun ovozlarni sinxron olish (bot.js uchun)
function getVotesSync(candidateId) {
  let votes = 0;
  db.get(
    "SELECT vote_count FROM votes WHERE candidate_id = ?",
    [candidateId],
    (err, row) => {
      if (!err && row) {
        votes = row.vote_count;
      }
    }
  );
  return votes;
}

// Foydalanuvchi ovoz berganligini tekshirish
function hasUserVoted(userId) {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT user_id FROM user_votes WHERE user_id = ?",
      [userId],
      (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row !== undefined);
        }
      }
    );
  });
}

// Jami ovozlar
function getTotalVotes() {
  return new Promise((resolve, reject) => {
    db.get("SELECT SUM(vote_count) as total FROM votes", [], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row && row.total ? row.total : 0);
      }
    });
  });
}

// Ma'lumotlar bazasini tozalash
function resetDB() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("DELETE FROM votes", (err) => {
        if (err) {
          reject(err);
          return;
        }

        db.run("DELETE FROM user_votes", (err) => {
          if (err) {
            reject(err);
          } else {
            console.log("✅ Ma'lumotlar bazasi tozalandi");
            resolve(true);
          }
        });
      });
    });
  });
}

// Barcha ovozlar statistikasi
function getAllVotes() {
  return new Promise((resolve, reject) => {
    db.all(
      "SELECT candidate_id, vote_count FROM votes ORDER BY vote_count DESC",
      [],
      (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows || []);
        }
      }
    );
  });
}

// Post message ID ni saqlash
function savePollMessageId(messageId) {
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
      ["poll_message_id", messageId.toString()],
      (err) => {
        if (err) {
          reject(err);
        } else {
          resolve(true);
        }
      }
    );
  });
}

// Post message ID ni olish
function getPollMessageId() {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT value FROM settings WHERE key = ?",
      ["poll_message_id"],
      (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row ? parseInt(row.value) : null);
        }
      }
    );
  });
}

// Process tugaganda ma'lumotlar bazasini yopish
process.on("exit", () => {
  db.close((err) => {
    if (err) {
      console.error("❌ Ma'lumotlar bazasini yopishda xatolik:", err.message);
    }
  });
});

process.on("SIGINT", () => process.exit(0));
process.on("SIGTERM", () => process.exit(0));

module.exports = {
  addVote,
  getVotes,
  getVotesSync,
  hasUserVoted,
  getTotalVotes,
  resetDB,
  getAllVotes,
  savePollMessageId,
  getPollMessageId,
};
