const tabButtons = Array.from(document.querySelectorAll("[role='tab']"));
const tabPanels = Array.from(document.querySelectorAll("[role='tabpanel']"));
const crumbCurrent = document.getElementById("crumb-current");
const progressBar = document.getElementById("scroll-progress-bar");
const scrollTopLinks = Array.from(document.querySelectorAll("[data-scroll-top]"));
const tabsSection = document.getElementById("tabs");
const gallerySearch = document.getElementById("gallery-search");
const galleryGrid = document.getElementById("gallery-grid");
const galleryLightbox = document.getElementById("gallery-lightbox");
const galleryLightboxImage = document.getElementById("gallery-lightbox-image");
const galleryLightboxCaption = document.getElementById("gallery-lightbox-caption");
const galleryLightboxClose = Array.from(document.querySelectorAll("[data-lightbox-close]"));

const TECH_BADGES = {
  "python 3.12": { label: "Python 3.12", color: "3776ab", logo: "python" },
  "python": { label: "Python", color: "3776ab", logo: "python" },
  "fastapi": { label: "FastAPI", color: "009688", logo: "fastapi" },
  "supabase (postgresql)": { label: "Supabase", color: "3ecf8e", logo: "supabase" },
  "supabase": { label: "Supabase", color: "3ecf8e", logo: "supabase" },
  "upstash redis": { label: "Upstash Redis", color: "dc382d", logo: "redis" },
  "redis": { label: "Redis", color: "dc382d", logo: "redis" },
  "weasyprint": { label: "WeasyPrint", color: "e16737" },
  "jinja2": { label: "Jinja2", color: "a4243c" },
  "vanilla html/css/js": { label: "Vanilla HTML/CSS/JS", color: "e34f26" },
  "html": { label: "HTML", color: "e34f26", logo: "html5" },
  "css": { label: "CSS", color: "1572b6", logo: "css3" },
  "javascript": { label: "JavaScript", color: "f7df1e", logo: "javascript", logoColor: "000" },
  "c++": { label: "C++", color: "00599c", logo: "cplusplus" },
  "cpp": { label: "C++", color: "00599c", logo: "cplusplus" },
  "rust": { label: "Rust", color: "ce422b", logo: "rust" },
  "pytorch": { label: "PyTorch", color: "ee4c2c", logo: "pytorch" },
  "tensorflow": { label: "TensorFlow", color: "ff6f00", logo: "tensorflow" },
  "numpy": { label: "NumPy", color: "4dabcf", logo: "numpy" },
  "pandas": { label: "pandas", color: "150458", logo: "pandas" },
  "scikit-learn": { label: "scikit-learn", color: "f7931e", logo: "scikitlearn", logoColor: "000" },
  "matplotlib": { label: "Matplotlib", color: "11557c", logo: "matplotlib" },
  "docker": { label: "Docker", color: "2496ed", logo: "docker" },
  "postgresql": { label: "PostgreSQL", color: "4169e1", logo: "postgresql" },
  "sqlite": { label: "SQLite", color: "003b57", logo: "sqlite" },
  "github pages": { label: "GitHub Pages", color: "222", logo: "githubpages" },
  "github actions": { label: "GitHub Actions", color: "2088ff", logo: "githubactions" },
  "vercel": { label: "Vercel", color: "000", logo: "vercel" },
  "hugging face": { label: "Hugging Face", color: "ffcc00", logo: "huggingface", logoColor: "000" },
  "openai": { label: "OpenAI", color: "412991", logo: "openai" },
  "langchain": { label: "LangChain", color: "1c3c3c" },
  "flask": { label: "Flask", color: "000", logo: "flask" },
  "django": { label: "Django", color: "092e20", logo: "django" },
  "react": { label: "React", color: "61dafb", logo: "react" },
  "next.js": { label: "Next.js", color: "000", logo: "nextdotjs" },
  "svelte": { label: "Svelte", color: "ff3e00", logo: "svelte" },
  "three.js": { label: "Three.js", color: "000", logo: "threedotjs" },
  "webgl": { label: "WebGL", color: "990000" },
  "websocket": { label: "WebSocket", color: "2c3e50" },
  "sse": { label: "SSE", color: "ff6b35" },
  "grpc": { label: "gRPC", color: "244c5a", logo: "grpc" },
  "REST API": { label: "REST API", color: "6cc644" },
  "JWT": { label: "JWT", color: "000" },
  "oauth": { label: "OAuth", color: "4285f4" },
  "celery": { label: "Celery", color: "a4243c" },
  "nginx": { label: "nginx", color: "009639", logo: "nginx" },
  "linux": { label: "Linux", color: "fcc624", logo: "linux" },
  "bash": { label: "Bash", color: "4eaa25", logo: "gnubash" },
  "git": { label: "Git", color: "f05032", logo: "git" },
  "matlab": { label: "MATLAB", color: "e16737", logo: "mathworks" },
  "cuda": { label: "CUDA", color: "76b900" },
  "onnx": { label: "ONNX", color: "005CED" },
  "triton": { label: "Triton", color: "6e2fef" },
  "stable baselines": { label: "Stable Baselines3", color: "00599c" },
  "gymnasium": { label: "Gymnasium", color: "0081a5" },
  "openai gym": { label: "OpenAI Gym", color: "00599c", logo: "openaigym" },
  "wandb": { label: "wandb", color: "ffcc33", logo: "wandb", logoColor: "000" },
  "mlflow": { label: "MLflow", color: "0194e2" },
  "deep learning": { label: "Deep Learning", color: "dc2626" },
  "transformers": { label: "Transformers", color: "c4284a" },
  "llm": { label: "LLM", color: "8b5cf6" },
  "llms": { label: "LLMs", color: "8b5cf6" },
  "rag": { label: "RAG", color: "7c3aed" },
  "agentic ai": { label: "Agentic AI", color: "dc2626" },
  "computer vision": { label: "Computer Vision", color: "0891b2" },
  "reinforcement learning": { label: "Reinforcement Learning", color: "ff6b35" },
  "xgboost": { label: "XGBoost", color: "e16737" },
  "lightgbm": { label: "LightGBM", color: "0c8bcd" },
  "huggingface": { label: "Hugging Face", color: "ffcc00", logo: "huggingface", logoColor: "000" },
  "lora / peft": { label: "LoRA / PEFT", color: "059669" },
  "quantization": { label: "Quantization", color: "0d9488" },
  "trl": { label: "TRL", color: "f97316" },
  "unsloth": { label: "Unsloth", color: "10b981" },
  "pillow": { label: "Pillow", color: "3776ab", logo: "python" },
  "seaborn": { label: "Seaborn", color: "4c72b0" },
  "low-latency systems": { label: "Low-latency", color: "ff6b35" },
  "market microstructure": { label: "Market microstructure", color: "cc8833" },
  "github pages docs": { label: "GitHub Pages", color: "222", logo: "githubpages" },
  "github actions benchmarks": { label: "GitHub Actions", color: "2088ff", logo: "githubactions" },
  "markdown": { label: "Markdown", color: "083fa1" },
  "latex": { label: "LaTeX", color: "008080", logo: "latex" },
  "pandoc": { label: "Pandoc", color: "3b7ea1" },
  "webrtc": { label: "WebRTC", color: "3b82f6" },
  "peerjs": { label: "PeerJS", color: "3b82f6" },
  "simple-peer": { label: "simple-peer", color: "3b82f6" },
  "socket.io": { label: "Socket.IO", color: "010101" },
  "express": { label: "Express", color: "000", logo: "express" },
  "node.js": { label: "Node.js", color: "339933", logo: "nodedotjs" },
  "typescript": { label: "TypeScript", color: "3178c6", logo: "typescript" },
  "esbuild": { label: "esbuild", color: "ffcf00" },
  "rollup": { label: "Rollup", color: "ef3335" },
  "webpack": { label: "webpack", color: "8dd6f9" },
  "vite": { label: "Vite", color: "646cff", logo: "vite" },
  "vitest": { label: "Vitest", color: "729b1b" },
  "playwright": { label: "Playwright", color: "2ead33", logo: "playwright" },
  "cypress": { label: "Cypress", color: "17202c", logo: "cypress" },
  "tailwindcss": { label: "Tailwind CSS", color: "06b6d4", logo: "tailwindcss" },
  "openapi": { label: "OpenAPI", color: "6ba539" },
  "swagger": { label: "Swagger", color: "85ea2d" },
  "postgresql 15": { label: "PostgreSQL 15", color: "4169e1", logo: "postgresql" },
  "firebase": { label: "Firebase", color: "ffca28", logo: "firebase", logoColor: "000" },
  "mongodb": { label: "MongoDB", color: "47a248", logo: "mongodb" },
  "graphql": { label: "GraphQL", color: "e10098", logo: "graphql" },
  "elasticsearch": { label: "Elasticsearch", color: "005571", logo: "elasticsearch" },
  "rabbitmq": { label: "RabbitMQ", color: "ff6600", logo: "rabbitmq" },
  "kafka": { label: "Kafka", color: "000", logo: "apachekafka" },
};

