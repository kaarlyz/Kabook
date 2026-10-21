const { InputFile } = require("grammy");
const { fetchBookDetails } = require("../f15Service");
const { getOrGeneratePdf } = require("../pdfService");
const { getOrDownloadAudio } = require("../audioService");

async function handleDownloadPdf(ctx, slug, format = "a4") {
  const isMobile = format === "mobile";
  const formatName = isMobile ? "PDF Mobile (Layar HP)" : "PDF A4 (Format Cetak)";

  let statusMsg = null;
  try {
    await ctx.answerCallbackQuery({ text: `Menyiapkan ${formatName}…` });
    statusMsg = await ctx.reply(`⚙️ Sedang mengonversi <b>${formatName}</b> via Brave Headless… Mohon tunggu beberapa detik.`, {
      parse_mode: "HTML"
    });

    const book = await fetchBookDetails(slug);
    const pdfPath = await getOrGeneratePdf(book, format);

    const filename = `${book.title.replace(/[^a-zA-Z0-9_-]/g, "_")}_${format.toUpperCase()}.pdf`;
    const caption = `📄 <b>${book.title}</b> — oleh ${book.author}\n` +
      `Format: <b>${formatName}</b> • ${book.readMinutes} menit baca`;

    await ctx.replyWithDocument(new InputFile(pdfPath, filename), {
      caption,
      parse_mode: "HTML"
    });

    if (statusMsg) {
      try { await ctx.api.deleteMessage(ctx.chat.id, statusMsg.message_id); } catch {}
    }
  } catch (err) {
    console.error("handleDownloadPdf error:", err);
    const errText = `❌ Gagal membuat PDF: ${err.message}`;
    if (statusMsg) {
      await ctx.api.editMessageText(ctx.chat.id, statusMsg.message_id, errText);
    } else {
      await ctx.reply(errText);
    }
  }
}

async function handleDownloadAudio(ctx, slug) {
  let statusMsg = null;
  try {
    await ctx.answerCallbackQuery({ text: "Menyiapkan rekaman audio…" });
    statusMsg = await ctx.reply("🎧 Sedang menyiapkan rekaman audio (MP3)… Mohon tunggu beberapa detik.", {
      parse_mode: "HTML"
    });

    const book = await fetchBookDetails(slug);
    const audioResult = await getOrDownloadAudio(book);
    const audioPath = audioResult.path;
    const isAi = audioResult.isAiGenerated;

    const filename = `${book.title.replace(/[^a-zA-Z0-9_-]/g, "_")}.mp3`;
    const label = isAi ? "Narasi Suara AI (id-ID Neural)" : "Narasi Resmi F15 Library";

    await ctx.replyWithAudio(new InputFile(audioPath, filename), {
      title: book.title,
      performer: book.author || "F15 Library",
      caption: `🎧 <b>Audiobook:</b> ${book.title}\n${label} • ~${book.readMinutes} menit baca`,
      parse_mode: "HTML"
    });

    if (statusMsg) {
      try { await ctx.api.deleteMessage(ctx.chat.id, statusMsg.message_id); } catch {}
    }
  } catch (err) {
    console.error("handleDownloadAudio error:", err);
    const errText = `❌ Gagal mengunduh audio: ${err.message}`;
    if (statusMsg) {
      await ctx.api.editMessageText(ctx.chat.id, statusMsg.message_id, errText);
    } else {
      await ctx.reply(errText);
    }
  }
}

module.exports = {
  handleDownloadPdf,
  handleDownloadAudio
};
