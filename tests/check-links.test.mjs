import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, test } from "node:test";

import { checkLinks } from "../scripts/check-links.mjs";

const fixture = mkdtempSync(path.join(tmpdir(), "check-links-"));
after(() => rmSync(fixture, { recursive: true, force: true }));

mkdirSync(path.join(fixture, "css"));
mkdirSync(path.join(fixture, "img"));
writeFileSync(path.join(fixture, "img", "ok.png"), "");
writeFileSync(
  path.join(fixture, "index.html"),
  [
    '<link href="css/style.css" rel="stylesheet">',
    '<img src="img/ok.png" alt="">',
    '<img src="img/missing.png" alt="">',
    '<a href="../elsewhere/index.html">x</a>',
    '<a href="">placeholder</a>',
    '<a href="#top">top</a>',
    '<a href="https://example.com/">external</a>',
  ].join("\n"),
);
writeFileSync(
  path.join(fixture, "css", "style.css"),
  'a { background: url("../img/ok.png"); }\nb { background: url(file:///C:/x.png); }\n',
);

test("the site has no broken local references", async () => {
  const { problems } = await checkLinks();
  assert.deepEqual(problems, []);
});

test("reports missing files, paths outside the site and file:// URLs", async () => {
  const { files, problems } = await checkLinks({ root: fixture });
  assert.equal(files, 2);
  assert.equal(problems.length, 3);
  assert.match(problems[0], /css[\\/]style\.css:2 .*file:\/\/ URL/);
  assert.match(
    problems[1],
    /index\.html:3 .*img\/missing\.png .*file not found/,
  );
  assert.match(problems[2], /index\.html:4 .*points outside the repository/);
});
