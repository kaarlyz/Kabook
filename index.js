require("dotenv").config();
const { Bot } = require("grammy");
const { handleStart, handleHelp } = require("./src/handlers/startHandler");
const { handleCategoriesList, handleCategoryPage } = require("./src/handlers/categoriesHandler");
const { handleSearch, handleRandomBooks } = require("./src/handlers/searchHandler");
const { handleBookDetail } = require("./src/handlers/bookHandler");
const { handleReadChapter } = require("./src/handlers/readerHandler");
const { handleDownloadPdf, handleDownloadAudio } = require("./src/handlers/downloadHandler");

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error("FATAL: TELEGRAM_BOT_TOKEN belum diset di .env");
  process.exit(1);
}

const bot = new Bot(token);

// 1. Commands
bot.command("start", handleStart);
bot.command("help", handleHelp);
bot.command("kategori", handleCategoriesList);
bot.command("acak", handleRandomBooks);
bot.command("cari", async (ctx) => {
  const query = ctx.match;
  await handleSearch(ctx, query, 0);
});

// 2. Callback Queries Router
bot.on("callback_query:data", async (ctx) => {
  const data = ctx.callbackQuery.data;

  // Main menu navigation
  if (data === "menu:main") {
    return handleStart(ctx);
  }
  if (data === "menu:categories") {
    return handleCategoriesList(ctx);
  }
  if (data === "menu:help") {
    return handleHelp(ctx);
  }
  if (data === "menu:random") {
    return handleRandomBooks(ctx);
  }

  // Category view: cat:<catId>:<page>
  if (data.startsWith("cat:")) {
    const [, catId, pageStr] = data.split(":");
    return handleCategoryPage(ctx, catId, parseInt(pageStr, 10) || 0);
  }

  // Search pagination: search:<query>:<page>
  if (data.startsWith("search:")) {
    const [, qEnc, pageStr] = data.split(":");
    const query = decodeURIComponent(qEnc);
    return handleSearch(ctx, query, parseInt(pageStr, 10) || 0);
  }

  // Book detail: book:<slug>
  if (data.startsWith("book:")) {
    const slug = data.replace(/^book:/, "");
    return handleBookDetail(ctx, slug);
  }

  // Read chapter: read:<slug>:<idx>
  if (data.startsWith("read:")) {
    const parts = data.split(":");
    const slug = parts[1];
    const idx = parseInt(parts[2], 10) || 0;
    return handleReadChapter(ctx, slug, idx);
  }

  // Download actions: dl:<type>:<slug>
  if (data.startsWith("dl:")) {
    const [, type, slug] = data.split(":");
    if (type === "pdf_a4") {
      return handleDownloadPdf(ctx, slug, "a4");
    }
    if (type === "pdf_mobile") {
      return handleDownloadPdf(ctx, slug, "mobile");
    }
    if (type === "audio") {
      return handleDownloadAudio(ctx, slug);
    }
  }

  await ctx.answerCallbackQuery();
});

// 3. Natural Text Search (Any non-command text triggers book search)
bot.on("message:text", async (ctx) => {
  const text = ctx.message.text.trim();
  if (text.startsWith("/")) return; // Ignore unhandled commands
  await handleSearch(ctx, text, 0);
});

// Error handling
bot.catch((err) => {
  console.error("Bot error:", err.message, err.stack);
});

console.log("[*] Menjalankan F15 Library Telegram Bot...");
bot.start({
  onStart: (botInfo) => {
    console.log(`[✓] Bot berhasil online sebagai @${botInfo.username}!`);
  }
});