function badgeCssColor(value, fallback) {
  const raw = String(value || fallback || "fff").trim().replace(/^#/, "");
  if (!raw || /^white$/i.test(raw)) return "#fff";
  if (/^black$/i.test(raw)) return "#000";
  return `#${raw}`;
}

function techBadgeHtml(name) {
  const key = name.toLowerCase().trim();
  const item = TECH_BADGES[key] || { label: name, color: "666" };
  const bg = badgeCssColor(item.color, "666");
  const fg = badgeCssColor(item.logoColor, "white");
  const logos = window.SKILL_LOGOS || {};
  const logo = item.logo && logos[item.logo] ? logos[item.logo] : "";
  return `<span class="skill-badge" style="--badge:${bg};--badge-fg:${fg}">${logo}${escapeHtml(item.label || name)}</span>`;
}
const siteContent = window.PORTFOLIO_CONTENT || {
  updates: [],
  articles: [],
  projects: [],
  gallery: [],
  liveApps: [],
};
let contentLoadPromise = null;
let contentRendered = false;
let searchIndex = [];

const feedSections = {
  updates: {
    list: document.getElementById("updates-list"),
    empty: document.getElementById("updates-reader-empty"),
    reader: document.getElementById("updates-reader-content"),
    emptyText: "no updates added yet.",
  },
  articles: {
    list: document.getElementById("articles-list"),
    empty: document.getElementById("articles-reader-empty"),
    reader: document.getElementById("articles-reader-content"),
    emptyText: "no articles added yet.",
  },
  projects: {
    list: document.getElementById("projects-list"),
    empty: document.getElementById("projects-reader-empty"),
    reader: document.getElementById("projects-reader-content"),
    emptyText: "no projects added yet.",
  },
};

const feedRecords = {
  updates: [],
  articles: [],
  projects: [],
};

let galleryRecords = [];
let lastFocusedGalleryTrigger = null;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function pictureHtml(src, alt, extra) {
  if (!src) return "";
  const attrs = extra || "";
  if (/^https?:\/\//i.test(src) || !/\.(png|jpe?g|gif)$/i.test(src)) {
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}"${attrs} loading="lazy" decoding="async">`;
  }
  const base = src.replace(/\.(png|jpe?g|gif)$/i, "");
  return `<picture><source srcset="${escapeHtml(base)}.avif" type="image/avif"><source srcset="${escapeHtml(base)}.webp" type="image/webp"><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}"${attrs} loading="lazy" decoding="async"></picture>`;
}

