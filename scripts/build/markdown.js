const { normalizeAssetUrl } = require("./paths");

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeXml(value) {
  return escapeHtml(value);
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("\n", " ");
}

function stripHtml(value) {
  return String(value || "")
    .replace(/<script\b[\s\S]*?<\/script(?:\s+[^>]*)?\s*>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style(?:\s+[^>]*)?\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeLineEndings(value) {
  return String(value || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
}

function externalAttrs(url) {
  return /^https?:\/\//i.test(url) ? ' target="_blank" rel="noreferrer"' : "";
}

function inlineMarkdown(text) {
  return escapeHtml(text)
    .replace(
      /\[!\[([^\]]*)\]\(([^)]+)\)\]\(([^)]+)\)/g,
      (_, alt, imgUrl, linkUrl) =>
        `<a href="${escapeAttr(linkUrl)}"${externalAttrs(linkUrl)}><img src="${escapeAttr(normalizeAssetUrl(imgUrl))}" alt="${escapeAttr(alt)}" loading="lazy" decoding="async"></a>`,
    )
    .replace(
      /!\[([^\]]*)\]\(([^)]+)\)/g,
      (_, alt, src) =>
        `<img src="${escapeAttr(normalizeAssetUrl(src))}" alt="${escapeAttr(alt)}" loading="lazy" decoding="async">`,
    )
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      (_, label, url) =>
        `<a href="${escapeAttr(url)}"${externalAttrs(url)}>${escapeHtml(label)}</a>`,
    )
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function extractYouTubeId(url) {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase();
    if (host === "youtu.be") return parsed.pathname.replace(/^\/+/, "").split("/")[0];
    if (host === "youtube.com" || host.endsWith(".youtube.com")) {
      return parsed.searchParams.get("v") || parsed.pathname.split("/").pop();
    }
  } catch {}
  return "";
}

function youtubeEmbedHtml(url, videoTitle) {
  const id = extractYouTubeId(url);
  if (!id || !/^[a-zA-Z0-9_-]{6,}$/.test(id)) return "";
  const title = videoTitle || "Video walkthrough";
  return `<div class="reader-video"><iframe src="https://www.youtube-nocookie.com/embed/${escapeAttr(id)}" title="${escapeAttr(title)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`;
}

function extractYouTubeIdsFromHtml(html) {
  const ids = [];
  const regex = /youtube(?:-nocookie)?\.com\/embed\/([a-zA-Z0-9_-]{6,})/g;
  let match;
  while ((match = regex.exec(html)) !== null) ids.push(match[1]);
  return [...new Set(ids)];
}

function renderCodeBlock(lang, code) {
  if (lang === "mermaid") return `<div class="mermaid">${code}</div>`;
  return `<pre><code>${escapeHtml(code)}</code></pre>`;
}

