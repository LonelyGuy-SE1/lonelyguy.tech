const fs = require("fs/promises");
const path = require("path");
const {
  ROOT,
  PROJECTS_JSON,
  LIVE_APPS_JSON,
  GALLERY_JSON,
  normalizeAssetUrl,
} = require("./paths");
const {
  stripHtml,
  markdownToHtml,
  parseFrontmatter,
  extractFirstImage,
  fallbackSummary,
  readingTime,
} = require("./markdown");
const { toPictureHtml, imageMetadata } = require("./media");

function toSlug(fileName) {
  return fileName.replace(/\.[^.]+$/, "");
}

function formatFallbackTitle(slug) {
  const withoutDate = slug.replace(/^\d{4}-\d{2}-\d{2}[-_]?/, "");
  return (withoutDate || slug).replace(/[-_]/g, " ");
}

function normalizeList(value) {
  if (Array.isArray(value)) return value.filter(Boolean).map(String);
  if (!value) return [];
  return String(value).split(",").map((item) => item.trim()).filter(Boolean);
}

async function readJsonArray(filePath) {
  try {
    const parsed = JSON.parse(await fs.readFile(filePath, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function readMarkdownCollection(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true }).catch(() => []);
  const files = entries.filter((e) => e.isFile() && e.name.endsWith(".md"));
  const records = await Promise.all(
    files.map(async (entry) => {
      const filePath = path.join(directory, entry.name);
      const stats = await fs.stat(filePath);
      const rawText = await fs.readFile(filePath, "utf8");
      const fallbackDate = stats.mtime.toISOString().slice(0, 10);
      const parsed = parseFrontmatter(rawText, fallbackDate);
      const body = parsed.body || "";
      const html = toPictureHtml(markdownToHtml(body));
      const image = normalizeAssetUrl(
        parsed.attributes.image || parsed.attributes.ogImage || extractFirstImage(body),
      );
      return {
        id: parsed.attributes.slug || toSlug(entry.name),
        title: parsed.attributes.title || formatFallbackTitle(toSlug(entry.name)),
        date: parsed.attributes.date || fallbackDate,
        updated: parsed.attributes.updated || parsed.attributes.date || fallbackDate,
        dateLabel: parsed.dateLabel,
        summary: parsed.attributes.summary || parsed.attributes.description || fallbackSummary(body),
        seoTitle: parsed.attributes.seoTitle || "",
        seoDescription: parsed.attributes.seoDescription || parsed.attributes.description || "",
        canonical: parsed.attributes.canonical || "",
        tags: parsed.attributes.tags || [],
        featured: parsed.attributes.featured || false,
        readingTime: parsed.attributes.readingTime || readingTime(body),
        image,
        imageMeta: await imageMetadata(image),
        html,
        text: stripHtml(html),
      };
    }),
  );
  return records.sort((a, b) => b.date.localeCompare(a.date));
}

function altFromFilename(filename) {
  return filename
    .replace(/\.[^.]+$/, "")
    .split(".")
    .filter(Boolean)
    .map((part) => (part === "graph" ? "training graph" : part === "result" ? "result" : part))
    .join(" ");
}

async function readGallery() {
  const entries = await readJsonArray(GALLERY_JSON);
  const records = await Promise.all(
    entries
      .filter((entry) => entry && entry.url)
      .map(async (entry) => {
        const publicPath = entry.url.replace(/^\/+/, "");
        const filePath = path.join(ROOT, publicPath);
        let date = "";
        try {
          date = (await fs.stat(filePath)).mtime.toISOString();
        } catch {
          date = new Date().toISOString();
        }
        const fallbackAlt = altFromFilename(path.basename(publicPath));
        return {
          url: publicPath,
          alt: entry.alt || fallbackAlt,
          caption: entry.caption || entry.alt || fallbackAlt,
          date,
          imageMeta: await imageMetadata(publicPath),
        };
      }),
  );
  return records.sort((a, b) => b.date.localeCompare(a.date));
}

async function readProjects() {
  const entries = await readJsonArray(PROJECTS_JSON);
  const projects = await Promise.all(
    entries
      .filter((entry) => entry && entry.title)
      .map(async (entry) => {
        const repo = String(entry.repo || "").trim();
        const repoName = repo ? repo.split("/").pop() : entry.title;
        const slug =
          entry.slug || repoName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const html = toPictureHtml(markdownToHtml(entry.body || entry.summary || ""));
        const image = normalizeAssetUrl(entry.ogImage || entry.images?.[0]?.src || "");
        const updated = entry.updated || entry.started || new Date().toISOString().slice(0, 10);
        return {
          id: slug,
          slug,
          repo,
          title: entry.title,
          summary: entry.summary || (repo ? `GitHub repository for ${repoName}, part of Lonely Guy's work.` : ""),
          status: entry.status || "project",
          featured: Boolean(entry.featured),
          tags: normalizeList(entry.tags),
          stack: normalizeList(entry.stack),
          metrics: normalizeList(entry.metrics),
          role: entry.role || "",
          demo: entry.demo || "",
          paper: entry.paper || "",
          video: entry.video || "",
          article: entry.article || "",
          url: repo ? `https://github.com/${repo}` : "",
          images: Array.isArray(entry.images) ? entry.images : [],
          image,
          imageMeta: await imageMetadata(image),
          started: entry.started || "",
          updated,
          date: updated,
          dateLabel: entry.status || "project",
          html,
          text: stripHtml(html),
        };
      }),
  );

  return projects.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.updated.localeCompare(a.updated);
  });
}

async function readLiveApps() {
  const entries = await readJsonArray(LIVE_APPS_JSON);
  return entries
    .filter((entry) => entry && entry.title && entry.url)
    .map((entry) => ({
      title: entry.title,
      url: entry.url,
      type: entry.type || "link",
      description: entry.description || "",
      image: normalizeAssetUrl(entry.image || ""),
      links: Array.isArray(entry.links)
        ? entry.links.filter((l) => l && l.label && l.url).map((l) => ({ label: l.label, url: l.url }))
        : [],
    }));
}

module.exports = {
  readMarkdownCollection,
  readGallery,
  readProjects,
  readLiveApps,
};
