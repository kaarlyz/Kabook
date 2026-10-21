const { InlineKeyboard } = require("grammy");
const { searchBooks, countSearchBooks, getRandomBooks } = require("../database");

async function handleSearch(ctx, query, page = 0) {
  const cleanQ = String(query || "").trim();
  if (!cleanQ) {
    return ctx.reply("Ketik judul buku atau topik yang ingin kamu cari. Contoh: <code>/cari atomic habits</code>", { parse_mode: "HTML" });
  }

  const limit = 5;
  const offset = page * limit;
  const results = searchBooks(cleanQ, limit, offset);
  const total = countSearchBooks(cleanQ);
  const totalPages = Math.ceil(total / limit);

  if (results.length === 0) {
    const noResultText = `🔍 <b>Hasil Pencarian: "${cleanQ}"</b>\n\n` +
      `Buku tidak ditemukan di database lokal. Coba kata kunci lain atau periksa ejaannya.`;
    const kb = new InlineKeyboard()
      .text("🎲 Lihat Buku Acak", "menu:random")
      .text("📚 Jelajah Kategori", "menu:categories");
    return ctx.reply(noResultText, { parse_mode: "HTML", reply_markup: kb });
  }

  let text = `🔍 <b>Hasil Pencarian: "${cleanQ}"</b>\n` +
    `Ditemukan <b>${total}</b> buku (Halaman ${page + 1}/${totalPages || 1}):\n\n` +
    `Ketuk judul buku di bawah untuk membuka ringkasan:`;

  const keyboard = new InlineKeyboard();

  results.forEach((b) => {
    const label = `${b.title} ${b.author ? `(${b.author})` : ""}`;
    const truncated = label.length > 36 ? label.substring(0, 34) + "…" : label;
    keyboard.text(`📖 ${truncated}`, `book:${b.slug}`).row();
  });

  const navRow = [];
  if (page > 0) {
    navRow.push(InlineKeyboard.text("⬅️ Sebelumnya", `search:${encodeURIComponent(cleanQ)}:${page - 1}`));
  }
  if (page < totalPages - 1) {
    navRow.push(InlineKeyboard.text("Berikutnya ➡️", `search:${encodeURIComponent(cleanQ)}:${page + 1}`));
  }
  if (navRow.length > 0) {
    keyboard.row(...navRow);
  }

  keyboard.row().text("📚 Kategori", "menu:categories").text("🔙 Menu", "menu:main");

  if (ctx.callbackQuery) {
    await ctx.editMessageText(text, { parse_mode: "HTML", reply_markup: keyboard });
  } else {
    await ctx.reply(text, { parse_mode: "HTML", reply_markup: keyboard });
  }
}

async function handleRandomBooks(ctx) {
  const books = getRandomBooks(5);
  let text = `🎲 <b>5 Rekomendasi Buku Acak Pilihan Hari Ini:</b>\n\n` +
    `Temukan wawasan baru dari koleksi bestseller kami:`;

  const keyboard = new InlineKeyboard();
  books.forEach((b) => {
    const label = `${b.title} ${b.author ? `— ${b.author}` : ""}`;
    const truncated = label.length > 36 ? label.substring(0, 34) + "…" : label;
    keyboard.text(`📖 ${truncated}`, `book:${b.slug}`).row();
  });

  keyboard.row().text("🔄 Acak Lagi", "menu:random").text("📚 Kategori", "menu:categories");

  if (ctx.callbackQuery) {
    await ctx.editMessageText(text, { parse_mode: "HTML", reply_markup: keyboard });
  } else {
    await ctx.reply(text, { parse_mode: "HTML", reply_markup: keyboard });
  }
}

module.exports = {
  handleSearch,
  handleRandomBooks
};
