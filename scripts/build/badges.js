const LOGO_ALIASES = {
  wandb: "weightsandbiases",
};

let iconsBySlug;

function loadIcons() {
  if (iconsBySlug) return iconsBySlug;
  const simpleIcons = require("simple-icons");
  iconsBySlug = new Map();
  for (const value of Object.values(simpleIcons)) {
    if (value && typeof value === "object" && value.slug && value.svg) {
      iconsBySlug.set(value.slug, value);
    }
  }
  return iconsBySlug;
}

function resolveLogoSlug(slug) {
  const raw = String(slug || "").trim().toLowerCase();
  if (!raw) return "";
  return LOGO_ALIASES[raw] || raw;
}

function logoMarkup(slug) {
  const icon = loadIcons().get(resolveLogoSlug(slug));
  if (!icon) return "";
  return icon.svg
    .replace(/<svg\b([^>]*)>/, (_, attrs) => {
      let next = String(attrs)
        .replace(/\srole="img"/g, "")
        .replace(/\saria-hidden="[^"]*"/g, "")
        .replace(/\sclass="[^"]*"/g, "")
        .replace(/\sfill="[^"]*"/g, "");
      return `<svg${next} class="skill-badge-logo" aria-hidden="true" fill="currentColor">`;
    })
    .replace(/<title>[\s\S]*?<\/title>/, "");
}

function badgeCssColor(value, fallback) {
  const raw = String(value || fallback || "fff").trim().replace(/^#/, "");
  if (!raw || /^white$/i.test(raw)) return "#fff";
  if (/^black$/i.test(raw)) return "#000";
  return `#${raw}`;
}

function renderSkillBadge(item, escapeHtml, escapeAttr) {
  const bg = badgeCssColor(item.color, "333");
  const fg = badgeCssColor(item.logoColor, "white");
  const hot = item.hot ? " skill-badge--hot" : "";
  const logo = item.logo ? logoMarkup(item.logo) : "";
  return `<span class="skill-badge${hot}" style="--badge:${escapeAttr(bg)};--badge-fg:${escapeAttr(fg)}">${logo}${escapeHtml(item.label)}</span>`;
}

function collectLogoSlugs(stackCards, mainSource) {
  const slugs = new Set();
  for (const card of stackCards || []) {
    for (const badge of card.badges || []) {
      if (badge.logo) slugs.add(badge.logo);
    }
  }
  for (const match of String(mainSource || "").matchAll(/logo:\s*"([^"]+)"/g)) {
    slugs.add(match[1]);
  }
  return [...slugs];
}

function buildSkillLogosScript(slugs) {
  const map = {};
  for (const slug of slugs) {
    const svg = logoMarkup(slug);
    if (svg) map[slug] = svg;
  }
  return `window.SKILL_LOGOS=${JSON.stringify(map)};\n`;
}

module.exports = {
  badgeCssColor,
  renderSkillBadge,
  collectLogoSlugs,
  buildSkillLogosScript,
};
