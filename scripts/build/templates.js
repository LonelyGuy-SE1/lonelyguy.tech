const fs = require("fs/promises");
const path = require("path");
const {
  ROOT,
  STATIC_PAGES,
  canonicalPath,
  canonicalUrl,
  collectionUrl,
  recordUrl,
  absoluteImageUrl,
} = require("./paths");
const { escapeHtml, escapeAttr, externalAttrs, extractYouTubeId, extractYouTubeIdsFromHtml } = require("./markdown");
const { renderPicture, toRootRelativePaths } = require("./media");
const { stackBoardHtml, homepageStackPanelHtml } = require("./stack");

function analyticsScripts(config) {
  const parts = [];
  if (config.analytics?.vercelAnalytics) {
    parts.push(`<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>\n    <script defer src="/_vercel/insights/script.js"></script>`);
  }
  if (config.analytics?.vercelSpeedInsights) {
    parts.push(`<script>window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };</script>\n    <script defer src="/_vercel/speed-insights/script.js"></script>`);
  }
  return parts.join("\n    ");
}

function siteGraphJsonLd(config) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${config.baseUrl}/#person`,
        name: config.author.name,
        alternateName: config.author.alternateName,
        url: config.baseUrl,
        email: config.author.email,
        jobTitle: config.author.jobTitle,
        description: config.author.description,
        sameAs: config.author.sameAs || [],
        knowsAbout: config.author.knowsAbout || [],
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: [".brand-copy", ".hero-text", "#hero-title"],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${config.baseUrl}/#website`,
        url: `${config.baseUrl}/`,
        name: config.siteName,
        description: config.description,
        publisher: { "@id": `${config.baseUrl}/#person` },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${config.baseUrl}/search?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${config.baseUrl}/#organization`,
        name: config.siteName,
        url: config.baseUrl,
        logo: `${config.baseUrl}/assets/SE1.jpg`,
        founder: { "@id": `${config.baseUrl}/#person` },
        sameAs: config.author.sameAs || [],
      },
    ],
  };
}

function breadcrumbsJsonLd(crumbs) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

