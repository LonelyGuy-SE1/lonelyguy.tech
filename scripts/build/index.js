const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");
const { ROOT, BUILD_DIR, COLLECTION_DIRS, loadSiteConfig } = require("./paths");
const { convertImages } = require("./media");
const { readMarkdownCollection, readGallery, readProjects, readLiveApps } = require("./content");
const { generate404Page, generatePages, updateHomepage } = require("./templates");
const { STACK_CARDS } = require("./stack");
const { collectLogoSlugs, buildSkillLogosScript } = require("./badges");
const {
  generateSitemap,
  generateRssFeed,
  generateJsonFeed,
  generateMachineIndexes,
  generateLlmsTxt,
  generateRobotsTxt,
  submitIndexNow,
} = require("./seo");

function minifyCss(cssText) {
  return cssText
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s*([{};])\s*/g, "$1")
    .replace(/:\s+/g, ":")
    .replace(/,\s+/g, ",")
    .replace(/;}/g, "}")
    .trim();
}

async function writeHashedAsset(sourceOrBuffer, publicName) {
  let content = Buffer.isBuffer(sourceOrBuffer)
    ? sourceOrBuffer
    : await fs.readFile(sourceOrBuffer);

  if (path.extname(publicName) === ".css") {
    content = Buffer.from(minifyCss(content.toString("utf8")), "utf8");
  }

  const hash = crypto.createHash("sha256").update(content).digest("hex").slice(0, 10);
  const ext = path.extname(publicName);
  const base = publicName.slice(0, -ext.length);
  const fileName = `${base}.${hash}${ext}`;
  await fs.writeFile(path.join(BUILD_DIR, fileName), content);
  return `/assets/build/${fileName}`;
}

function stripRedundantClientFields(content) {
  const stripText = (items) => items.map(({ text, ...rest }) => rest);
  return {
    ...content,
    updates: stripText(content.updates),
    articles: stripText(content.articles),
    projects: stripText(content.projects),
  };
}

async function generateAssetManifest(clientContent) {
  await fs.rm(BUILD_DIR, { recursive: true, force: true });
  await fs.mkdir(BUILD_DIR, { recursive: true });
  const contentBuffer = Buffer.from(`window.PORTFOLIO_CONTENT=${JSON.stringify(clientContent)};\n`, "utf8");
  const mainSource = await fs.readFile(path.join(ROOT, "scripts", "main.js"), "utf8");
  const mainBuffer = Buffer.from(
    buildSkillLogosScript(collectLogoSlugs(STACK_CARDS, mainSource)) + mainSource,
    "utf8",
  );
  const manifest = {
    css: await writeHashedAsset(path.join(ROOT, "styles", "main.css"), "main.css"),
    content: await writeHashedAsset(contentBuffer, "content.js"),
    main: await writeHashedAsset(mainBuffer, "main.js"),
    assistant: await writeHashedAsset(path.join(ROOT, "scripts", "assistant.js"), "assistant.js"),
  };
  await fs.writeFile(path.join(BUILD_DIR, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");
  console.log("  -> assets/build/manifest.json");
  return manifest;
}

async function build() {
  console.log("building content...");
  const config = await loadSiteConfig();

  console.log("converting images...");
  await convertImages();

  const [updates, articles, gallery, projects, liveApps] = await Promise.all([
    readMarkdownCollection(COLLECTION_DIRS.updates),
    readMarkdownCollection(COLLECTION_DIRS.articles),
    readGallery(),
    readProjects(),
    readLiveApps(),
  ]);

  console.log("hashing assets...");
  const clientContent = stripRedundantClientFields({ updates, articles, gallery, projects, liveApps });
  const assets = await generateAssetManifest(clientContent);

  console.log("generating 404 page...");
  await generate404Page(config, assets);

  console.log("generating pages...");
  await generatePages(config, assets, updates, articles, gallery, projects, liveApps);

  console.log("generating sitemap...");
  await generateSitemap(config, updates, articles, gallery, projects, liveApps);

  console.log("generating feeds...");
  await Promise.all([generateRssFeed(config, articles), generateJsonFeed(config, articles)]);

  console.log("generating machine indexes...");
  await generateMachineIndexes(config, updates, articles, gallery, projects, liveApps);

  console.log("generating llms.txt...");
  await generateLlmsTxt(config, updates, articles, projects, liveApps);

  console.log("generating robots.txt...");
  await generateRobotsTxt(config);

  if (process.env.INDEXNOW === "1" || process.argv.includes("--indexnow")) {
    console.log("submitting to IndexNow...");
    await submitIndexNow(updates, articles, projects);
  }

  console.log("updating homepage...");
  await updateHomepage(config, assets, updates, articles, gallery, projects, liveApps);

  console.log("done.");
}

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
