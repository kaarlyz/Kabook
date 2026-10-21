const fs = require("fs");
const path = require("path");

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
  "Accept": "*/*"
};

const API_BASE = "https://f15-api.imajikreasi.com";

/**
 * Fetches and decodes the Turbo-JSON stream for a book slug
 */
async function fetchBookDetails(slug) {
  const cleanSlug = slug.trim().replace(/^books\//, "");
  const dataUrl = `https://www.f15library.com/books/${cleanSlug}.data`;

  const resp = await fetch(dataUrl, { headers: HEADERS });
  if (!resp.ok) {
    throw new Error(`Gagal menghubungi server F15 (HTTP ${resp.status})`);
  }

  const rawJson = await resp.json();

  // Locate book object
  let bookDict = null;
  for (const item of rawJson) {
    if (
      typeof item === "object" &&
      item !== null &&
      Object.values(item).some(
        (v) => typeof v === "number" && v < rawJson.length && rawJson[v] === cleanSlug
      )
    ) {
      bookDict = item;
      break;
    }
  }

  if (!bookDict && rawJson.length > 10) {
    bookDict = rawJson[10];
  }

  if (!bookDict) {
    throw new Error("Format data buku tidak dikenali");
  }

  // Decode keys & values
  const decoded = {};
  for (const [k, v] of Object.entries(bookDict)) {
    const keyIdx = parseInt(k.replace("_", ""), 10);
    const keyName = keyIdx < rawJson.length ? rawJson[keyIdx] : k;
    const val = typeof v === "number" && v < rawJson.length && v >= 0 ? rawJson[v] : v;
    decoded[keyName] = val;
  }

  // Decode audio object if present
  let audioData = null;
  if (decoded.audio && typeof decoded.audio === "object") {
    audioData = {};
    for (const [k, v] of Object.entries(decoded.audio)) {
      const kIdx = parseInt(k.replace("_", ""), 10);
      const kName = kIdx < rawJson.length ? rawJson[kIdx] : k;
      const vVal = typeof v === "number" && v < rawJson.length && v >= 0 ? rawJson[v] : v;
      audioData[kName] = vVal;
    }
  }

  const result = {
    id: decoded.id,
    slug: decoded.slug || cleanSlug,
    title: decoded.title || "Judul Tidak Diketahui",
    author: decoded.author || "Penulis Tidak Diketahui",
    summary: decoded.summary || "",
    contentHtml: decoded.contentHtml || "",
    coverUrl: decoded.coverUrl || "",
    thumbnailUrl: decoded.thumbnailUrl || "",
    readMinutes: decoded.readMinutes || 12,
    wordCount: decoded.wordCount || 0,
    audio: audioData,
    audioUrl: audioData?.file ? `${API_BASE}/assets/audio/${cleanSlug}/${encodeURIComponent(audioData.file)}` : null
  };

  return result;
}

/**
 * Splits raw contentHtml into structured chapters for in-Telegram reading
 */
function extractChapters(contentHtml) {
  if (!contentHtml) return [];

  // Match <h2> tags and content between them
  const regex = /<h2[^>]*>(.*?)<\/h2>(.*?)(?=<h2|$)/gis;
  const chapters = [];
  let match;

  while ((match = regex.exec(contentHtml)) !== null) {
    const rawTitle = match[1].replace(/<[^>]+>/g, "").trim();
    const rawBody = match[2];

    // Clean body for Telegram HTML
    let cleanText = rawBody
      .replace(/<p>/gi, "")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<blockquote>/gi, "\n<i>💡 ")
      .replace(/<\/blockquote>/gi, "</i>\n\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<strong>(.*?)<\/strong>/gi, "<b>$1</b>")
      .replace(/<em>(.*?)<\/em>/gi, "<i>$1</i>")
      .replace(/<[^>]+>/g, "") // strip remaining tags
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    chapters.push({
      title: rawTitle,
      text: cleanText
    });
  }

  return chapters;
}

module.exports = {
  fetchBookDetails,
  extractChapters
};