function itemListJsonLd(items) {
  return {
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

function ogImageMime(image) {
  if (/\.png(?:$|\?)/i.test(image)) return "image/png";
  if (/\.webp(?:$|\?)/i.test(image)) return "image/webp";
  if (/\.avif(?:$|\?)/i.test(image)) return "image/avif";
  return "image/jpeg";
}

function metadataHead(config, page, assets, jsonLdGraph = []) {
  const pathName = page.path || "/";
  const title = page.title || config.seo.defaultTitle;
  const fullTitle = page.rawTitle || title === config.seo.defaultTitle
    ? title
    : (config.seo.titleTemplate || "%s - Lonely Guy").replace("%s", title);
  const description = page.description || config.seo.defaultDescription;
  const canonical = page.canonical || canonicalUrl(config, pathName);
  const image = absoluteImageUrl(config, page.image);
  const type = page.type || "website";
  const robots = page.robots || "index, follow, max-image-preview:large, max-video-preview:-1";
  const graph = siteGraphJsonLd(config);
  graph["@graph"].push(...jsonLdGraph);

  return `<meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(fullTitle)}</title>
    <meta name="description" content="${escapeAttr(description)}" />
    <meta name="author" content="${escapeAttr(config.author.alternateName)}" />
    <meta name="robots" content="${escapeAttr(robots)}" />
    <meta name="theme-color" content="${escapeAttr(config.seo.themeColor)}" />
    <link rel="canonical" href="${escapeAttr(canonical)}" />
    <meta property="og:site_name" content="${escapeAttr(config.siteName)}" />
    <meta property="og:title" content="${escapeAttr(fullTitle)}" />
    <meta property="og:description" content="${escapeAttr(description)}" />
    <meta property="og:type" content="${escapeAttr(type)}" />
    <meta property="og:url" content="${escapeAttr(canonical)}" />
    <meta property="og:image" content="${escapeAttr(image)}" />
    <meta property="og:image:width" content="${escapeAttr(String(page.imageMeta?.width || 640))}" />
    <meta property="og:image:height" content="${escapeAttr(String(page.imageMeta?.height || 640))}" />
    <meta property="og:image:type" content="${ogImageMime(image)}" />
    <meta property="og:locale" content="${escapeAttr(config.seo.locale)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="${escapeAttr(config.seo.twitterHandle)}" />
    <meta name="twitter:creator" content="${escapeAttr(config.seo.twitterHandle)}" />
    <meta name="twitter:title" content="${escapeAttr(fullTitle)}" />
    <meta name="twitter:description" content="${escapeAttr(description)}" />
    <meta name="twitter:image" content="${escapeAttr(image)}" />
    ${page.date ? `<meta property="article:published_time" content="${escapeAttr(page.date)}" />` : ""}
    ${page.updated ? `<meta property="article:modified_time" content="${escapeAttr(page.updated)}" />` : ""}
    <link rel="alternate" type="application/rss+xml" title="${escapeAttr(config.siteName)} - Articles" href="/feed.xml" />
    <link rel="alternate" type="application/feed+json" title="${escapeAttr(config.siteName)} - Articles" href="/feed.json" />
    <link rel="icon" type="image/jpeg" href="/assets/SE1.jpg" />
    <link rel="stylesheet" href="${assets.css}" />
    <script type="application/ld+json">${JSON.stringify(graph)}</script>
    ${analyticsScripts(config)}`;
}

function headerHtml(activePath = "") {
  const links = [
    ["/", "home", "home"],
    ["/stack", "stack", "stack"],
    ["/updates", "updates", "updates"],
    ["/articles", "articles", "blogs"],
    ["/gallery", "gallery", "gallery"],
    ["/projects", "projects", "projects"],
    ["/apps", "apps", "live apps"],
    ["/contact", "contact", "contact"],
  ];
  const active =
    links.find(([href]) => activePath === href) ||
    links.find(([href]) => href !== "/" && activePath.startsWith(href + "/"));
  const isNested = Boolean(active && activePath !== active[0]);
  const leafLabel = isNested
    ? activePath.split("/").filter(Boolean).pop()
    : active
      ? active[2]
      : activePath.replace(/^\/+/, "") || "home";
  const crumbItems = [`<li><a href="/" data-scroll-top>home</a></li>`];
  if (isNested && active) crumbItems.push(`<li><a href="${active[0]}">${escapeHtml(active[2])}</a></li>`);
  crumbItems.push(`<li aria-current="page" id="crumb-current">${escapeHtml(leafLabel)}</li>`);

  return `<header class="site-header" id="top">
      <div class="site-width header-inner">
        <a class="brand" href="/" data-scroll-top>
          <img class="brand-mark" src="/assets/SE1.jpg" alt="" width="640" height="640" decoding="async" />
          <span class="brand-copy"><strong>lonely guy</strong></span>
        </a>

        <nav class="breadcrumbs header-breadcrumbs" aria-label="Breadcrumb">
          <ol class="breadcrumb-list">${crumbItems.join("")}</ol>
        </nav>

        <div class="header-actions">
          <nav class="header-nav" aria-label="Header">
            <div class="header-tabs" role="tablist" aria-label="portfolio sections">
              ${links
                .map(([href, tabId, label]) => {
                  const selected = Boolean(active && active[0] === href);
                  return `<a class="tab-button" href="${href}" role="tab" aria-selected="${selected}" aria-controls="panel-${tabId}" tabindex="${selected ? "0" : "-1"}" data-tab="${tabId}">${label}</a>`;
                })
                .join("")}
            </div>
          </nav>

          <div class="header-search" role="search">
            <div class="search-field" id="search-field">
              <label for="site-search" class="visually-hidden">search site</label>
              <input id="site-search" type="search" placeholder="search articles, updates, gallery..." autocomplete="off" spellcheck="false" />
            </div>
            <button class="search-trigger" id="search-trigger" type="button" aria-label="open search" title="search" aria-expanded="false">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
            <div class="search-results" id="search-results" hidden></div>
          </div>
        </div>
      </div>
    </header>`;
}

function footerHtml() {
  return `<footer class="site-footer" id="footer" data-nosnippet>
      <div class="site-width footer-inner">
        <p class="footer-kicker">stuck in my head while making this</p>
        <blockquote class="footer-quote">
          "Your enemy is a resilient one. The thing you all oppose isn't just
          me. Nor is it heretics. It's part imagination and part curiosity. In
          short, it's truth itself"
        </blockquote>
        <div class="footer-meta">
          <span>this quote from ORB feels so deep, it was a banger. iykyk</span>
          <a href="/">back to home</a>
        </div>
        <p class="footer-copy">&copy; ${new Date().getFullYear()} Lonely Guy. All rights reserved.</p>
      </div>
    </footer>`;
}

function inlineSearchScript() {
  return `<script>
    (function(){
      var trigger=document.getElementById("search-trigger");
      var field=document.getElementById("search-field");
      var input=document.getElementById("site-search");
      var results=document.getElementById("search-results");
      var idx=null;
      function esc(s){return String(s||"").replace(/[&<>"']/g,function(c){return({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c];});}
      function close(){field.classList.remove("search-field--open");results.hidden=true;trigger.setAttribute("aria-expanded","false");input.value="";}
      if(trigger){
        trigger.addEventListener("click",function(){
          if(field.classList.contains("search-field--open")){close();trigger.focus();}
          else{field.classList.add("search-field--open");trigger.setAttribute("aria-expanded","true");setTimeout(function(){input.focus();},100);}
        });
      }
      if(input){
        input.addEventListener("input",function(){
          var q=input.value.trim().toLowerCase();
          if(!q){results.hidden=true;return;}
          if(!idx){fetch("/search-index.json").then(function(r){return r.json();}).then(function(d){idx=d;search(q);}).catch(function(){});}
          else{search(q);}
        });
        input.addEventListener("keydown",function(e){if(e.key==="Escape")close();});
      }
      document.addEventListener("click",function(e){if(!e.target.closest(".header-search"))close();});
      function search(q){
        if(!idx)return;
        var items=idx.filter(function(r){var tags=Array.isArray(r.tags)?r.tags.join(" "):"";return((r.title||"")+" "+(r.summary||"")+" "+tags).toLowerCase().indexOf(q)!==-1;}).slice(0,12);
        if(!items.length){results.innerHTML='<div class="search-result-item" style="text-align:center;color:var(--muted);">no results found.</div>';results.hidden=false;return;}
        results.innerHTML=items.map(function(r){
          var summary=r.summary||"";
          var snippet=summary.length>120?summary.slice(0,120)+"...":summary;
          return '<a class="search-result-item" style="text-decoration:none" href="'+esc(r.url||"/")+'"><span class="search-result-type">'+esc(r.type||"page")+'</span><strong>'+esc(r.title||"")+'</strong><span class="search-result-snippet">'+esc(snippet)+'</span></a>';
        }).join("");
        results.hidden=false;
      }
    })();
    </script>`;
}

function shell(config, assets, page, body, jsonLdGraph = [], extraScripts = "") {
  return `<!doctype html>
<html lang="en">
<head>
    ${metadataHead(config, page, assets, jsonLdGraph)}
</head>
<body>
    <a class="skip-link" href="#main">skip to main</a>
    ${headerHtml(page.path)}
    <main class="site-width static-page" id="main">
      ${body}
    </main>
    ${footerHtml()}
    ${inlineSearchScript()}
    ${extraScripts}
    <script defer src="${assets.assistant}"></script>
</body>
</html>`;
}

function renderTagList(items, className = "meta-chip-list") {
  if (!items || !items.length) return "";
  return `<ul class="${className}">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function renderLinkPills(links) {
  const valid = links.filter((link) => link && link.href);
  if (!valid.length) return "";
  return `<div class="reader-head-actions">${valid
    .map((link) => `<a href="${escapeAttr(link.href)}"${externalAttrs(link.href)}>${escapeHtml(link.label)}</a>`)
    .join("")}</div>`;
}

function mermaidScriptHtml(html) {
  if (!/class="mermaid"/.test(html)) return "";
  return `<script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js" onload="mermaid.initialize({startOnLoad:false,theme:'dark',themeVariables:{primaryColor:'#ff6b35',primaryTextColor:'#ff6b35',lineColor:'#ff6b35',secondaryColor:'#0e0403',tertiaryColor:'#000100'}});document.querySelectorAll('.mermaid').forEach(function(el){mermaid.run({nodes:[el]});});"></script>`;
}

function makeArticlePageHtml(config, assets, record, type) {
  const url = recordUrl(config, type, record.id);
  const imageUrl = absoluteImageUrl(config, record.image);
  const schemaType = type === "articles" ? "BlogPosting" : "Article";
  const collectionTitle = type === "articles" ? "Blogs" : "Updates";
  const jsonLd = [
    {
      "@type": schemaType,
      "@id": `${url}#post`,
      headline: record.title,
      description: record.summary,
      image: imageUrl,
      datePublished: record.date,
      dateModified: record.updated || record.date,
      author: { "@id": `${config.baseUrl}/#person` },
      publisher: { "@id": `${config.baseUrl}/#person` },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      isPartOf: { "@id": `${config.baseUrl}/#website` },
      keywords: record.tags || [],
      timeRequired: `PT${record.readingTime || 1}M`,
    },
    breadcrumbsJsonLd([
      { name: "Home", url: canonicalUrl(config, "/") },
      { name: collectionTitle, url: collectionUrl(config, type) },
      { name: record.title, url },
    ]),
  ];

  for (const videoId of extractYouTubeIdsFromHtml(record.html)) {
    jsonLd.push({
      "@type": "VideoObject",
      "@id": `${url}#video-${videoId}`,
      name: `${record.title} - video walkthrough`,
      description: record.summary,
      uploadDate: record.updated || record.date,
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
      thumbnailUrl: imageUrl,
    });
  }

  const body = `<article>
        <div class="reader-head">
          <div>
            <p class="reader-kicker">${escapeHtml(record.dateLabel)}${record.readingTime ? ` / ${escapeHtml(record.readingTime)} min read` : ""}</p>
            <h1>${escapeHtml(record.title)}</h1>
          </div>
          ${renderLinkPills([{ label: `back to ${type === "articles" ? "blogs" : type}`, href: `/?t=${type}` }])}
        </div>
        <p class="static-page-summary">${escapeHtml(record.summary)}</p>
        ${renderTagList(record.tags)}
        <div class="reader-body">${toRootRelativePaths(record.html)}</div>
      </article>`;

  return shell(
    config,
    assets,
    {
      path: canonicalPath(`${type}/${record.id}`),
      title: record.seoTitle || record.title,
      description: record.seoDescription || record.summary,
      type: "article",
      image: record.image,
      imageMeta: record.imageMeta,
      date: record.date,
      updated: record.updated || record.date,
      canonical: record.canonical || url,
    },
    body,
    jsonLd,
    mermaidScriptHtml(record.html),
  );
}

function projectLinks(record) {
  return [
    { label: "source", href: record.url },
    { label: "demo", href: record.demo },
    { label: "article", href: record.article },
    { label: "paper", href: record.paper },
    { label: "video", href: record.video },
  ].filter((item) => item.href);
}

function projectMediaHtml(record) {
  if (!record.images?.length) return "";
  const figures = record.images
    .map((image) => {
      const pic = renderPicture(image.src, image.alt || record.title);
      return pic ? `<figure>${pic}<figcaption>${escapeHtml(image.alt || record.title)}</figcaption></figure>` : "";
    })
    .filter(Boolean)
    .join("");
  return figures ? `<div class="project-media-grid">${figures}</div>` : "";
}

function makeProjectPageHtml(config, assets, record) {
  const url = recordUrl(config, "projects", record.id);
  const jsonLd = [
    {
      "@type": "SoftwareSourceCode",
      "@id": `${url}#project`,
      name: record.title,
      description: record.summary,
      codeRepository: record.url || undefined,
      programmingLanguage: record.stack,
      keywords: record.tags,
      author: { "@id": `${config.baseUrl}/#person` },
      isPartOf: { "@id": `${config.baseUrl}/#website` },
    },
    breadcrumbsJsonLd([
      { name: "Home", url: canonicalUrl(config, "/") },
      { name: "Projects", url: collectionUrl(config, "projects") },
      { name: record.title, url },
    ]),
  ];
  if (record.video) {
    const videoId = extractYouTubeId(record.video);
    if (videoId) {
      jsonLd.push({
        "@type": "VideoObject",
        name: `${record.title} walkthrough`,
        description: record.summary,
        uploadDate: record.updated,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        thumbnailUrl: absoluteImageUrl(config, record.image),
      });
    }
  }

  const body = `<article>
        <div class="reader-head project-hero-head">
          <div>
            <p class="reader-kicker">${escapeHtml(record.status)}</p>
            <h1>${escapeHtml(record.title)}</h1>
          </div>
          ${renderLinkPills(projectLinks(record).concat([{ label: "all projects", href: "/?t=projects" }]))}
        </div>
        <p class="static-page-summary">${escapeHtml(record.summary)}</p>
        ${renderTagList(record.tags)}
        <dl class="project-facts">
          ${record.role ? `<div><dt>role</dt><dd>${escapeHtml(record.role)}</dd></div>` : ""}
          ${record.stack?.length ? `<div><dt>stack</dt><dd>${escapeHtml(record.stack.join(", "))}</dd></div>` : ""}
          ${record.metrics?.length ? `<div><dt>proof</dt><dd><ul>${record.metrics.map((m) => `<li>${escapeHtml(m)}</li>`).join("")}</ul></dd></div>` : ""}
        </dl>
        ${projectMediaHtml(record)}
        <div class="reader-body">${toRootRelativePaths(record.html)}</div>
      </article>`;

  return shell(
    config,
    assets,
    {
      path: canonicalPath(`projects/${record.id}`),
      title: record.title,
      description: record.summary,
      type: "article",
      image: record.image,
      imageMeta: record.imageMeta,
      date: record.started,
      updated: record.updated,
    },
    body,
    jsonLd,
    mermaidScriptHtml(record.html),
  );
}

function makeCollectionPageHtml(config, assets, type, title, description, records) {
  const url = collectionUrl(config, type);
  const itemLinks = records.length
    ? records
        .map((record) => {
          const href = recordUrl(config, type, record.id);
          const meta =
            type === "projects"
              ? record.status
              : [record.dateLabel, record.readingTime ? `${record.readingTime} min read` : ""].filter(Boolean).join(" / ");
          return `<li>
            <a href="${href}"><strong>${escapeHtml(record.title)}</strong></a>
            <span>${escapeHtml(meta || "")}</span>
            <p>${escapeHtml(record.summary || "")}</p>
          </li>`;
        })
        .join("")
    : `<li><span>Nothing published here yet.</span></li>`;
  const jsonLd = [
    {
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      isPartOf: { "@id": `${config.baseUrl}/#website` },
      about: { "@id": `${config.baseUrl}/#person` },
    },
    itemListJsonLd(records.map((r) => ({ name: r.title, url: recordUrl(config, type, r.id) }))),
    breadcrumbsJsonLd([
      { name: "Home", url: canonicalUrl(config, "/") },
      { name: title, url },
    ]),
  ];
  const body = `<article>
        <div class="reader-head">
          <div>
            <p class="reader-kicker">${escapeHtml(type === "articles" ? "blogs" : type)}</p>
            <h1>${escapeHtml(title)}</h1>
          </div>
          ${renderLinkPills([{ label: "home", href: "/" }])}
        </div>
        <p class="static-page-summary">${escapeHtml(description)}</p>
        <ol class="static-link-list">${itemLinks}</ol>
      </article>`;
  return shell(config, assets, { path: canonicalPath(type), title, description }, body, jsonLd);
}

function renderAppsCardsHtml(liveApps) {
  if (!liveApps.length) return '<p class="dynamic-note">no live apps yet.</p>';
  const typeLabels = { demo: "demo", docs: "docs", link: "link" };
  return liveApps
    .map((app) => {
      const pic = app.image ? renderPicture(app.image, app.title) : "";
      const badge = `<span class="app-card-type app-card-type--${escapeAttr(app.type || "link")}">${escapeHtml(typeLabels[app.type] || app.type || "link")}</span>`;
      const preview = pic ? `<div class="app-card-preview">${pic}${badge}</div>` : "";
      return `<article class="app-card"><a class="app-card-link" href="${escapeAttr(app.url)}" target="_blank" rel="noopener noreferrer">${preview}<div class="app-card-body"><strong class="app-card-title">${escapeHtml(app.title)}</strong><span class="app-card-desc">${escapeHtml(app.description || "")}</span><span class="app-card-visit">visit</span></div></a></article>`;
    })
    .join("");
}

function renderStaticFeedListHtml(sectionKey, records, emptyText) {
  if (!records.length) return `<p class="dynamic-note">${escapeHtml(emptyText)}</p>`;
  return records
    .map((record) => {
      const pic = record.image ? renderPicture(record.image, "") : "";
      const preview = pic ? `<span class="feed-trigger-media">${pic}</span>` : "";
      let feedLinks = "";
      if (sectionKey === "projects") {
        const pills = [];
        if (record.demo) pills.push(`<a href="${escapeAttr(record.demo)}" target="_blank" rel="noreferrer" onclick="event.stopPropagation()">demo</a>`);
        if (record.url) pills.push(`<a href="${escapeAttr(record.url)}" target="_blank" rel="noreferrer" onclick="event.stopPropagation()">source</a>`);
        if (pills.length) feedLinks = `<span class="feed-trigger-links">${pills.join("")}</span>`;
      }
      return `<button class="feed-trigger${pic ? "" : " feed-trigger--text-only"}" type="button" data-section="${escapeAttr(sectionKey)}" data-entry-target="${escapeAttr(record.id)}" aria-pressed="false">${preview}<span class="feed-trigger-copy"><span class="feed-trigger-meta">${escapeHtml(record.dateLabel)}</span><strong>${escapeHtml(record.title)}</strong><span>${escapeHtml(record.summary)}</span>${feedLinks}<span class="feed-trigger-action">read more</span></span></button>`;
    })
    .join("");
}

function renderStaticGalleryGridHtml(gallery) {
  if (!gallery.length) return '<p class="dynamic-note">no images added yet.</p>';
  return gallery
    .map((item, index) => `<figure class="gallery-item"><button class="gallery-trigger" type="button" data-gallery-index="${index}" aria-label="open ${escapeAttr(item.caption)}">${renderPicture(item.url, item.alt)}</button><figcaption>${escapeHtml(item.caption)}</figcaption></figure>`)
    .join("");
}

function makeAppsPageHtml(config, assets, liveApps) {
  const url = collectionUrl(config, "apps");
  const cards = renderAppsCardsHtml(liveApps);
  const jsonLd = [
    {
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: "Subdomains & Live Apps",
      description: "Deployed apps, documentation sites, and live demos from Lonely Guy.",
      isPartOf: { "@id": `${config.baseUrl}/#website` },
      about: { "@id": `${config.baseUrl}/#person` },
    },
    itemListJsonLd(liveApps.map((a) => ({ name: a.title, url: a.url }))),
    breadcrumbsJsonLd([
      { name: "Home", url: canonicalUrl(config, "/") },
      { name: "Live Apps", url },
    ]),
  ];
  const body = `<article>
        <div class="reader-head">
          <div>
            <p class="reader-kicker">live apps</p>
            <h1>Subdomains &amp; Live Apps</h1>
          </div>
          ${renderLinkPills([{ label: "home", href: "/" }])}
        </div>
        <p class="static-page-summary">Deployed applications, documentation sites, and live demos across various subdomains and hosting platforms.</p>
        <div class="apps-grid">${cards}</div>
      </article>`;
  return shell(
    config,
    assets,
    { path: canonicalPath("apps"), title: "Subdomains & Live Apps", description: "Deployed apps, documentation sites, and live demos from Lonely Guy." },
    body,
    jsonLd,
  );
}

function makeStaticInfoPage(config, assets, page) {
  const url = canonicalUrl(config, page.path);
  let bodyContent = "";
  if (page.id === "contact") {
    bodyContent = `
      <div class="contact-action-cards">
        <form class="contact-action-card contact-mail-form" id="contact-mail-form" action="https://formsubmit.co/${escapeAttr(config.author.email)}" method="POST">
          <input type="hidden" name="_subject" value="Message from lonelyguy.tech" />
          <input type="hidden" name="_captcha" value="false" />
          <input type="hidden" name="_template" value="table" />
          <div class="contact-action-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
          </div>
          <div class="contact-action-body">
            <strong>send me a mail</strong>
            <span>type a message and hit send</span>
          </div>
          <div class="contact-mail-fields">
            <input type="text" name="name" placeholder="your name" class="contact-field" autocomplete="name" required />
            <input type="email" name="email" placeholder="your email" class="contact-field" autocomplete="email" required />
            <textarea name="message" placeholder="write something..." rows="3" class="contact-field" required></textarea>
            <button type="submit" class="contact-send-btn">send</button>
          </div>
        </form>
      </div>
      <script>
      (function(){
        var f=document.getElementById("contact-mail-form");
        if(!f)return;
        f.addEventListener("submit",function(e){
          e.preventDefault();
          var btn=f.querySelector("button[type=submit]");
          if(btn){btn.disabled=true;btn.textContent="sending...";}
          fetch(f.action,{method:"POST",body:new FormData(f),headers:{Accept:"application/json"}})
            .then(function(r){if(!r.ok)throw new Error(r.status);
              f.innerHTML='<div class="contact-action-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></div><div class="contact-action-body"><strong>sent</strong><span>message delivered, check your inbox for a copy.</span></div>';
            })
            .catch(function(){
              if(btn){btn.disabled=false;btn.textContent="send";}
              f.innerHTML='<div class="contact-action-body"><strong>sorry, something went wrong</strong><span>try emailing directly at ${escapeHtml(config.author.email)}</span></div>';
            });
        });
      })();
      </script>
      <ul class="social-list static-contact-list">${config.socials
      .map((social) => {
        const icon = social.icon ? `<img class="service-logo" src="${escapeAttr(social.icon)}" alt="" />` : "";
        return `<li><span>${icon}${escapeHtml(social.label)}</span><a href="${escapeAttr(social.url)}" target="_blank" rel="${escapeAttr(social.rel || "noreferrer")} noreferrer">${escapeHtml(social.url.replace(/^https?:\/\//, ""))}</a></li>`;
      })
      .join("")}
      <li><span>email</span><a href="mailto:${escapeAttr(config.author.email)}">${escapeHtml(config.author.email)}</a></li>
      <li><span>discord</span><span>lonelyguy_se1</span></li>
    </ul>`;
  } else if (page.id === "stack") {
    bodyContent = stackBoardHtml();
  } else {
    bodyContent = `<div class="static-section-grid">${page.sections
      .map((s) => `<section><h2>${escapeHtml(s.title)}</h2><p>${escapeHtml(s.body)}</p></section>`)
      .join("")}</div>`;
  }

  const jsonLd = [
    {
      "@type": "ProfilePage",
      "@id": `${url}#webpage`,
      url,
      name: page.title,
      description: page.description,
      mainEntity: {
        "@type": "Person",
        "@id": `${config.baseUrl}/#person`,
        name: config.author.name,
        alternateName: config.author.alternateName,
        url: config.baseUrl,
        contactPoint: [
          { "@type": "ContactPoint", contactType: "email", email: config.author.email, url: `${config.baseUrl}/contact` },
          { "@type": "ContactPoint", contactType: "email", email: config.author.secondaryEmail },
        ],
        sameAs: config.author.sameAs || [],
      },
      isPartOf: { "@id": `${config.baseUrl}/#website` },
    },
    breadcrumbsJsonLd([
      { name: "Home", url: canonicalUrl(config, "/") },
      { name: page.title, url },
    ]),
  ];

  const body = `<article>
        <div class="reader-head">
          <div>
            <p class="reader-kicker">${escapeHtml(page.kicker)}</p>
            <h1>${escapeHtml(page.title)}</h1>
          </div>
          ${renderLinkPills([{ label: "home", href: "/" }])}
        </div>
        <p class="static-page-summary">${escapeHtml(page.description)}</p>
        ${bodyContent}
      </article>`;
  return shell(config, assets, page, body, jsonLd);
}

function makeGalleryPageHtml(config, assets, gallery) {
  const url = canonicalUrl(config, "/gallery");
  const jsonLd = [
    {
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: "Gallery",
      description: "Visual artifacts from Lonely Guy's robotics, reinforcement learning, cyber environment, and project work.",
      isPartOf: { "@id": `${config.baseUrl}/#website` },
    },
    itemListJsonLd(gallery.map((item) => ({ name: item.caption, url: `${config.baseUrl}${canonicalPath(item.url)}` }))),
    ...gallery.slice(0, 12).map((item) => ({
      "@type": "ImageObject",
      contentUrl: `${config.baseUrl}${canonicalPath(item.url)}`,
      caption: item.caption,
      creator: { "@id": `${config.baseUrl}/#person` },
    })),
    breadcrumbsJsonLd([
      { name: "Home", url: canonicalUrl(config, "/") },
      { name: "Gallery", url },
    ]),
  ];
  const grid = gallery.length
    ? gallery
        .map((item) => `<figure class="gallery-item">${renderPicture(item.url, item.alt)}<figcaption>${escapeHtml(item.caption)}</figcaption></figure>`)
        .join("")
    : `<p class="dynamic-note">No images added yet.</p>`;
  const body = `<article>
        <div class="reader-head">
          <div>
            <p class="reader-kicker">visual log</p>
            <h1>Gallery</h1>
          </div>
          ${renderLinkPills([{ label: "home", href: "/" }])}
        </div>
        <p class="static-page-summary">Visual artifacts from robotics, reinforcement learning, environment design, and build notes.</p>
        <div class="gallery-grid static-gallery-grid">${grid}</div>
      </article>`;
  return shell(
    config,
    assets,
    { path: "/gallery", title: "Gallery", description: "Visual artifacts from Lonely Guy's robotics, reinforcement learning, cyber environment, and project work." },
    body,
    jsonLd,
  );
}

function makeSearchPageHtml(config, assets) {
  const url = canonicalUrl(config, "/search");
  const jsonLd = [
    {
      "@type": "SearchResultsPage",
      "@id": `${url}#webpage`,
      url,
      name: "Search",
      description: "Search Lonely Guy's portfolio, projects, articles, updates, and gallery.",
      isPartOf: { "@id": `${config.baseUrl}/#website` },
    },
    breadcrumbsJsonLd([
      { name: "Home", url: canonicalUrl(config, "/") },
      { name: "Search", url },
    ]),
  ];
  const body = `<article>
        <div class="reader-head">
          <div>
            <p class="reader-kicker">site search</p>
            <h1>Search</h1>
          </div>
          ${renderLinkPills([{ label: "home", href: "/" }])}
        </div>
        <p class="static-page-summary">Search the public archive of projects, articles, updates, images, and pages.</p>
        <form class="static-search-form" action="/search" method="get">
          <label class="visually-hidden" for="static-search-input">Search query</label>
          <input id="static-search-input" name="q" type="search" placeholder="world models, cybersec, dqn..." autocomplete="off" />
          <button type="submit">search</button>
        </form>
        <div class="static-search-results" id="static-search-results" aria-live="polite"></div>
      </article>`;
  const script = `<script>
    (function () {
      var input = document.getElementById("static-search-input");
      var results = document.getElementById("static-search-results");
      var q = new URLSearchParams(window.location.search).get("q") || "";
      input.value = q;
      function esc(v) { return String(v || "").replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
      function render(query, index) {
        var terms = query.toLowerCase().split(/\\s+/).filter(Boolean);
        if (!terms.length) { results.innerHTML = '<p class="dynamic-note">Type a query to search the archive.</p>'; return; }
        var scored = index.map(function (item) {
          var haystack = (item.title + " " + item.summary + " " + item.content).toLowerCase();
          var matches = terms.filter(function (term) { return haystack.indexOf(term) !== -1; }).length;
          return { item: item, score: matches * 3 + (item.title.toLowerCase().indexOf(query.toLowerCase()) !== -1 ? 8 : 0) };
        }).filter(function (row) { return row.score > 0; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 20);
        results.innerHTML = scored.length
          ? '<ol class="static-link-list">' + scored.map(function (row) {
              return '<li><a href="' + esc(row.item.url) + '"><strong>' + esc(row.item.title) + '</strong></a><span>' + esc(row.item.type) + '</span><p>' + esc(row.item.summary) + '</p></li>';
            }).join('') + '</ol>'
          : '<p class="dynamic-note">No results found.</p>';
      }
      fetch("/search-index.json").then(function (r) { return r.json(); }).then(function (index) { render(q, index); });
    })();
  </script>`;
  return shell(
    config,
    assets,
    { path: "/search", title: "Search", description: "Search Lonely Guy's portfolio, projects, articles, updates, and gallery." },
    body,
    jsonLd,
    script,
  );
}

async function writePage(routePath, html) {
  const clean = canonicalPath(routePath);
  const dir = clean === "/" ? ROOT : path.join(ROOT, clean.replace(/^\/+/, ""));
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, "index.html"), html, "utf8");
  console.log(`  -> ${clean === "/" ? "index.html" : `${clean.slice(1)}/index.html`}`);
}

