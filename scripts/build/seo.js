const fs = require("fs/promises");
const path = require("path");
const {
  ROOT,
  SEARCH_INDEX_JSON,
  SITE_INDEX_JSON,
  STATIC_PAGES,
  canonicalPath,
  canonicalUrl,
  collectionUrl,
  recordUrl,
  absoluteImageUrl,
} = require("./paths");
const { escapeHtml, escapeXml, extractYouTubeId, extractYouTubeIdsFromHtml } = require("./markdown");
const { toRootRelativePaths } = require("./media");

function sitemapEntry(config, pathname, options = {}) {
  const imageTags = (options.images || [])
    .filter(Boolean)
    .filter((image) => {
      const raw = image.src || image;
      return !/^https?:\/\//i.test(raw) || String(raw).startsWith(config.baseUrl);
    })
    .map((image) => {
      const loc = absoluteImageUrl(config, image.src || image);
      const caption = image.alt || image.caption || "";
      return `<image:image><image:loc>${escapeXml(loc)}</image:loc>${caption ? `<image:caption>${escapeXml(caption)}</image:caption>` : ""}</image:image>`;
    })
    .join("");
  const videoTags = (options.videos || [])
    .filter((v) => v && v.id)
    .map((video) => {
      const embedUrl = `https://www.youtube.com/embed/${escapeXml(video.id)}`;
      const thumbnail = video.thumbnail ? escapeXml(absoluteImageUrl(config, video.thumbnail)) : "";
      return `<video:video><video:thumbnail_loc>${thumbnail}</video:thumbnail_loc><video:title>${escapeXml(video.title || "Video walkthrough")}</video:title><video:description>${escapeXml(video.description || "Video walkthrough")}</video:description><video:content_loc>https://www.youtube.com/watch?v=${escapeXml(video.id)}</video:content_loc><video:player_loc>${escapeXml(embedUrl)}</video:player_loc><video:publication_date>${escapeXml(video.date || "")}</video:publication_date></video:video>`;
    })
    .join("");
  return `<url><loc>${escapeXml(canonicalUrl(config, pathname))}</loc>${options.lastmod ? `<lastmod>${escapeXml(options.lastmod)}</lastmod>` : ""}<changefreq>${options.changefreq || "monthly"}</changefreq><priority>${options.priority || "0.7"}</priority>${imageTags}${videoTags}</url>`;
}