const tabRoutes = {
  home: "/",
  stack: "/stack",
  updates: "/updates",
  articles: "/articles",
  images: "/gallery",
  projects: "/projects",
  apps: "/apps",
  contact: "/contact",
};

const routeTabs = Object.fromEntries(Object.entries(tabRoutes).map(([tab, route]) => [route, tab]));

window.currentTab = "home";

function isContentTab(tabId) {
  return ["updates", "articles", "images", "projects", "apps"].includes(tabId);
}

function applyLoadedContent(content) {
  const loadedContent = content || {};
  siteContent.updates = Array.isArray(loadedContent.updates) ? loadedContent.updates : [];
  siteContent.articles = Array.isArray(loadedContent.articles) ? loadedContent.articles : [];
  siteContent.projects = Array.isArray(loadedContent.projects) ? loadedContent.projects : [];
  siteContent.gallery = Array.isArray(loadedContent.gallery) ? loadedContent.gallery : [];
  siteContent.liveApps = Array.isArray(loadedContent.liveApps) ? loadedContent.liveApps : [];
}

function loadPortfolioContent() {
  if (window.PORTFOLIO_CONTENT) {
    applyLoadedContent(window.PORTFOLIO_CONTENT);
    return Promise.resolve(siteContent);
  }

  if (contentLoadPromise) {
    return contentLoadPromise;
  }

  const source = window.PORTFOLIO_CONTENT_SRC;
  if (!source) {
    return Promise.resolve(siteContent);
  }

  contentLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = source;
    script.async = true;
    script.onload = () => {
      applyLoadedContent(window.PORTFOLIO_CONTENT);
      resolve(siteContent);
    };
    script.onerror = () => {
      contentLoadPromise = null;
      reject(new Error("portfolio content failed to load"));
    };
    document.head.appendChild(script);
  });

  return contentLoadPromise;
}

function bindFeedTriggers(sectionKey) {
  const section = feedSections[sectionKey];
  if (!section || !section.list) return;
  section.list.querySelectorAll(`.feed-trigger[data-section="${sectionKey}"]`).forEach((trigger) => {
    if (trigger.dataset.bound) return;
    trigger.dataset.bound = "1";
    trigger.addEventListener("click", () => {
      openReader(sectionKey, trigger.dataset.entryTarget);
    });
  });
}

function bindGalleryTriggers() {
  if (!galleryGrid) return;
  galleryGrid.querySelectorAll(".gallery-trigger").forEach((trigger) => {
    if (trigger.dataset.bound) return;
    trigger.dataset.bound = "1";
    trigger.addEventListener("click", () => {
      openGalleryLightbox(Number(trigger.dataset.galleryIndex), trigger);
    });
  });
}

function showContentLoadError() {
  Object.values(feedSections).forEach((section) => {
    if (section.list && !section.list.querySelector(".feed-trigger")) {
      section.list.innerHTML = '<p class="dynamic-note">could not load this section.</p>';
    }
  });

  if (galleryGrid && !galleryGrid.querySelector(".gallery-item")) {
    galleryGrid.innerHTML = '<p class="dynamic-note">could not load images.</p>';
  }
}

