const { InlineKeyboard } = require("grammy");
const { CATEGORIES, getBooksByCategory, countBooksByCategory, getCategoryInfo } = require("../database");

async function handleCategoriesList(ctx) {
  const text = `📚 <b>14 Kategori Koleksi F15 Library</b>\n\nPilih topik yang ingin kamu pelajari hari ini:`;
  const keyboard = new InlineKeyboard();

  CATEGORIES.forEach((cat, index) => {
    keyboard.text(cat.label, `cat:${cat.id}:0`);
    if (index % 2 === 1) keyboard.row();
  });

  keyboard.row().text("🔙 Menu Utama", "menu:main");

  if (ctx.callbackQuery) {
    await ctx.editMessageText(text, { parse_mode: "HTML", reply_markup: keyboard });
  } else {
    await ctx.reply(text, { parse_mode: "HTML", reply_markup: keyboard });
  }
}

async function handleCategoryPage(ctx, catId, page = 0) {
  const limit = 5;
  const offset = page * limit;
  const books = getBooksByCategory(catId, limit, offset);
  const total = countBooksByCategory(catId);
  const catInfo = getCategoryInfo(catId);
  const totalPages = Math.ceil(total / limit);

  if (books.length === 0) {
    const emptyText = `📁 <b>Kategori ${catInfo.label}</b>\n\nBelum ada buku terindeks di kategori ini.`;
    const kb = new InlineKeyboard().text("🔙 Kembali ke Kategori", "menu:categories");
    return ctx.editMessageText(emptyText, { parse_mode: "HTML", reply_markup: kb });
  }

  let text = `📂 <b>${catInfo.label}</b>\n` +
    `Halaman ${page + 1} dari ${totalPages || 1} (Total: ${total} buku)\n\n` +
    `Pilih buku untuk melihat intisari & mengunduh:`;

  const keyboard = new InlineKeyboard();

  books.forEach((b) => {
    const label = `${b.title} ${b.author ? `— ${b.author}` : ""}`;
    const truncated = label.length > 36 ? label.substring(0, 34) + "…" : label;
    keyboard.text(`📖 ${truncated}`, `book:${b.slug}`).row();
  });

  // Pagination row
  const navRow = [];
  if (page > 0) {
    navRow.push(InlineKeyboard.text("⬅️ Sebelumnya", `cat:${catId}:${page - 1}`));
  }
  if (page < totalPages - 1) {
    navRow.push(InlineKeyboard.text("Berikutnya ➡️", `cat:${catId}:${page + 1}`));
  }
  if (navRow.length > 0) {
    keyboard.row(...navRow);
  }

  keyboard.row().text("🔙 Daftar Kategori", "menu:categories");

  await ctx.editMessageText(text, { parse_mode: "HTML", reply_markup: keyboard });
}

module.exports = {
  handleCategoriesList,
  handleCategoryPage
};
