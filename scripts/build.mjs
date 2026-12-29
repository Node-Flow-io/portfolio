// Copies only the public site files into dist/ (never docs, configs or node_modules).
// Absolute URLs (canonical, og:url, sitemap, robots) must stay absolute for search engines,
// so the site address lives in one place: set SITE_URL when building for another host.
//   SITE_URL=https://portfolio.<your-subdomain>.workers.dev/ npm run build
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const SOURCE_URL = "https://node-flow-io.github.io/portfolio/";
const siteUrl = process.env.SITE_URL || SOURCE_URL;

if (!/^https:\/\/[^\s/]+(\/[^\s]*)?\/$/.test(siteUrl)) {
  console.error(`SITE_URL must start with https:// and end with "/", got: ${siteUrl}`);
  process.exit(1);
}

const PUBLIC_FILES = [
  "index.html", "services.html", "projects.html", "about.html", "contact.html", "404.html",
  "style.css", "script.js", "config.js", "contact-form.js",
  "favicon.svg", "robots.txt", "sitemap.xml",
];
const REWRITE = /\.(html|xml|txt)$/;

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const file of PUBLIC_FILES) {
  if (REWRITE.test(file)) {
    writeFileSync(`dist/${file}`, readFileSync(file, "utf8").replaceAll(SOURCE_URL, siteUrl));
  } else {
    cpSync(file, `dist/${file}`);
  }
}
console.log(`Built dist/ with ${PUBLIC_FILES.length} files for ${siteUrl}`);