function markdownToHtml(markdown) {
  const normalized = normalizeLineEndings(markdown);
  const codeBlocks = [];
  const processed = normalized.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const index = codeBlocks.length;
    codeBlocks.push({ lang: lang.toLowerCase(), code: code.replace(/\n$/, "") });
    return `\n\n%%CODE_BLOCK_${index}%%\n\n`;
  });

  return processed
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((block) => {
      const codeMatch = block.match(/^%%CODE_BLOCK_(\d+)%%$/);
      if (codeMatch) {
        const { lang, code } = codeBlocks[parseInt(codeMatch[1], 10)];
        return renderCodeBlock(lang, code);
      }

      const youtubeMatch = block.match(/^\{%\s*youtube\s+([^%]+?)\s*%\}$/i);
      if (youtubeMatch) return youtubeEmbedHtml(youtubeMatch[1]);

      if (block.startsWith("```") && block.endsWith("```")) {
        const langMatch = block.match(/^```(\w+)/);
        const lang = langMatch ? langMatch[1].toLowerCase() : "";
        const code = block.replace(/^```[\w-]*\n?/, "").replace(/\n?```$/, "");
        return renderCodeBlock(lang, code);
      }

      if (/^#{1,6}\s/.test(block)) {
        const m = block.match(/^(#{1,6})\s(.+)$/);
        return `<h${m[1].length}>${inlineMarkdown(m[2])}</h${m[1].length}>`;
      }

      const lines = block.split("\n");
      if (
        lines.length >= 2 &&
        lines.every((l) => l.includes("|")) &&
        /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(lines[1])
      ) {
        const parseRow = (line) =>
          line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
        const headers = parseRow(lines[0]);
        const rows = lines.slice(2).map(parseRow);
        return `<table><thead><tr>${headers.map((c) => `<th>${inlineMarkdown(c)}</th>`).join("")}</tr></thead><tbody>${rows
          .map((row) => `<tr>${row.map((c) => `<td>${inlineMarkdown(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table>`;
      }

      if (lines.every((l) => /^[-*]\s/.test(l))) {
        return `<ul>${lines.map((l) => `<li>${inlineMarkdown(l.replace(/^[-*]\s/, ""))}</li>`).join("")}</ul>`;
      }

      if (lines.every((l) => /^\d+\.\s/.test(l))) {
        return `<ol>${lines.map((l) => `<li>${inlineMarkdown(l.replace(/^\d+\.\s/, ""))}</li>`).join("")}</ol>`;
      }

      if (lines.every((l) => /^>\s?/.test(l))) {
        return `<blockquote>${inlineMarkdown(lines.map((l) => l.replace(/^>\s?/, "")).join(" "))}</blockquote>`;
      }

      if (/^!\[([^\]]*)\]\(([^)]+)\)$/.test(block)) {
        const m = block.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        return `<div class="reader-media"><img src="${escapeAttr(normalizeAssetUrl(m[2]))}" alt="${escapeAttr(m[1])}" loading="lazy" decoding="async"></div>`;
      }

      if (block === "---") return "<hr>";

      return `<p>${lines.map(inlineMarkdown).join("<br>")}</p>`;
    })
    .join("");
}

function parseFrontmatter(rawText, fallbackDate) {
  const text = normalizeLineEndings(rawText);
  if (!text.startsWith("---\n")) {
    return { attributes: {}, body: text.trim(), dateLabel: fallbackDate };
  }
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { attributes: {}, body: text.trim(), dateLabel: fallbackDate };
  const attributes = {};
  for (const line of m[1].split("\n")) {
    const sep = line.indexOf(":");
    if (sep === -1) continue;
    const key = line.slice(0, sep).trim();
    const value = line.slice(sep + 1).trim();
    if (key === "tags" || key === "keywords") {
      attributes[key] = value.split(",").map((item) => item.trim()).filter(Boolean);
    } else if (key === "featured") {
      attributes[key] = /^(true|yes|1)$/i.test(value);
    } else {
      attributes[key] = value;
    }
  }
  return { attributes, body: m[2].trim(), dateLabel: attributes.date || fallbackDate };
}

function extractFirstImage(markdownBody) {
  const m = normalizeLineEndings(markdownBody).match(/!\[[^\]]*\]\(([^)]+)\)/);
  return m ? m[1] : "";
}

function fallbackSummary(markdownBody) {
  const line = normalizeLineEndings(markdownBody)
    .split(/\n+/)
    .map((l) => l.trim())
    .find((l) => l && !l.startsWith("#") && !l.startsWith("-") && !l.startsWith("!") && !l.startsWith("{%"));
  return line || "No summary yet.";
}

function readingTime(markdownBody) {
  const words = normalizeLineEndings(markdownBody)
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[^\w\s-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

module.exports = {
  escapeHtml,
  escapeXml,
  escapeAttr,
  stripHtml,
  externalAttrs,
  extractYouTubeId,
  extractYouTubeIdsFromHtml,
  markdownToHtml,
  parseFrontmatter,
  extractFirstImage,
  fallbackSummary,
  readingTime,
};
