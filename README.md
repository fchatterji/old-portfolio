# Old portfolio

A small static portfolio website from 2016 (HTML, CSS and a little JavaScript), built while learning web development.

## Status

Archived / historical. Superseded by [fchatterji.github.io](https://github.com/fchatterji/fchatterji.github.io); this repo is kept as-is for reference and only maintained so it validates and its links work.

## Quick start

There is no build step. Serve the folder and open `http://localhost:8000/`:

```powershell
python -m http.server 8000
```

Opening `index.html` directly from disk also works (the CV page's PDF viewer depends on the browser).

To work on the checks:

```powershell
npm.cmd install
npm.cmd test
```

## Usage

- `index.html` – project grid (one real project, the rest are "under construction" placeholders).
- `cv.html` – embeds `CV.pdf`.
- `contact.html` – contact form with client-side validation; it posts to `contact.php`, which needs a PHP host with `mail()` configured. Static hosting (including GitHub Pages) cannot run it.

## Project structure

```
index.html, cv.html, contact.html   the three pages (shared header, nav and footer)
contact.php                         form handler that sends the message by mail
css/reset.css                       Eric Meyer's reset (vendored, public domain)
css/style.css                       all site styles
js/client-side-validation.js        contact-form validation
img/                                project thumbnails
CV.pdf                              the CV shown on cv.html
scripts/check-links.mjs             link and asset checker used by npm test
tests/                              node:test suites
```

## Development

- `npm.cmd test` – html-validate on every page, the link checker (every local `href`/`src`/`action`/`url()` must exist inside the repo; `file://` URLs fail), and node:test suites for the link checker and the form validation.
- `npm.cmd run check:external` – the link checker plus a live request to every external link (not run in CI).
- `npm.cmd run lint` – ESLint, stylelint and Prettier `--check`.
- `npm.cmd run format` – Prettier `--write`.
- CI (`.github/workflows/ci.yml`) runs install, lint, `php -l contact.php` and the tests on pushes and pull requests to `master`.

## Notes

State when revived in 2026 and what was fixed (the look and text are unchanged):

- No CDN dependencies; the vendored modernizr build was never loaded and prefixfree only added vendor prefixes current browsers no longer need, so both were removed.
- Broken references: a `/favicon.ico` that never existed, a mobile-nav background image pointing at a `file:///C:/...` path on the original machine, project links to sibling folders (`../lingulo`, `../CNAM_web_serveur`) that were never part of this repo (Lingulo now links to its GitHub repo, CNAM became a placeholder), and a GitHub link to a deleted account.
- Invalid HTML on the CV page (stray `</div>`, percentage/pixel `width`/`height` attributes on `<embed>`).
- The contact form inputs had no `name` attributes, so `contact.php` never received any data; the PHP now also strips line breaks and validates the email before using them in mail headers.
- The zero-width space (`&#8203;`) after each `</nav>` is intentional to keep: it produces one line of spacing above the content.
- GitHub Pages is not enabled for this repo; the default branch is `master`.
