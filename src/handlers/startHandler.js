const { InlineKeyboard } = require("grammy");
const { getTotalBooksCount } = require("../database");

async function handleStart(ctx) {
  const total = getTotalBooksCount();
  const caption = `👋 <b>Selamat Datang di F15 Library Bot!</b>\n\n` +
    `Perpustakaan ringkasan buku non-fiksi terlengkap dalam bahasa Indonesia. Tersedia <b>${total.toLocaleString("id-ID")} ringkasan buku</b> bestseller dunia siap baca dalam 10–15 menit.\n\n` +
    `💡 <i>Ketik langsung judul buku atau nama penulis di obrolan ini untuk mencari seketika.</i>`;

  const keyboard = new InlineKeyboard()
    .text("📚 Jelajah 14 Kategori", "menu:categories")
    .text("🎲 Buku Acak", "menu:random")
    .row()
    .text("🔍 Panduan Cari", "menu:help")
    .url("🌐 Buka Situs Resmi", "https://www.f15library.com");

  await ctx.reply(caption, {
    parse_mode: "HTML",
    reply_markup: keyboard
  });
}

async function handleHelp(ctx) {
  const text = `📖 <b>Panduan Penggunaan F15 Library Bot</b>\n\n` +
    `• <b>Cari Judul:</b> Ketik langsung nama buku atau penulis (misal: <code>atomic habits</code>, <code>psikologi uang</code>, <code>steve jobs</code>).\n` +
    `• <b>Jelajah Kategori:</b> Buka menu 14 kategori untuk melihat kurasi buku per topik.\n` +
    `• <b>Fitur per Buku:</b>\n` +
    `  - 📖 <i>Baca di Telegram:</i> Baca ringkasan bab demi bab langsung di aplikasi.\n` +
    `  - 📄 <i>PDF A4:</i> Format standar cetak buku rapi.\n` +
    `  - 📱 <i>PDF Mobile:</i> Format ukuran pas layar HP (font lebih besar & nyaman).\n` +
    `  - 🎧 <i>Audiobook:</i> Dengerin rekaman audio narasi resmi (MP3).\n\n` +
    `Perintah cepat:\n` +
    `/start - Menu utama\n` +
    `/kategori - Daftar 14 kategori\n` +
    `/acak - Dapatkan 5 rekomendasi buku acak\n` +
    `/cari &lt;judul&gt; - Cari buku`;

  const keyboard = new InlineKeyboard()
    .text("📚 Lihat Kategori", "menu:categories")
    .text("🔙 Menu Utama", "menu:main");

  if (ctx.callbackQuery) {
    await ctx.editMessageText(text, { parse_mode: "HTML", reply_markup: keyboard });
  } else {
    await ctx.reply(text, { parse_mode: "HTML", reply_markup: keyboard });
  }
}

module.exports = {
  handleStart,
  handleHelp
};
