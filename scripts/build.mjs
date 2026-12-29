// Copies only the public site files into dist/ (never docs, configs or node_modules).
import { cpSync, mkdirSync, rmSync } from "node:fs";

const PUBLIC_FILES = [
  "index.html", "services.html", "projects.html", "about.html", "contact.html", "404.html",
  "style.css", "script.js", "config.js", "contact-form.js",
  "favicon.svg", "robots.txt", "sitemap.xml",
];

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const file of PUBLIC_FILES) cpSync(file, `dist/${file}`);
console.log(`Built dist/ with ${PUBLIC_FILES.length} files`);