async function generate404Page(config, assets) {
  const body = `
      <div style="text-align:center; padding:4rem 1rem;">
        <h1 style="font-size:4rem; margin:0 0 0.5rem; color:var(--cinnabar);">404</h1>
        <p style="font-size:1.2rem; color:var(--muted); margin:0 0 2rem;">this page doesn't exist.</p>
        <a href="/" style="display:inline-block; padding:0.6rem 1.4rem; background:var(--cinnabar); color:var(--black-2); border-radius:6px; text-decoration:none; font-weight:600;">back to home</a>
      </div>`;
  const html = shell(config, assets, { title: "page not found", description: "the page you're looking for doesn't exist.", path: "/404", robots: "noindex" }, body);
  await fs.writeFile(path.join(ROOT, "404.html"), html, "utf8");
  console.log("  -> 404.html");
}

async function generatePages(config, assets, updates, articles, gallery, projects, liveApps) {
  for (const record of updates) await writePage(`/updates/${record.id}`, makeArticlePageHtml(config, assets, record, "updates"));
  for (const record of articles) await writePage(`/articles/${record.id}`, makeArticlePageHtml(config, assets, record, "articles"));
  for (const record of projects) await writePage(`/projects/${record.id}`, makeProjectPageHtml(config, assets, record));

  await writePage("/updates", makeCollectionPageHtml(config, assets, "updates", "Progress Updates", "Short progress logs from Lonely Guy on reinforcement learning, robotics, embodied AI, and systems.", updates));
  await writePage("/articles", makeCollectionPageHtml(config, assets, "articles", "Blogs", "Longer technical write-ups from Lonely Guy on reinforcement learning, LLMs, cyber environments, robotics, and systems.", articles));
  await writePage("/projects", makeCollectionPageHtml(config, assets, "projects", "Projects", "Selected project case studies from Lonely Guy across embodied AI, RL, LLM agents, vision, systems, and simulation.", projects));
  await writePage("/apps", makeAppsPageHtml(config, assets, liveApps));
  await writePage("/gallery", makeGalleryPageHtml(config, assets, gallery));
  await writePage("/search", makeSearchPageHtml(config, assets));

  for (const page of STATIC_PAGES) {
    await writePage(page.path, makeStaticInfoPage(config, assets, page));
  }
}

