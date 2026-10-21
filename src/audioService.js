const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const { promisify } = require("util");

const execFileAsync = promisify(execFile);
const CACHE_DIR = path.resolve(__dirname, "../cache/audio");

if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

function cleanHtmlToPlainText(html) {
  if (!html) return "";
  return html
    .replace(/<h2[^>]*>(.*?)<\/h2>/gi, "\n\n$1.\n\n")
    .replace(/<p>/gi, "")
    .replace(/<\/p>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, " dan ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

async function getOrDownloadAudio(book) {
  const slug = book.slug || "buku";
  const safeSlug = slug.replace(/[^a-z0-9_-]/gi, "");
  const audioFilePath = path.join(CACHE_DIR, `${safeSlug}.mp3`);

  // Return cached if exists and not empty
  if (fs.existsSync(audioFilePath) && fs.statSync(audioFilePath).size > 1024) {
    return { path: audioFilePath, isAiGenerated: false };
  }

  // 1. Try official audio first if available
  if (book.audioUrl) {
    try {
      const resp = await fetch(book.audioUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"
        }
      });

      if (resp.ok) {
        const arrayBuffer = await resp.arrayBuffer();
        fs.writeFileSync(audioFilePath, Buffer.from(arrayBuffer));
        return { path: audioFilePath, isAiGenerated: false };
      }
    } catch (err) {
      console.warn(`[audioService] Gagal unduh audio resmi untuk ${slug}, mencoba fallback TTS:`, err.message);
    }
  }

  // 2. Fallback: Generate concise neural podcast from thesis & main points (fast: ~2-3 seconds)
  const plainText = cleanHtmlToPlainText(book.contentHtml);
  if (!plainText || plainText.length < 20) {
    throw new Error("Teks buku terlalu pendek untuk disintesis menjadi audio");
  }

  // Synthesize executive audio summary (~1500 chars max) for instantaneous response
  const summaryPart = book.summary ? `${book.summary}. ` : "";
  const firstParagraphs = plainText.slice(0, 1500).replace(/\s+/g, " ").trim();
  const textToRead = `Ringkasan buku ${book.title}, karya ${book.author}.\n\nIntisari Utama: ${summaryPart}\n\n${firstParagraphs}`;

  const tempTxtPath = path.join(CACHE_DIR, `${safeSlug}_tts.txt`);
  fs.writeFileSync(tempTxtPath, textToRead, "utf-8");

  try {
    const args = [
      "-m", "edge_tts",
      "-f", tempTxtPath,
      "-v", "id-ID-GadisNeural",
      "--write-media", audioFilePath
    ];

    await execFileAsync("python3", args, { timeout: 30000 });
  } finally {
    try {
      if (fs.existsSync(tempTxtPath)) fs.unlinkSync(tempTxtPath);
    } catch {}
  }

  if (!fs.existsSync(audioFilePath) || fs.statSync(audioFilePath).size < 1024) {
    throw new Error("Gagal menyintesis rekaman audio");
  }

  return { path: audioFilePath, isAiGenerated: true };
}

module.exports = {
  getOrDownloadAudio
};
