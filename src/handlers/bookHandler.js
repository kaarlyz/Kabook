const { InlineKeyboard } = require("grammy");
const { fetchBookDetails } = require("../f15Service");
const { updateBookMetadata, getBookBySlug } = require("../database");

async function handleBookDetail(ctx, slug) {
  let loadingMsg = null;
  try {
    if (ctx.callbackQuery) {
      await ctx.answerCallbackQuery({ text: "Memuat intisari buku…" });
    } else {
      loadingMsg = await ctx.reply("⏳ Memuat rincian buku…");
    }

    const book = await fetchBookDetails(slug);
    // Update metadata into local SQLite
    updateBookMetadata(slug, book);

    const caption = `📖 <b>${book.title}</b>\n` +
      `✍️ <b>Penulis:</b> ${book.author}\n` +
      `⏱️ <b>Waktu Baca:</b> ~${book.readMinutes} menit (${book.wordCount.toLocaleString("id-ID")} kata)\n\n` +
      `💡 <b>Tesis & Intisari:</b>\n` +
      `<i>"${book.summary || "Buku non-fiksi terpilih dari F15 Library."}"</i>`;

    const keyboard = new InlineKeyboard()
      .text("📖 Baca di Telegram", `read:${book.slug}:0`)
      .row()
      .text("📄 Unduh PDF (A4 Cetak)", `dl:pdf_a4:${book.slug}`)
      .text("📱 Unduh PDF (Mobile HP)", `dl:pdf_mobile:${book.slug}`)
      .row();

    const audioLabel = book.audioUrl 
      ? "🎧 Dengarkan Audio (Resmi F15)" 
      : "🎧 Dengarkan Audio (AI Voice)";
    keyboard.text(audioLabel, `dl:audio:${book.slug}`).row();

    keyboard
      .url("🌐 Baca di Situs Asli", `https://www.f15library.com/books/${book.slug}`)
      .row()
      .text("🔙 Kembali", "menu:categories");

    if (book.coverUrl) {
      await ctx.replyWithPhoto(book.coverUrl, {
        caption,
        parse_mode: "HTML",
        reply_markup: keyboard
      });
      if (loadingMsg) {
        try { await ctx.api.deleteMessage(ctx.chat.id, loadingMsg.message_id); } catch {}
      }
    } else {
      if (loadingMsg) {
        await ctx.api.editMessageText(ctx.chat.id, loadingMsg.message_id, caption, {
          parse_mode: "HTML",
          reply_markup: keyboard
        });
      } else {
        await ctx.reply(caption, { parse_mode: "HTML", reply_markup: keyboard });
      }
    }
  } catch (err) {
    console.error("handleBookDetail error:", err);
    const errText = `❌ Gagal memuat buku: ${err.message}`;
    const kb = new InlineKeyboard().text("🔙 Menu Utama", "menu:main");
    if (loadingMsg) {
      await ctx.api.editMessageText(ctx.chat.id, loadingMsg.message_id, errText, { reply_markup: kb });
    } else {
      await ctx.reply(errText, { reply_markup: kb });
    }
  }
}

module.exports = {
  handleBookDetail
};
