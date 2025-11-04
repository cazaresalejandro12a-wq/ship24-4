const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify({ items: {} }, null, 2));
}

function readDB() {
  ensureDataFile();
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

module.exports = {
  async getAll() {
    const db = readDB();
    return Object.values(db.items || {});
  },
  async get(id) {
    const db = readDB();
    return db.items[id] || null;
  },
  async set(id, value) {
    const db = readDB();
    db.items[id] = value;
    writeDB(db);
    return value;
  },
  async del(id) {
    const db = readDB();
    if (!db.items[id]) return false;
    delete db.items[id];
    writeDB(db);
    return true;
  }
};