function renderInteractiveContent() {
  if (contentRendered) {
    return;
  }

  for (const key of ["updates", "articles", "projects"]) {
    const items = siteContent[key] || [];
    feedRecords[key] = items;
    if (!feedSections[key]?.list?.querySelector(".feed-trigger")) {
      renderFeed(key, items);
    } else {
      bindFeedTriggers(key);
    }
  }

  const galleryItems = siteContent.gallery || [];
  galleryRecords = [...galleryItems].sort((a, b) => b.date.localeCompare(a.date));
  if (galleryGrid && !galleryGrid.querySelector(".gallery-item")) {
    renderGallery(galleryItems);
  } else {
    bindGalleryTriggers();
  }

  const appsGrid = document.getElementById("apps-grid");
  if (appsGrid && !appsGrid.querySelector(".app-card")) {
    renderApps(siteContent.liveApps || []);
  }

  rebuildSearchIndex();
  contentRendered = true;
}

function ensureInteractiveContent() {
  return loadPortfolioContent().then(() => {
    renderInteractiveContent();
    return siteContent;
  });
}

const TAB_ALIASES = { blogs: "articles", gallery: "images" };

function resolveTabId(tabId) {
  const key = String(tabId || "home").toLowerCase();
  return TAB_ALIASES[key] || key;
}

