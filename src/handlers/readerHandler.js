const { InlineKeyboard } = require("grammy");
const { fetchBookDetails, extractChapters } = require("../f15Service");

async function handleReadChapter(ctx, slug, chapterIdx = 0) {
  try {
    if (ctx.callbackQuery) {
      await ctx.answerCallbackQuery();
    }

    const book = await fetchBookDetails(slug);
    const chapters = extractChapters(book.contentHtml);

    if (chapters.length === 0) {
      return ctx.reply("Isi bab untuk buku ini sedang tidak dapat diuraikan.", {
        reply_markup: new InlineKeyboard().text("🔙 Info Buku", `book:${slug}`)
      });
    }

    const idx = Math.max(0, Math.min(chapterIdx, chapters.length - 1));
    const ch = chapters[idx];

    // Cap text to avoid Telegram 4096 character limit
    let bodyText = ch.text;
    if (bodyText.length > 3600) {
      bodyText = bodyText.substring(0, 3500) + "\n\n<i>[Teks terpotong karena batas pesan Telegram. Unduh PDF untuk bacaan lengkap.]</i>";
    }

    const message = `📖 <b>${book.title}</b>\n` +
      `📑 <b>Bab ${idx + 1} dari ${chapters.length}:</b>\n` +
      `<b>${ch.title}</b>\n\n` +
      `${bodyText}`;

    const keyboard = new InlineKeyboard();

    const navButtons = [];
    if (idx > 0) {
      navButtons.push(InlineKeyboard.text(`⬅️ Bab ${idx}`, `read:${slug}:${idx - 1}`));
    }
    if (idx < chapters.length - 1) {
      navButtons.push(InlineKeyboard.text(`Bab ${idx + 2} ➡️`, `read:${slug}:${idx + 1}`));
    }

    if (navButtons.length > 0) {
      keyboard.row(...navButtons);
    }

    keyboard
      .row()
      .text("📄 Unduh PDF Lengkap", `dl:pdf_a4:${slug}`)
      .text("📱 PDF Mobile", `dl:pdf_mobile:${slug}`)
      .row()
      .text("🔙 Kembali ke Info Buku", `book:${slug}`);

    // If callback query came from a message without photo, edit text. Otherwise send new message.
    if (ctx.callbackQuery && ctx.callbackQuery.message && !ctx.callbackQuery.message.photo) {
      await ctx.editMessageText(message, {
        parse_mode: "HTML",
        reply_markup: keyboard
      });
    } else {
      await ctx.reply(message, {
        parse_mode: "HTML",
        reply_markup: keyboard
      });
    }
  } catch (err) {
    console.error("handleReadChapter error:", err);
    await ctx.reply(`❌ Gagal membuka bab: ${err.message}`, {
      reply_markup: new InlineKeyboard().text("🔙 Kembali", `book:${slug}`)
    });
  }
}

module.exports = {
  handleReadChapter
};