async function generateSitemap(config, updates, articles, gallery, projects, liveApps) {
  const entries = [
    sitemapEntry(config, "/", { changefreq: "weekly", priority: "1.0" }),
    sitemapEntry(config, "/stack", { changefreq: "monthly", priority: "0.7" }),
    sitemapEntry(config, "/contact", { changefreq: "yearly", priority: "0.6" }),
    sitemapEntry(config, "/search", { changefreq: "monthly", priority: "0.4" }),
    sitemapEntry(config, "/gallery", {
      changefreq: "monthly",
      priority: "0.7",
      images: gallery.map((item) => ({ src: item.url, caption: item.caption })),
    }),
    sitemapEntry(config, "/updates", { changefreq: "weekly", priority: "0.8" }),
    sitemapEntry(config, "/articles", { changefreq: "weekly", priority: "0.8" }),
    sitemapEntry(config, "/projects", { changefreq: "monthly", priority: "0.8" }),
    sitemapEntry(config, "/apps", {
      changefreq: "monthly",
      priority: "0.7",
      images: liveApps.filter((a) => a.image && !/^https?:\/\//i.test(a.image)).map((a) => ({ src: a.image, caption: a.title })),
    }),
  ];
  for (const r of updates) {
    entries.push(sitemapEntry(config, `/updates/${r.id}`, { lastmod: r.updated || r.date, priority: "0.7", images: r.image ? [{ src: r.image }] : [] }));
  }
  for (const r of articles) {
    const articleVideoIds = extractYouTubeIdsFromHtml(r.html);
    entries.push(sitemapEntry(config, `/articles/${r.id}`, {
      lastmod: r.updated || r.date,
      priority: "0.9",
      images: r.image ? [{ src: r.image }] : [],
      videos: articleVideoIds.map((id) => ({
        id,
        title: `${r.title} - video walkthrough`,
        description: r.summary,
        thumbnail: r.image,
        date: r.updated || r.date,
      })),
    }));
  }
  for (const r of projects) {
    const projectVideos = [];
    if (r.video) {
      const videoId = extractYouTubeId(r.video);
      if (videoId) {
        projectVideos.push({ id: videoId, title: `${r.title} walkthrough`, description: r.summary, thumbnail: r.image, date: r.updated });
      }
    }
    entries.push(sitemapEntry(config, `/projects/${r.id}`, {
      lastmod: r.updated,
      priority: r.featured ? "0.85" : "0.7",
      images: r.images || [],
      videos: projectVideos,
    }));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${entries.join("\n")}\n</urlset>`;
  await fs.writeFile(path.join(ROOT, "sitemap.xml"), xml, "utf8");
  console.log("  -> sitemap.xml");
}

function rssDate(dateStr) {
  return new Date(dateStr).toUTCString();
}

async function generateRssFeed(config, articles) {
  const items = articles.map((r) => {
    const url = recordUrl(config, "articles", r.id);
    const imageTag = r.image ? `<figure><img src="${absoluteImageUrl(config, r.image)}" alt="" /></figure>` : "";
    return `    <item>\n      <title><![CDATA[${r.title}]]></title>\n      <link>${url}</link>\n      <guid isPermaLink="true">${url}</guid>\n      <pubDate>${rssDate(r.date)}</pubDate>\n      <description><![CDATA[${r.summary}]]></description>\n      <content:encoded><![CDATA[${imageTag}${toRootRelativePaths(r.html)}]]></content:encoded>\n      <author>${escapeHtml(config.author.email || "")} (${escapeHtml(config.author.name)})</author>\n    </item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>${escapeHtml(config.siteName)}</title>\n    <link>${canonicalUrl(config, "/")}</link>\n    <description>${escapeHtml(config.description)}</description>\n    <language>${escapeHtml(config.seo.language)}</language>\n    <lastBuildDate>${rssDate(new Date().toISOString())}</lastBuildDate>\n    <atom:link href="${config.baseUrl}/feed.xml" rel="self" type="application/rss+xml" />\n${items.join("\n")}\n  </channel>\n</rss>`;
  await fs.writeFile(path.join(ROOT, "feed.xml"), xml, "utf8");
  console.log("  -> feed.xml");
}

async function generateJsonFeed(config, articles) {
  const items = articles.map((r) => {
    const url = recordUrl(config, "articles", r.id);
    return {
      id: url,
      url,
      title: r.title,
      summary: r.summary,
      content_html: toRootRelativePaths(r.html),
      image: absoluteImageUrl(config, r.image),
      date_published: `${r.date}T00:00:00Z`,
      date_modified: `${r.updated || r.date}T00:00:00Z`,
      tags: r.tags,
      author: { name: config.author.name, url: canonicalUrl(config, "/") },
    };
  });
  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: config.siteName,
    home_page_url: canonicalUrl(config, "/"),
    feed_url: `${config.baseUrl}/feed.json`,
    description: config.description,
    authors: [{ name: config.author.name, url: canonicalUrl(config, "/") }],
    language: config.seo.language,
    items,
  };
  await fs.writeFile(path.join(ROOT, "feed.json"), JSON.stringify(feed, null, 2), "utf8");
  console.log("  -> feed.json");
}

function makeSearchRecords(config, updates, articles, gallery, projects, liveApps) {
  const records = [
    { type: "page", title: "Home", summary: config.description, url: "/", content: config.author.description || "" },
    ...STATIC_PAGES.map((page) => ({
      type: "page",
      title: page.title,
      summary: page.description,
      url: page.path,
      content: page.sections.map((section) => `${section.title} ${section.body}`).join(" "),
    })),
    {
      type: "page",
      title: "Gallery",
      summary: "Visual artifacts from Lonely Guy's robotics, reinforcement learning, cyber environment, and project work.",
      url: "/gallery",
      content: gallery.map((item) => item.caption).join(" "),
    },
    {
      type: "page",
      title: "Subdomains & Live Apps",
      summary: "Deployed apps, documentation sites, and live demos.",
      url: "/apps",
      content: (liveApps || []).map((a) => `${a.title} ${a.description || ""}`).join(" "),
    },
  ];
  for (const [type, items] of [["updates", updates], ["articles", articles]]) {
    for (const item of items) {
      records.push({
        type,
        title: item.title,
        summary: item.summary,
        url: canonicalPath(`${type}/${item.id}`),
        date: item.date,
        tags: item.tags || [],
        content: item.text || "",
      });
    }
  }
  for (const item of projects) {
    records.push({
      type: "projects",
      title: item.title,
      summary: item.summary,
      url: canonicalPath(`projects/${item.id}`),
      date: item.updated,
      tags: item.tags || [],
      content: [item.text, item.stack?.join(" "), item.metrics?.join(" ")].filter(Boolean).join(" "),
    });
  }
  for (const item of gallery) {
    records.push({ type: "gallery", title: item.caption, summary: item.alt, url: "/gallery", content: item.url });
  }
  for (const item of liveApps || []) {
    records.push({ type: "apps", title: item.title, summary: item.description || "", url: "/apps", tags: [item.type || "link"], content: "" });
  }
  return records;
}

async function generateMachineIndexes(config, updates, articles, gallery, projects, liveApps) {
  const searchRecords = makeSearchRecords(config, updates, articles, gallery, projects, liveApps);
  await fs.writeFile(SEARCH_INDEX_JSON, JSON.stringify(searchRecords, null, 2), "utf8");
  const siteIndex = {
    site: { name: config.siteName, url: canonicalUrl(config, "/"), description: config.description, author: config.author },
    generatedAt: new Date().toISOString(),
    routes: searchRecords.map((record) => ({
      type: record.type,
      title: record.title,
      url: canonicalUrl(config, record.url),
      summary: record.summary,
      tags: record.tags || [],
      date: record.date || "",
    })),
  };
  await fs.writeFile(SITE_INDEX_JSON, JSON.stringify(siteIndex, null, 2), "utf8");
  console.log("  -> search-index.json");
  console.log("  -> site-index.json");
}

async function generateLlmsTxt(config, updates, articles, projects, liveApps) {
  const lines = [
    `# ${config.siteName}`,
    `> ${config.description}`,
    "",
    `${config.author.alternateName} is building toward autonomous robotic assistants through reinforcement learning, robotics, world models, embodied AI, LLM agents, and systems work.`,
    "",
    "## Navigation",
    `- Home: ${canonicalUrl(config, "/")}`,
    `- Stack: ${canonicalUrl(config, "/stack")}`,
    `- Projects: ${collectionUrl(config, "projects")}`,
    `- Articles: ${collectionUrl(config, "articles")}`,
    `- Updates: ${collectionUrl(config, "updates")}`,
    `- Live Apps: ${collectionUrl(config, "apps")}`,
    `- Gallery: ${canonicalUrl(config, "/gallery")}`,
    `- Search index JSON: ${config.baseUrl}/search-index.json`,
    `- Site index JSON: ${config.baseUrl}/site-index.json`,
    "",
  ];
  if (projects.length) {
    lines.push("## Projects", ...projects.map((r) => `- [${r.title}](${recordUrl(config, "projects", r.id)}): ${r.summary}`), "");
  }
  if (liveApps.length) {
    lines.push("## Live Apps", ...liveApps.map((a) => `- [${a.title}](${a.url}): ${a.description || a.type}`), "");
  }
  if (articles.length) {
    lines.push("## Articles", ...articles.map((r) => `- [${r.title}](${recordUrl(config, "articles", r.id)}): ${r.summary}`), "");
  }
  if (updates.length) {
    lines.push("## Updates", ...updates.map((r) => `- [${r.title}](${recordUrl(config, "updates", r.id)}): ${r.summary}`), "");
  }
  lines.push("## Profiles", ...(config.socials || []).map((s) => `- [${s.label}](${s.url})`));
  await fs.writeFile(path.join(ROOT, "llms.txt"), lines.join("\n"), "utf8");
  console.log("  -> llms.txt");
}

async function generateRobotsTxt(config) {
  const content = `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /scripts/\n\nSitemap: ${config.baseUrl}/sitemap.xml\n`;
  await fs.writeFile(path.join(ROOT, "robots.txt"), content, "utf8");
  console.log("  -> robots.txt");
}

async function submitIndexNow(updates, articles, projects) {
  const key = "496f1371c0834c9bb30055449bdbe511";
  const canonicalBase = "https://www.lonelyguy.tech";
  const urls = [
    `${canonicalBase}/`,
    ...updates.map((r) => `${canonicalBase}/updates/${r.id}`),
    ...articles.map((r) => `${canonicalBase}/articles/${r.id}`),
    ...projects.map((r) => `${canonicalBase}/projects/${r.id}`),
    `${canonicalBase}/gallery`,
    `${canonicalBase}/search`,
    `${canonicalBase}/stack`,
    `${canonicalBase}/contact`,
    `${canonicalBase}/updates`,
    `${canonicalBase}/articles`,
    `${canonicalBase}/projects`,
    `${canonicalBase}/apps`,
  ];

  try {
    const res = await fetch("https://api.indexnow.org/IndexNow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: "www.lonelyguy.tech", key, keyLocation: `${canonicalBase}/${key}.txt`, urlList: urls }),
    });
    console.log(res.ok ? `  submitted ${urls.length} URLs to IndexNow (${res.status})` : `  IndexNow responded ${res.status} (non-critical, skipping)`);
  } catch (err) {
    console.log(`  IndexNow submission failed (non-critical): ${err.message}`);
  }
}

module.exports = {
  generateSitemap,
  generateRssFeed,
  generateJsonFeed,
  generateMachineIndexes,
  generateLlmsTxt,
  generateRobotsTxt,
  submitIndexNow,
};
