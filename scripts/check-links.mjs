// Checks every link and asset reference in the site's HTML and CSS files.
//
// Local references (href, src, action, CSS url()) must point to a file inside
// the repo. file:// URLs are always an error. External http(s) links are only
// fetched with --external, so the default run works offline and in CI.
//
// Usage: node scripts/check-links.mjs [--external]

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIPPED_DIRS = new Set([".git", "node_modules"]);
const HTML_REF = /\b(?:href|src|action)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const CSS_REF = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)"'\s]+))\s*\)/gi;

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (SKIPPED_DIRS.has(entry.name)) return [];
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full) : [full];
  });
}

function extractRefs(file) {
  const text = readFileSync(file, "utf8");
  const pattern = file.endsWith(".css") ? CSS_REF : HTML_REF;
  return [...text.matchAll(pattern)].map((match) => {
    const line = text.slice(0, match.index).split("\n").length;
    return { ref: match.slice(1).find((group) => group !== undefined), line };
  });
}

function checkLocal(file, ref, root) {
  const target = decodeURIComponent(ref.split(/[?#]/)[0]);
  if (target === "") return null;
  const resolved = target.startsWith("/")
    ? path.join(root, target)
    : path.resolve(path.dirname(file), target);
  if (!resolved.startsWith(root + path.sep)) {
    return "points outside the repository";
  }
  if (!existsSync(resolved) || !statSync(resolved).isFile()) {
    return "file not found";
  }
  return null;
}

async function checkExternal(url) {
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
      headers: { "User-Agent": "link-checker" },
    });
    return response.ok ? null : `HTTP ${response.status}`;
  } catch (error) {
    return `request failed (${error.message})`;
  }
}

export async function checkLinks({ external = false, root = ROOT } = {}) {
  const files = listFiles(root).filter((file) => /\.(html|css)$/.test(file));
  const problems = [];
  for (const file of files) {
    for (const { ref, line } of extractRefs(file)) {
      const where = `${path.relative(root, file)}:${line}`;
      let problem;
      if (/^file:/i.test(ref)) {
        problem = "file:// URL only works on the author's machine";
      } else if (/^https?:\/\//i.test(ref)) {
        problem = external ? await checkExternal(ref) : null;
      } else if (
        /^(mailto|tel|data|javascript):/i.test(ref) ||
        ref.startsWith("#")
      ) {
        problem = null;
      } else {
        problem = checkLocal(file, ref, root);
      }
      if (problem) problems.push(`${where}  ${ref}  ${problem}`);
    }
  }
  return { files: files.length, problems };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const external = process.argv.includes("--external");
  const { files, problems } = await checkLinks({ external });
  for (const problem of problems) console.error(problem);
  console.log(
    `Checked ${files} files${external ? " (including external links)" : ""}: ` +
      `${problems.length} broken reference(s).`,
  );
  process.exitCode = problems.length > 0 ? 1 : 0;
}