function setActiveTab(tabId, updateHash = true, scrollToTabs = false) {
  const resolved = resolveTabId(tabId);
  const nextButton = tabButtons.find((button) => button.dataset.tab === resolved) || tabButtons[0];
  const nextId = nextButton.dataset.tab;

  if (!updateHash && nextId === window.currentTab) {
    return isContentTab(nextId) ? ensureInteractiveContent().catch(showContentLoadError) : Promise.resolve();
  }

  tabButtons.forEach((button) => {
    const isActive = button === nextButton;
    button.setAttribute("aria-selected", String(isActive));
    button.tabIndex = isActive ? 0 : -1;
  });

  tabPanels.forEach((panel) => {
    panel.hidden = panel.id !== `panel-${nextId}`;
  });

  crumbCurrent.textContent = nextId;
  window.currentTab = nextId;

  if (updateHash && window.location.protocol !== "file:") {
    history.pushState({ tab: nextId }, "", tabRoutes[nextId] || "/");
  }

  if (scrollToTabs) {
    tabsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (isContentTab(nextId)) {
    return ensureInteractiveContent().catch(showContentLoadError);
  }
  return Promise.resolve();
}

async function openTabAndEntry(type, id) {
  const resolved = resolveTabId(type);
  await setActiveTab(resolved, true, true);
  if (id && feedSections[resolved]) {
    openReader(resolved, id);
  }
}

window.assistantNavigate = function (type, id) {
  openTabAndEntry(type, id);
};

let lastFocusedReaderTrigger = null;

function closeReader(sectionKey) {
  const section = feedSections[sectionKey];

  if (!section) {
    return;
  }

  document.querySelectorAll(`.feed-trigger[data-section="${sectionKey}"]`).forEach((trigger) => {
    trigger.classList.remove("is-active");
    trigger.setAttribute("aria-pressed", "false");
  });

  section.reader.hidden = true;
  section.reader.innerHTML = "";
  section.empty.hidden = false;

  if (lastFocusedReaderTrigger && document.contains(lastFocusedReaderTrigger)) {
    lastFocusedReaderTrigger.focus();
  }

  lastFocusedReaderTrigger = null;
}

async function openReader(sectionKey, id) {
  const section = feedSections[sectionKey];
  if (!section) return;

  if (!(feedRecords[sectionKey] || []).length) {
    try {
      await ensureInteractiveContent();
    } catch {
      return;
    }
  }

  const record = (feedRecords[sectionKey] || []).find((item) => item.id === id);
  if (!record) {
    return;
  }

  lastFocusedReaderTrigger = document.querySelector(
    `.feed-trigger[data-section="${sectionKey}"][data-entry-target="${CSS.escape(id)}"]`
  );

  document.querySelectorAll(`.feed-trigger[data-section="${sectionKey}"]`).forEach((trigger) => {
    const isActive = trigger.dataset.entryTarget === id;
    trigger.classList.toggle("is-active", isActive);
    trigger.setAttribute("aria-pressed", String(isActive));
  });

  const standaloneUrl = `/${sectionKey}/${escapeHtml(id)}`;

  const extraLinks = sectionKey === "projects"
    ? [
        record.url && { label: "source", href: record.url },
        record.demo && { label: "demo", href: record.demo },
        record.article && { label: "article", href: record.article },
        record.video && { label: "video", href: record.video },
        record.paper && { label: "paper", href: record.paper },
      ].filter(Boolean)
    : [];

  const pillsHtml = extraLinks
    .map((l) => {
      const ext = /^https?:\/\//i.test(l.href) ? ' target="_blank" rel="noreferrer"' : "";
      return `<a href="${escapeHtml(l.href)}"${ext}>${escapeHtml(l.label)}</a>`;
    })
    .join("");

  const linkPills = `<div class="reader-head-actions${extraLinks.length ? " reader-head-actions--pills" : ""}">${pillsHtml}<a class="reader-expand" href="${standaloneUrl}">expand</a><button class="reader-close" type="button" data-reader-close="${sectionKey}">exit</button></div>`;

  const heroImg = sectionKey === "projects" && record.images && record.images[0];
  const heroHtml = heroImg && heroImg.src
    ? `<div class="reader-hero">${pictureHtml(heroImg.src, heroImg.alt || record.title, "")}</div>`
    : "";

  var stackHtml = "";
  if (sectionKey === "projects" && record.stack && record.stack.length) {
    stackHtml = '<div class="reader-stack"><dt>stack</dt><dd class="reader-stack-badges">' +
      record.stack.map(function (s) {
        return techBadgeHtml(s);
      }).join("") +
      "</dd></div>";
  }

  var metricsHtml = "";
  if (sectionKey === "projects" && record.metrics && record.metrics.length) {
    metricsHtml = '<div class="reader-metrics">' +
      record.metrics.map(function (m) {
        var highlighted = escapeHtml(m).replace(/^(\d+)\s*/, '<strong>$1</strong> ');
        return '<div class="reader-metric-card"><span>' + highlighted + "</span></div>";
      }).join("") +
      "</div>";
  }

  section.reader.innerHTML = `
    <div class="reader-head">
      <div>
        <p class="reader-kicker">${escapeHtml(record.dateLabel)}</p>
        <h3>${escapeHtml(record.title)}</h3>
      </div>
      ${linkPills}
    </div>
    ${heroHtml}
    ${stackHtml}
    ${metricsHtml}
    <div class="reader-body">${record.html}</div>
  `;

  section.reader.querySelector("[data-reader-close]").addEventListener("click", () => {
    closeReader(sectionKey);
  });

  if (section.reader.querySelector(".mermaid")) {
    if (!window.mermaid) {
      var script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js";
      script.onload = function () {
        mermaid.initialize({ startOnLoad: false, theme: "dark", themeVariables: { primaryColor: "#ff6b35", primaryTextColor: "#ff6b35", lineColor: "#ff6b35", secondaryColor: "#0e0403", tertiaryColor: "#000100" } });
        section.reader.querySelectorAll(".mermaid").forEach(function (el) { mermaid.run({ nodes: [el] }); });
      };
      document.head.appendChild(script);
    } else {
      mermaid.initialize({ startOnLoad: false, theme: "dark", themeVariables: { primaryColor: "#ff6b35", primaryTextColor: "#ff6b35", lineColor: "#ff6b35", secondaryColor: "#0e0403", tertiaryColor: "#000100" } });
      section.reader.querySelectorAll(".mermaid").forEach(function (el) { mermaid.run({ nodes: [el] }); });
    }
  }

  section.empty.hidden = true;
  section.reader.hidden = false;
}

function renderFeed(sectionKey, records) {
  const section = feedSections[sectionKey];

  if (!section) {
    return;
  }

  feedRecords[sectionKey] = records;

  if (!records.length) {
    section.list.innerHTML = `<p class="dynamic-note">${section.emptyText}</p>`;
    closeReader(sectionKey);
    return;
  }

  section.list.innerHTML = records
    .map((record) => {
      const preview = record.image
        ? "\n          <span class=\"feed-trigger-media\">\n            " + pictureHtml(record.image, "", "") + "\n          </span>\n        "
        : "";

      var feedLinks = "";
      if (sectionKey === "projects") {
        var pills = [];
        if (record.demo) pills.push('<a href="' + escapeHtml(record.demo) + '" target="_blank" rel="noreferrer" onclick="event.stopPropagation()">demo</a>');
        if (record.url) pills.push('<a href="' + escapeHtml(record.url) + '" target="_blank" rel="noreferrer" onclick="event.stopPropagation()">source</a>');
        if (pills.length) {
          feedLinks = '<span class="feed-trigger-links">' + pills.join("") + "</span>";
        }
      }

      return `
        <button
          class="feed-trigger${record.image ? "" : " feed-trigger--text-only"}"
          type="button"
          data-section="${sectionKey}"
          data-entry-target="${escapeHtml(record.id)}"
          aria-pressed="false"
        >
          ${preview}
          <span class="feed-trigger-copy">
            <span class="feed-trigger-meta">${escapeHtml(record.dateLabel)}</span>
            <strong>${escapeHtml(record.title)}</strong>
            <span>${escapeHtml(record.summary)}</span>
            ${feedLinks}
            <span class="feed-trigger-action">read more</span>
          </span>
        </button>
      `;
    })
    .join("");

  bindFeedTriggers(sectionKey);
  closeReader(sectionKey);
}

function renderApps(apps) {
  var grid = document.getElementById("apps-grid");
  if (!grid) return;
  if (!apps.length) {
    grid.innerHTML = '<p class="dynamic-note">no live apps yet.</p>';
    return;
  }
  var typeLabels = { demo: "demo", docs: "docs", link: "link" };
  grid.innerHTML = apps
    .map(function (app) {
      var preview = app.image ? pictureHtml(app.image, app.title, "") : "";
      var badge = '<span class="app-card-type app-card-type--' + escapeHtml(app.type || "link") + '">' + escapeHtml(typeLabels[app.type] || app.type || "link") + "</span>";
      return '<article class="app-card"><a class="app-card-link" href="' + escapeHtml(app.url) + '" target="_blank" rel="noopener noreferrer">' + '<div class="app-card-preview">' + preview + badge + "</div>" + '<div class="app-card-body"><strong class="app-card-title">' + escapeHtml(app.title) + "</strong>" + '<span class="app-card-desc">' + escapeHtml(app.description || "") + "</span>" + '<span class="app-card-visit">visit</span></div></a></article>';
    })
    .join("");
}

function renderGallery(items) {
  galleryRecords = [...items].sort((left, right) => right.date.localeCompare(left.date));
  updateGalleryView();
}

function updateGalleryView() {
  if (!galleryGrid) return;
  const query = gallerySearch ? gallerySearch.value.trim().toLowerCase() : "";
  const existingFigures = Array.from(galleryGrid.querySelectorAll("figure.gallery-item"));

  if (existingFigures.length) {
    let visibleCount = 0;
    existingFigures.forEach((fig) => {
      const img = fig.querySelector("img");
      const caption = fig.querySelector("figcaption")?.textContent || "";
      const hay = (caption + " " + (img?.alt || "") + " " + (img?.getAttribute("src") || "")).toLowerCase();
      const match = !query || hay.includes(query);
      fig.hidden = !match;
      if (match) visibleCount++;
    });
    let note = document.getElementById("gallery-empty-note");
    if (!visibleCount) {
      if (!note) {
        note = document.createElement("p");
        note.id = "gallery-empty-note";
        note.className = "dynamic-note";
        note.textContent = "no matching images.";
        galleryGrid.appendChild(note);
      }
      note.hidden = false;
    } else if (note) {
      note.hidden = true;
    }
    return;
  }

  const items = galleryRecords
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !query || [item.caption, item.alt, item.url].some((v) => v.toLowerCase().includes(query)));

  if (!items.length) {
    galleryGrid.innerHTML = galleryRecords.length
      ? '<p class="dynamic-note">no matching images.</p>'
      : '<p class="dynamic-note">no images added yet.</p>';
    return;
  }

  galleryGrid.innerHTML = items
    .map(({ item, index }) =>
      `<figure class="gallery-item"><button class="gallery-trigger" type="button" data-gallery-index="${index}" aria-label="open ${escapeHtml(item.caption)}">${pictureHtml(item.url, item.alt, "")}</button><figcaption>${escapeHtml(item.caption)}</figcaption></figure>`,
    )
    .join("");

  bindGalleryTriggers();
}

