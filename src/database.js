const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const dbPath = process.env.DB_PATH 
  ? path.resolve(__dirname, "..", process.env.DB_PATH)
  : path.resolve(__dirname, "../f15.sqlite");

const db = new DatabaseSync(dbPath);

// Initialize schema if fresh
db.exec(`
CREATE TABLE IF NOT EXISTS books (
    slug TEXT PRIMARY KEY,
    title TEXT,
    author TEXT,
    summary TEXT,
    read_minutes INTEGER,
    word_count INTEGER,
    cover_url TEXT,
    category TEXT,
    synced INTEGER DEFAULT 0,
    created_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_books_title ON books(title);
CREATE INDEX IF NOT EXISTS idx_books_author ON books(author);
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category);
CREATE INDEX IF NOT EXISTS idx_books_synced ON books(synced);
`);

const CATEGORIES = [
  { id: "wealth-finance", label: "💰 Keuangan & Investasi", icon: "💰" },
  { id: "mind-behavior", label: "🧠 Psikologi & Perilaku", icon: "🧠" },
  { id: "business-leadership", label: "👔 Bisnis & Kepemimpinan", icon: "👔" },
  { id: "personal-growth", label: "🌱 Pertumbuhan Diri", icon: "🌱" },
  { id: "high-performance", label: "⚡ Produktivitas Tinggi", icon: "⚡" },
  { id: "future-innovation", label: "🚀 Sains & Masa Depan", icon: "🚀" },
  { id: "communication-skills", label: "🗣️ Komunikasi & Negosiasi", icon: "🗣️" },
  { id: "mindfulness-wisdom", label: "🧘 Ketenangan & Filosofi", icon: "🧘" },
  { id: "relationships-parenting", label: "🤝 Hubungan & Keluarga", icon: "🤝" },
  { id: "health-wellbeing", label: "🌿 Kesehatan & Energi", icon: "🌿" },
  { id: "world-culture", label: "🌍 Dunia & Sejarah", icon: "🌍" },
  { id: "biography-memoir", label: "📖 Biografi & Kisah Nyata", icon: "📖" },
  { id: "editorial-picks", label: "⭐ Pilihan Utama Editor", icon: "⭐" },
  { id: "meaningful-stories", label: "✨ Kisah Inspiratif", icon: "✨" }
];

function getCategoryInfo(catId) {
  return CATEGORIES.find(c => c.id === catId) || { id: catId, label: catId, icon: "📚" };
}

function searchBooks(query, limit = 10, offset = 0) {
  const cleanQ = String(query || "").trim();
  if (!cleanQ) return [];

  // Match title, author, or slug
  const pattern = `%${cleanQ.replace(/%/g, "")}%`;
  const stmt = db.prepare(`
    SELECT slug, title, author, summary, cover_url, category, read_minutes
    FROM books
    WHERE title LIKE ? OR author LIKE ? OR slug LIKE ?
    ORDER BY 
      CASE 
        WHEN title LIKE ? THEN 1
        WHEN author LIKE ? THEN 2
        ELSE 3
      END,
      synced DESC
    LIMIT ? OFFSET ?
  `);
  return stmt.all(pattern, pattern, pattern, `${cleanQ}%`, `${cleanQ}%`, limit, offset);
}

function countSearchBooks(query) {
  const cleanQ = String(query || "").trim();
  if (!cleanQ) return 0;
  const pattern = `%${cleanQ.replace(/%/g, "")}%`;
  const row = db.prepare("SELECT COUNT(*) as count FROM books WHERE title LIKE ? OR author LIKE ? OR slug LIKE ?").get(pattern, pattern, pattern);
  return row?.count || 0;
}

function getBooksByCategory(category, limit = 10, offset = 0) {
  const stmt = db.prepare(`
    SELECT slug, title, author, summary, cover_url, category, read_minutes
    FROM books
    WHERE category = ?
    ORDER BY title ASC
    LIMIT ? OFFSET ?
  `);
  return stmt.all(category, limit, offset);
}

function countBooksByCategory(category) {
  const row = db.prepare("SELECT COUNT(*) as count FROM books WHERE category = ?").get(category);
  return row?.count || 0;
}

function getBookBySlug(slug) {
  return db.prepare("SELECT * FROM books WHERE slug = ?").get(slug);
}

function getRandomBooks(limit = 5) {
  return db.prepare(`
    SELECT slug, title, author, summary, cover_url, category, read_minutes
    FROM books
    ORDER BY RANDOM()
    LIMIT ?
  `).all(limit);
}

function updateBookMetadata(slug, data) {
  const stmt = db.prepare(`
    UPDATE books 
    SET title = COALESCE(?, title),
        author = COALESCE(?, author),
        summary = COALESCE(?, summary),
        cover_url = COALESCE(?, cover_url),
        category = COALESCE(?, category),
        read_minutes = COALESCE(?, read_minutes),
        word_count = COALESCE(?, word_count),
        synced = 1
    WHERE slug = ?
  `);
  stmt.run(
    data.title || null,
    data.author || null,
    data.summary || null,
    data.coverUrl || null,
    data.category || null,
    data.readMinutes || null,
    data.wordCount || null,
    slug
  );
}

function getTotalBooksCount() {
  const row = db.prepare("SELECT COUNT(*) as count FROM books").get();
  return row?.count || 0;
}

module.exports = {
  db,
  CATEGORIES,
  getCategoryInfo,
  searchBooks,
  countSearchBooks,
  getBooksByCategory,
  countBooksByCategory,
  getBookBySlug,
  getRandomBooks,
  updateBookMetadata,
  getTotalBooksCount
};
