const fs = require("fs/promises");
const fsSync = require("fs");
const path = require("path");
const sharp = require("sharp");
const { ROOT, GALLERY_DIR, normalizeAssetUrl, toRootPath } = require("./paths");
const { escapeAttr } = require("./markdown");

function imageFileValid(publicPath) {
  if (!publicPath || /^https?:\/\//i.test(publicPath)) return true;
  const filePath = path.join(ROOT, publicPath.replace(/^\/+/, ""));
  try {
    return fsSync.statSync(filePath).size > 0;
  } catch {
    return false;
  }
}

function renderPicture(src, alt = "", attrs = ' loading="lazy" decoding="async"') {
  const normalized = normalizeAssetUrl(src);
  if (!normalized || !imageFileValid(normalized)) return "";
  if (/^https?:\/\//i.test(normalized) || !/\.(png|jpe?g)$/i.test(normalized)) {
    const finalSrc = /^https?:\/\//i.test(normalized) ? normalized : toRootPath(normalized);
    return `<img src="${escapeAttr(finalSrc)}" alt="${escapeAttr(alt)}"${attrs}>`;
  }
  const rootPath = toRootPath(normalized);
  const base = normalized.replace(/\.(png|jpe?g)$/i, "");
  const rootBase = toRootPath(base);
  const sources = [];
  if (imageFileValid(`${base}.avif`)) sources.push(`<source srcset="${escapeAttr(rootBase)}.avif" type="image/avif">`);
  if (imageFileValid(`${base}.webp`)) sources.push(`<source srcset="${escapeAttr(rootBase)}.webp" type="image/webp">`);
  return `<picture>${sources.join("")}<img src="${escapeAttr(rootPath)}" alt="${escapeAttr(alt)}"${attrs}></picture>`;
}

function toPictureHtml(html) {
  return html.replace(
    /<img src="((?:gallery|assets)\/[^"]+?)\.(png|jpe?g)" alt="([^"]*?)"(.*?)>/gi,
    (_, assetPath, ext, alt, extra) => {
      let attrs = extra || "";
      if (!/loading=/.test(attrs)) attrs += ' loading="lazy"';
      if (!/decoding=/.test(attrs)) attrs += ' decoding="async"';
      return renderPicture(`${assetPath}.${ext}`, alt, attrs);
    },
  );
}

function toRootRelativePaths(html) {
  return html
    .replace(/(src="|srcset=")(gallery\/)/g, "$1/$2")
    .replace(/(src="|srcset=")(assets\/)/g, "$1/$2");
}

async function collectImageTargets(directory) {
  const targets = [];
  const entries = await fs.readdir(directory, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "icons" || entry.name === "build") continue;
      targets.push(...(await collectImageTargets(fullPath)));
    } else if (/\.(png|jpe?g)$/i.test(entry.name)) {
      targets.push(fullPath);
    }
  }
  return targets;
}

async function hasNonEmptyFile(targetPath) {
  if (process.env.FORCE_IMAGES === "1" || process.argv.includes("--force-images")) return false;
  try {
    const stat = await fs.stat(targetPath);
    return stat.size > 0;
  } catch {
    return false;
  }
}

async function convertImages() {
  const targets = [
    ...(await collectImageTargets(GALLERY_DIR)),
    ...(await collectImageTargets(path.join(ROOT, "assets"))),
  ];

  const concurrency = 4;
  for (let i = 0; i < targets.length; i += concurrency) {
    await Promise.all(
      targets.slice(i, i + concurrency).map(async (file) => {
        const base = file.replace(/\.\w+$/, "");
        const webpPath = `${base}.webp`;
        const avifPath = `${base}.avif`;
        const [webpOk, avifOk] = await Promise.all([
          hasNonEmptyFile(webpPath),
          hasNonEmptyFile(avifPath),
        ]);
        if (webpOk && avifOk) return;
        const img = sharp(file);
        if (!webpOk) await img.clone().webp({ quality: 80, effort: 6 }).toFile(webpPath);
        if (!avifOk) await img.clone().avif({ quality: 65, effort: 4 }).toFile(avifPath);
        console.log(`  -> ${path.relative(ROOT, file)} -> webp + avif`);
      }),
    );
  }
}

async function imageMetadata(publicPath) {
  if (!publicPath || /^https?:\/\//i.test(publicPath) || /\.svg$/i.test(publicPath)) return {};
  const filePath = path.join(ROOT, publicPath.replace(/^\/+/, ""));
  try {
    const meta = await sharp(filePath).metadata();
    return { width: meta.width, height: meta.height };
  } catch {
    return {};
  }
}

module.exports = {
  imageFileValid,
  renderPicture,
  toPictureHtml,
  toRootRelativePaths,
  convertImages,
  imageMetadata,
};