function trapLightboxFocus(event) {
  if (!galleryLightbox || galleryLightbox.hidden) {
    return;
  }

  const focusable = galleryLightbox.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );

  if (!focusable.length) {
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.key === "Tab") {
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

function openGalleryLightbox(index, trigger) {
  const item = galleryRecords[index];
  const fig = trigger ? trigger.closest(".gallery-item") : null;
  const img = fig ? fig.querySelector("img") : null;
  const webpSource = fig ? fig.querySelector('source[type="image/webp"]') : null;

  const src = item
    ? item.url.replace(/\.(png|jpe?g|gif)$/i, "") + ".webp"
    : webpSource?.getAttribute("srcset") || img?.getAttribute("src") || "";
  const alt = item ? item.alt : img?.alt || "";
  const caption = item ? item.caption : fig?.querySelector("figcaption")?.textContent || "";

  if (!src) {
    return;
  }

  lastFocusedGalleryTrigger = trigger || null;
  galleryLightboxImage.src = src;
  galleryLightboxImage.alt = alt;
  galleryLightboxCaption.textContent = caption;
  galleryLightbox.hidden = false;
  document.body.classList.add("lightbox-open");
  galleryLightbox.querySelector(".lightbox-close").focus();
  document.addEventListener("keydown", trapLightboxFocus);
}

function closeGalleryLightbox() {
  galleryLightbox.hidden = true;
  galleryLightboxImage.src = "";
  galleryLightboxImage.alt = "";
  galleryLightboxCaption.textContent = "";
  document.body.classList.remove("lightbox-open");
  document.removeEventListener("keydown", trapLightboxFocus);

  if (lastFocusedGalleryTrigger && document.contains(lastFocusedGalleryTrigger)) {
    lastFocusedGalleryTrigger.focus();
  }

  lastFocusedGalleryTrigger = null;
}

tabButtons.forEach((button, index) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    setActiveTab(button.dataset.tab, true, true);
  });

  button.addEventListener("keydown", (event) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
      return;
    }

    event.preventDefault();

    if (event.key === "Home") {
      tabButtons[0].focus();
      setActiveTab(tabButtons[0].dataset.tab, true, true);
      return;
    }

    if (event.key === "End") {
      const lastButton = tabButtons[tabButtons.length - 1];
      lastButton.focus();
      setActiveTab(lastButton.dataset.tab, true, true);
      return;
    }

    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (index + direction + tabButtons.length) % tabButtons.length;
    tabButtons[nextIndex].focus();
    setActiveTab(tabButtons[nextIndex].dataset.tab, true, true);
  });
});

scrollTopLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setActiveTab("home", true, false);
    if (window.location.protocol !== "file:") {
      history.replaceState({ tab: "home" }, "", "/");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

function syncTabWithHash() {
  const tabParam = new URLSearchParams(window.location.search).get("t");
  if (tabParam && tabButtons.some((button) => button.dataset.tab === tabParam)) {
    setActiveTab(tabParam, false, false);
    if (window.location.search) {
      const cleanUrl = window.location.pathname + window.location.hash;
      window.history.replaceState(null, "", cleanUrl);
    }
    return;
  }

  const routeMatch = routeTabs[window.location.pathname];
  if (routeMatch) {
    setActiveTab(routeMatch, false, false);
    return;
  }

  const hashValue = window.location.hash.replace("#", "");
  const hasMatchingTab = tabButtons.some((button) => button.dataset.tab === hashValue);
  setActiveTab(hasMatchingTab ? hashValue : "home", false, false);
}

function updateScrollProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  progressBar.style.transform = `scaleX(${progress})`;
}

window.addEventListener("hashchange", syncTabWithHash);
window.addEventListener("popstate", syncTabWithHash);
window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && galleryLightbox && !galleryLightbox.hidden) {
    closeGalleryLightbox();
  }
});

if (gallerySearch) {
  gallerySearch.addEventListener("input", updateGalleryView);
}

galleryLightboxClose.forEach((control) => {
  control.addEventListener("click", closeGalleryLightbox);
});

for (const key of ["updates", "articles", "projects"]) bindFeedTriggers(key);
bindGalleryTriggers();
syncTabWithHash();
updateScrollProgress();
rebuildSearchIndex();

document.addEventListener("error", function (e) {
  var t = e.target;
  if (t && t.tagName === "IMG") {
    t.setAttribute("data-img-failed", "true");
    var fig = t.closest("figure");
    if (fig) fig.hidden = true;
    else t.hidden = true;
  }
}, true);

if (isContentTab(window.currentTab)) {
  ensureInteractiveContent().catch(showContentLoadError);
}

// Site Search

const searchInput = document.getElementById("site-search");
const searchResults = document.getElementById("search-results");
const searchTrigger = document.getElementById("search-trigger");
const searchField = document.getElementById("search-field");
let searchTimeout = null;

function openSearch() {
  searchField.classList.add("search-field--open");
  searchTrigger.setAttribute("aria-expanded", "true");
  setTimeout(function () { 
    searchInput.focus(); 
    if (!searchInput.value.trim()) {
      ensureInteractiveContent()
        .then(function () {
          runSearch("");
        })
        .catch(function () {
          runSearch("");
        });
    }
  }, 100);
}

function closeSearch() {
  searchField.classList.remove("search-field--open");
  searchResults.hidden = true;
  searchTrigger.setAttribute("aria-expanded", "false");
  searchInput.value = "";
  searchInput.blur();
}

if (searchTrigger) {
  searchTrigger.addEventListener("click", function () {
    if (searchField.classList.contains("search-field--open")) {
      closeSearch();
      searchTrigger.focus();
    } else {
      openSearch();
    }
  });
}

