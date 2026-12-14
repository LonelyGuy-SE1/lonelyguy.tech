const fs = require("fs/promises");
const path = require("path");

const ROOT = path.resolve(__dirname, "../..");
const DATA_DIR = path.join(ROOT, "data");
const CONFIG_PATH = path.join(ROOT, "site.config.json");
const PROJECTS_JSON = path.join(DATA_DIR, "projects.json");
const LIVE_APPS_JSON = path.join(DATA_DIR, "live-apps.json");
const GALLERY_JSON = path.join(DATA_DIR, "gallery.json");
const BUILD_DIR = path.join(ROOT, "assets", "build");
const SEARCH_INDEX_JSON = path.join(ROOT, "search-index.json");
const SITE_INDEX_JSON = path.join(ROOT, "site-index.json");
const GALLERY_DIR = path.join(ROOT, "gallery");

const COLLECTION_DIRS = {
  updates: path.join(ROOT, "updates"),
  articles: path.join(ROOT, "articles"),
};

const STATIC_PAGES = [
  {
    id: "stack",
    path: "/stack",
    title: "skill tree / sub stuff",
    description:
      "this section is something ive always struggled with, when exactly could one call that they have acquired a certain skill, im sure the field keeps evolving... so its better to judge me by having a talk. also what if i learned something but forgot it, or learned it but cannot apply it.",
    kicker: "stack",
    sections: [],
  },
  {
    id: "contact",
    path: "/contact",
    title: "Contact",
    description:
      "Canonical links and contact routes for lonely guy across GitHub, X, Hugging Face, LinkedIn, email, and Discord.",
    kicker: "links",
    sections: [],
  },
];

function normalizeBaseUrl(value) {
  return String(value || "https://lonelyguy.tech").replace(/\/+$/, "");
}

async function loadSiteConfig() {
  const defaults = {
    baseUrl: "https://lonelyguy.tech",
    siteName: "Lonely Guy",
    shortName: "Lonely Guy",
    description:
      "Lonely Guy (Greeshma Surya) - CS undergrad building autonomous robotic assistants through reinforcement learning, robotics, world models, and embodied AI. Projects, research, and technical writing on RL, systems, and LLM agents.",
    author: { name: "Greeshma Surya", alternateName: "Lonely Guy", sameAs: [], knowsAbout: [] },
    seo: {
      defaultTitle: "Lonely Guy - RL, Robotics, Embodied AI & Systems Portfolio",
      defaultDescription:
        "Lonely Guy - CS undergrad building autonomous robotic assistants through reinforcement learning, robotics, world models, embodied AI, and systems. Portfolio with blogs, projects, and research.",
      defaultImage: "/assets/SE1.jpg",
      twitterHandle: "@lonelyguyse1",
      language: "en-US",
      locale: "en_US",
      themeColor: "#0b0504",
    },
    analytics: { vercelAnalytics: true, vercelSpeedInsights: true },
    socials: [],
    gsc: { propertyUrl: "https://lonelyguy.tech/" },
  };

  try {
    const parsed = JSON.parse(await fs.readFile(CONFIG_PATH, "utf8"));
    return {
      ...defaults,
      ...parsed,
      baseUrl: normalizeBaseUrl(parsed.baseUrl || defaults.baseUrl),
      author: { ...defaults.author, ...(parsed.author || {}) },
      seo: { ...defaults.seo, ...(parsed.seo || {}) },
      analytics: { ...defaults.analytics, ...(parsed.analytics || {}) },
      gsc: { ...defaults.gsc, ...(parsed.gsc || {}) },
    };
  } catch {
    return defaults;
  }
}

function canonicalPath(pathname) {
  if (!pathname || pathname === "/") return "/";
  return "/" + String(pathname).replace(/^\/+|\/+$/g, "");
}

function canonicalUrl(config, pathname) {
  const cleanPath = canonicalPath(pathname);
  return cleanPath === "/" ? `${config.baseUrl}/` : `${config.baseUrl}${cleanPath}`;
}

function collectionUrl(config, type) {
  return canonicalUrl(config, type);
}

function recordUrl(config, type, slug) {
  return canonicalUrl(config, `${type}/${slug}`);
}

function normalizeAssetUrl(assetPath) {
  if (!assetPath) return "";
  const normalized = String(assetPath).trim().replace(/\\/g, "/");
  if (!normalized) return "";
  if (/^https?:\/\//i.test(normalized) || normalized.startsWith("/")) return normalized;
  if (/\.(png|jpe?g|webp|gif|svg)$/i.test(normalized) && !normalized.includes("/")) {
    return `gallery/${normalized}`;
  }
  return normalized;
}

function toRootPath(assetPath) {
  if (!assetPath || /^https?:\/\//i.test(assetPath)) return assetPath;
  return "/" + String(assetPath).replace(/^\/+/, "");
}

function absoluteImageUrl(config, image) {
  const raw = normalizeAssetUrl(image || config.seo.defaultImage || "/assets/SE1.jpg");
  return /^https?:\/\//i.test(raw) ? raw : `${config.baseUrl}${toRootPath(raw)}`;
}

module.exports = {
  ROOT,
  DATA_DIR,
  PROJECTS_JSON,
  LIVE_APPS_JSON,
  GALLERY_JSON,
  BUILD_DIR,
  SEARCH_INDEX_JSON,
  SITE_INDEX_JSON,
  GALLERY_DIR,
  COLLECTION_DIRS,
  STATIC_PAGES,
  loadSiteConfig,
  canonicalPath,
  canonicalUrl,
  collectionUrl,
  recordUrl,
  normalizeAssetUrl,
  toRootPath,
  absoluteImageUrl,
};
