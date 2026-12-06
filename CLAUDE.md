# Old portfolio

Archived 2016 static portfolio site: plain HTML pages, one stylesheet, one browser script, and a PHP mail handler. Node is used only for checks (html-validate, ESLint, stylelint, Prettier, node:test).

## Commands

- Install: `npm.cmd install`
- Run: `python -m http.server 8000` in the repo root, then use the built-in browser pane at `http://localhost:8000/` (never open the user's browser). No build step.
- Test: `npm.cmd test` (html-validate, `scripts/check-links.mjs`, `node --test`)
- External links: `npm.cmd run check:external` (network; not in CI)
- Lint: `npm.cmd run lint`; format: `npm.cmd run format`

## Architecture

- `index.html`, `cv.html`, `contact.html` repeat the same head, banner, nav and footer; a change to shared markup must be made in all three. The nav marks the current page with `class="current"`.
- `css/style.css` holds all styling (mobile nav collapses below 600px); `css/reset.css` is the vendored Meyer reset and is excluded from stylelint.
- `js/client-side-validation.js` (classic script, loaded only by `contact.html`) validates each field on blur and enables the Send button when all three are valid. `tests/client-side-validation.test.mjs` runs it against a fake DOM.
- `contact.html` posts `cf_name`, `cf_email`, `cf_message` to `contact.php`, which sends them with PHP `mail()`.
- `scripts/check-links.mjs` checks every `href`/`src`/`action` in HTML and `url()` in CSS; it exports `checkLinks()` for the tests.

## Conventions

- Prettier formatting (2 spaces, LF, double quotes); html-validate uses its recommended + prettier presets, with `prefer-button` off because the form's `input` styles target `<input type="submit">`.
- Keep pages valid HTML and every local reference resolvable; `npm test` must pass.

## Rules

- Archived site: keep the look and the text unchanged. Don't remove the `&#8203;` after `</nav>` (it adds a line of spacing) or rename classes/ids used by CSS or JS.
- Don't add personal data (contact details, addresses, new CV content).
- Default branch is `master` (not `main`). Commit on it and push; formatting changes in their own commit.