function rebuildSearchIndex() {
  const index = [];
  
  document.querySelectorAll(".tab-panel").forEach(panel => {
    const id = panel.id.replace("panel-", "");
    if (["updates", "articles", "images", "projects"].includes(id)) return;
    const h2 = panel.querySelector("h2");
    index.push({
      type: "page",
      id: id,
      title: h2 ? (h2.textContent || id).trim() : id,
      summary: "portfolio section",
      date: "",
      content: (panel.textContent || "").replace(/\s+/g, " ").trim()
    });
  });

  for (const type of ["updates", "articles"]) {
    for (const item of (siteContent[type] || [])) {
      const rawText = (item.html || "").replace(/<[^>]*>?/gm, " ");
      index.push({ type, id: item.id, title: item.title, summary: item.summary, date: item.dateLabel, content: rawText });
    }
  }
  for (const item of (siteContent.gallery || [])) {
    index.push({ type: "gallery", id: item.url, title: item.alt, summary: item.caption, date: "", content: "" });
  }
  for (const item of (feedRecords.projects || [])) {
    const rawText = (item.html || "").replace(/<[^>]*>?/gm, " ");
    index.push({ type: "projects", id: item.id, title: item.title, summary: item.summary, date: "", content: rawText });
  }
  for (const item of (siteContent.liveApps || [])) {
    index.push({ type: "apps", id: item.url, title: item.title, summary: item.description || "", date: "", content: "" });
  }
  searchIndex = index;
}

function runSearch(query) {
  if (!query || query.length < 2) {
    // Show recommendations if empty
    const recommendations = searchIndex.filter(item => item.type === "articles" || item.type === "projects").slice(0, 5);
    
    if (recommendations.length > 0) {
      searchResults.innerHTML = `<div style="padding: 0.5rem 0.75rem; font-size: 0.75rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.05em;">Recommended</div>` + recommendations
        .map((rec) => {
          return "<button class=\"search-result-item\" type=\"button\" data-search-type=\"" + escapeHtml(rec.type) + "\" data-search-id=\"" + escapeHtml(rec.id) + "\"><span class=\"search-result-type\">" + escapeHtml(rec.type === "articles" ? "blog" : rec.type) + "</span><strong>" + escapeHtml(rec.title) + "</strong></button>";
        })
        .join("");
      
      searchResults.querySelectorAll(".search-result-item").forEach((el) => {
        el.addEventListener("click", () => {
          closeSearch();
          navigateToSearchResult(el.dataset.searchType, el.dataset.searchId);
        });
      });
      searchResults.hidden = false;
    } else {
      searchResults.hidden = true;
    }
    return;
  }

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const scored = [];

  for (const item of searchIndex) {
    const haystack = (item.title + " " + item.summary + " " + (item.content || "")).toLowerCase();
    let termMatches = 0;
    for (const t of terms) {
      if (haystack.includes(t)) termMatches++;
    }
    
    if (termMatches === 0) continue;

    const queryLower = query.toLowerCase();
    const exactTitle = item.title.toLowerCase().includes(queryLower) ? 10 : 0;
    const exactSummary = item.summary.toLowerCase().includes(queryLower) ? 5 : 0;
    const exactContent = (item.content || "").toLowerCase().includes(queryLower) ? 2 : 0;
    
    const score = (termMatches * 2) + exactTitle + exactSummary + exactContent;

    let snippet = item.summary.length > 80 ? item.summary.slice(0, 80) + "..." : item.summary;
    if (exactContent && !exactSummary && !exactTitle) {
      const contentLower = (item.content || "").toLowerCase();
      const idx = contentLower.indexOf(queryLower);
      if (idx >= 0) {
        snippet = "..." + (item.content || "").slice(Math.max(0, idx - 20), idx + 60).trim() + "...";
      }
    }

    scored.push({ item, score, snippet });
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 8);

  if (!top.length) {
    searchResults.innerHTML = `<div class="search-result-item" style="text-align: center; color: var(--muted);">no results found.</div>`;
    searchResults.hidden = false;
    return;
  }

  searchResults.innerHTML = top
    .map(({ item, snippet }) => {
      return "<button class=\"search-result-item\" type=\"button\" data-search-type=\"" + escapeHtml(item.type) + "\" data-search-id=\"" + escapeHtml(item.id) + "\"><span class=\"search-result-type\">" + escapeHtml(item.type) + "</span><strong>" + escapeHtml(item.title) + "</strong><span class=\"search-result-snippet\">" + escapeHtml(snippet) + "</span></button>";
    })
    .join("");

  searchResults.hidden = false;

  searchResults.querySelectorAll(".search-result-item").forEach((el) => {
    el.addEventListener("click", () => {
      closeSearch();
      navigateToSearchResult(el.dataset.searchType, el.dataset.searchId);
    });
  });
}

function navigateToSearchResult(type, id) {
  if (type === "page") {
    setActiveTab(id, true, true);
    return;
  }
  if (type === "gallery" || type === "apps") {
    setActiveTab(type, true, true);
    return;
  }
  openTabAndEntry(type, id);
}

if (searchInput) {
  searchInput.addEventListener("focus", () => {
    if (!searchInput.value.trim()) runSearch("");
  });

  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      const query = searchInput.value.trim();
      ensureInteractiveContent()
        .then(() => runSearch(query))
        .catch(() => runSearch(query));
    }, 200);
  });

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeSearch();
    }
    if (e.key === "Enter") {
      const first = searchResults.querySelector(".search-result-item");
      if (first) first.click();
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".header-search")) {
      closeSearch();
    }
  });
}