function updateHeadJsonLd(html, config, projects, articles) {
  const graph = siteGraphJsonLd(config);
  graph["@graph"].push(
    {
      "@type": "ProfilePage",
      "@id": `${config.baseUrl}/#webpage`,
      url: canonicalUrl(config, "/"),
      name: config.seo.defaultTitle,
      description: config.seo.defaultDescription,
      mainEntity: { "@id": `${config.baseUrl}/#person` },
      isPartOf: { "@id": `${config.baseUrl}/#website` },
    },
    itemListJsonLd([
      ...projects.slice(0, 4).map((p) => ({ name: p.title, url: recordUrl(config, "projects", p.id) })),
      ...articles.slice(0, 3).map((a) => ({ name: a.title, url: recordUrl(config, "articles", a.id) })),
    ]),
    breadcrumbsJsonLd([{ name: "Home", url: canonicalUrl(config, "/") }]),
  );

  const replacement = `<!-- JSON-LD: site-wide entity graph -->\n    <script type="application/ld+json">\n      ${JSON.stringify(graph, null, 6)}\n    </script>`;
  return html.replace(/<!-- JSON-LD: site-wide entity graph -->\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, replacement);
}

async function updateHomepage(config, assets, updates, articles, gallery, projects, liveApps) {
  const indexPath = path.join(ROOT, "index.html");
  let html = await fs.readFile(indexPath, "utf8");

  html = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(config.seo.defaultTitle)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/, `<meta name="description" content="${escapeAttr(config.seo.defaultDescription)}" />`)
    .replace(/<meta name="author" content="[^"]*"\s*\/>/, `<meta name="author" content="${escapeAttr(config.author.alternateName)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonicalUrl(config, "/")}" />`)
    .replace(/\s*<meta name="google-site-verification" content="[^"]*"\s*\/>\n?/, "\n")
    .replace(/<meta property="og:site_name" content="[^"]*"\s*\/>/, `<meta property="og:site_name" content="${escapeAttr(config.siteName)}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/, `<meta property="og:title" content="${escapeAttr(config.seo.defaultTitle)}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/, `<meta property="og:description" content="${escapeAttr(config.seo.defaultDescription)}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonicalUrl(config, "/")}" />`)
    .replace(/<meta\s+property="og:image"\s+content="[\s\S]*?"\s*\/>/, `<meta property="og:image" content="${absoluteImageUrl(config)}" />`)
    .replace(/<meta name="twitter:site" content="[^"]*"\s*\/>/, `<meta name="twitter:site" content="${escapeAttr(config.seo.twitterHandle)}" />`)
    .replace(/<meta name="twitter:creator" content="[^"]*"\s*\/>/, `<meta name="twitter:creator" content="${escapeAttr(config.seo.twitterHandle)}" />`)
    .replace(/<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/, `<meta name="twitter:title" content="${escapeAttr(config.seo.defaultTitle)}" />`)
    .replace(/<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/, `<meta name="twitter:description" content="${escapeAttr(config.seo.defaultDescription)}" />`)
    .replace(/<meta\s+name="twitter:image"\s+content="[\s\S]*?"\s*\/>/, `<meta name="twitter:image" content="${absoluteImageUrl(config)}" />`)
    .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/>/, `<meta name="robots" content="index, follow, max-image-preview:large, max-video-preview:-1" />`);

  html = updateHeadJsonLd(html, config, projects, articles);

  const speculationRules = `<!-- Speculation Rules: conservative same-origin prerender -->
    <script type="speculationrules">
      {
        "prerender": [
          { "where": { "href_matches": "/articles/*" }, "eagerness": "conservative" },
          { "where": { "href_matches": "/projects/*" }, "eagerness": "conservative" }
        ],
        "prefetch": [
          { "where": { "href_matches": "/articles" }, "eagerness": "conservative" },
          { "where": { "href_matches": "/projects" }, "eagerness": "conservative" }
        ]
      }
    </script>`;
  html = html.replace(/<!-- Speculation Rules:[\s\S]*?<\/script>/, speculationRules);

  html = html
    .replace(/<link rel="stylesheet" href="(?:styles\/main\.css|\/assets\/build\/main\.[^"]+\.css)" \/>/, `<link rel="stylesheet" href="${assets.css}" />`)
    .replace(/(?:<script>window\.PORTFOLIO_CONTENT_SRC="[^"]+";<\/script>|<script(?:\s+defer)? src="(?:scripts\/content\.js|\/assets\/build\/content\.[^"]+\.js)"><\/script>)/, `<script>window.PORTFOLIO_CONTENT_SRC="${assets.content}";</script>`)
    .replace(/<script(?:\s+defer)? src="(?:scripts\/main\.js|\/assets\/build\/main\.[^"]+\.js)"><\/script>/, `<script defer src="${assets.main}"></script>`)
    .replace(/<script(?:\s+defer)? src="(?:scripts\/assistant\.js|\/assets\/build\/assistant\.[^"]+\.js)"><\/script>/, `<script defer src="${assets.assistant}"></script>`)
    .replace(/<p class="footer-copy">[^<]*<\/p>/, `<p class="footer-copy">&copy; ${new Date().getFullYear()} ${escapeHtml(config.author.alternateName)}. All rights reserved.</p>`)
    .replace(/<section\s+class="tab-panel"\s+id="panel-stack"[\s\S]*?(?=\s*<section\s+class="tab-panel"\s+id="panel-(?:updates)")/, homepageStackPanelHtml())
    .replace(/(<aside\b[^>]*id="updates-list"[^>]*>)[\s\S]*?(<\/aside>)/, `$1${renderStaticFeedListHtml("updates", updates, "no updates added yet.")}$2`)
    .replace(/(<aside\b[^>]*id="articles-list"[^>]*>)[\s\S]*?(<\/aside>)/, `$1${renderStaticFeedListHtml("articles", articles, "no articles added yet.")}$2`)
    .replace(/(<div\b[^>]*id="gallery-grid"[^>]*>)[\s\S]*?(<\/div>\s*<\/section>)/, `$1${renderStaticGalleryGridHtml(gallery)}$2`)
    .replace(/(<aside\b[^>]*id="projects-list"[^>]*>)[\s\S]*?(<\/aside>)/, `$1${renderStaticFeedListHtml("projects", projects, "no projects added yet.")}$2`)
    .replace(/(<div\b[^>]*id="apps-grid"[^>]*>)[\s\S]*?(<\/div>\s*<\/section>)/, `$1${renderAppsCardsHtml(liveApps)}$2`);

  await fs.writeFile(indexPath, html, "utf8");
  console.log("  -> index.html metadata/assets");
}

module.exports = {
  generate404Page,
  generatePages,
  updateHomepage,
};
