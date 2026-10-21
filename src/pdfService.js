const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const { promisify } = require("util");

const execFileAsync = promisify(execFile);
const CACHE_DIR = path.resolve(__dirname, "../cache/pdf");

if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

function buildHtmlTemplate(book, format = "a4") {
  const isMobile = format === "mobile";
  const title = book.title || "Buku";
  const author = book.author || "Penulis";
  const summary = book.summary || "";
  const contentHtml = book.contentHtml || "";
  const coverUrl = book.coverUrl || "";
  const readMins = book.readMinutes || 12;
  const wordCount = book.wordCount || 0;

  const pageSize = isMobile ? "A5" : "A4";
  const pageMargin = isMobile ? "14mm 12mm 16mm 12mm" : "22mm 20mm 25mm 20mm";
  const bodyFontSize = isMobile ? "12pt" : "11pt";
  const bodyLineHeight = isMobile ? "1.65" : "1.75";
  const titleFontSize = isMobile ? "22pt" : "28pt";
  const h2FontSize = isMobile ? "14.5pt" : "16pt";

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <title>${title} — ${author}</title>
  <style>
    @page {
      size: ${pageSize};
      margin: ${pageMargin};
      @bottom-center {
        content: counter(page);
        font-family: 'Georgia', serif;
        font-size: 8.5pt;
        color: #71717a;
      }
      @top-right {
        content: "${title}";
        font-family: 'Georgia', serif;
        font-size: 8pt;
        color: #a1a1aa;
        font-style: italic;
      }
    }
    
    @page:first {
      @top-right { content: normal; }
      @bottom-center { content: normal; }
    }

    body {
      font-family: 'Charter', 'Bitstream Charter', 'Sitka Text', 'Cambria', 'Georgia', serif;
      font-size: ${bodyFontSize};
      line-height: ${bodyLineHeight};
      color: #1f2421;
      background-color: #ffffff;
      margin: 0;
      padding: 0;
      text-rendering: optimizeLegibility;
      -webkit-font-smoothing: antialiased;
    }

    .cover-page {
      page-break-after: always;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
      text-align: center;
      padding: 24px 12px;
    }

    .cover-img {
      max-width: ${isMobile ? "180px" : "220px"};
      max-height: ${isMobile ? "260px" : "320px"};
      border-radius: 8px;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.2);
      margin-bottom: 24px;
      border: 1px solid #e4e4e7;
    }

    .book-title {
      font-size: ${titleFontSize};
      font-weight: 800;
      color: #09090b;
      line-height: 1.25;
      margin: 0 0 8pt;
      letter-spacing: -0.02em;
    }

    .book-author {
      font-size: 13pt;
      color: #52525b;
      margin: 0 0 16pt;
      font-style: italic;
    }

    .book-summary {
      font-size: 11pt;
      color: #27272a;
      max-width: 480px;
      line-height: 1.5;
      margin: 0 auto 20pt;
      padding: 10pt 14pt;
      background-color: #f4f4f5;
      border-left: 3px solid #18181b;
      border-radius: 0 6px 6px 0;
      text-align: left;
    }

    .book-meta {
      display: flex;
      gap: 12px;
      font-size: 9pt;
      color: #71717a;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .content-body {
      padding-top: 6px;
    }

    h2 {
      font-size: ${h2FontSize};
      font-weight: 700;
      color: #111827;
      margin-top: 24pt;
      margin-bottom: 10pt;
      line-height: 1.35;
      page-break-after: avoid;
      break-after: avoid;
      border-bottom: 1.5px solid #f0f0f2;
      padding-bottom: 5pt;
    }

    h3 {
      font-size: 12.5pt;
      font-weight: 600;
      color: #1f2937;
      margin-top: 18pt;
      margin-bottom: 6pt;
      page-break-after: avoid;
      break-after: avoid;
    }

    p {
      margin: 0 0 11pt;
      text-align: justify;
      hyphens: auto;
    }

    blockquote {
      margin: 14pt 0;
      padding: 8pt 14pt;
      background-color: #f8fafc;
      border-left: 3px solid #0284c7;
      color: #334155;
      font-style: italic;
      border-radius: 0 6px 6px 0;
    }

    ul, ol {
      margin: 0 0 12pt;
      padding-left: 20pt;
    }

    li {
      margin-bottom: 5pt;
    }

    .end-note {
      margin-top: 32pt;
      padding-top: 14pt;
      border-top: 1px dashed #d1d5db;
      font-size: 8.5pt;
      color: #6b7280;
      text-align: center;
      font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    }
  </style>
</head>
<body>
  <div class="cover-page">
    ${coverUrl ? `<img class="cover-img" src="${coverUrl}" alt="${title}" />` : ""}
    <h1 class="book-title">${title}</h1>
    <div class="book-author">oleh ${author}</div>
    ${summary ? `<div class="book-summary">${summary}</div>` : ""}
    <div class="book-meta">
      <span>⏱️ ${readMins} Menit Baca</span>
      <span>•</span>
      <span>📝 ${wordCount} Kata</span>
      <span>•</span>
      <span>${isMobile ? "Mobile Edition" : "Print Edition"}</span>
    </div>
  </div>

  <div class="content-body">
    ${contentHtml}
    <div class="end-note">
      Disusun rapi untuk dibaca secara luring via Telegram Bot (@f15libary_bot). Dikonversi dari F15 Library.
    </div>
  </div>
</body>
</html>`;
}

async function getOrGeneratePdf(book, format = "a4") {
  const safeSlug = (book.slug || "buku").replace(/[^a-z0-9_-]/gi, "");
  const pdfFileName = `${safeSlug}_${format}.pdf`;
  const pdfPath = path.join(CACHE_DIR, pdfFileName);

  // Return cached if exists and not empty
  if (fs.existsSync(pdfPath) && fs.statSync(pdfPath).size > 1024) {
    return pdfPath;
  }

  const htmlContent = buildHtmlTemplate(book, format);
  const tempHtmlPath = path.join(CACHE_DIR, `${safeSlug}_${format}.html`);
  fs.writeFileSync(tempHtmlPath, htmlContent, "utf-8");

  const braveBin = "/opt/brave-bin/brave";
  const args = [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--no-pdf-header-footer",
    `--print-to-pdf=${pdfPath}`,
    tempHtmlPath
  ];

  try {
    await execFileAsync(braveBin, args, { timeout: 30000 });
  } finally {
    try {
      if (fs.existsSync(tempHtmlPath)) fs.unlinkSync(tempHtmlPath);
    } catch {}
  }

  if (!fs.existsSync(pdfPath) || fs.statSync(pdfPath).size === 0) {
    throw new Error("Gagal mengonversi buku ke format PDF");
  }

  return pdfPath;
}

module.exports = {
  getOrGeneratePdf
};
