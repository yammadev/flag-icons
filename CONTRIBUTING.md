# Contributing

Thanks for helping improve flag-icons! Issues and pull requests are welcome, in English or Spanish.

- **Found a wrong or missing flag?** [Request a flag](https://github.com/yammadev/flag-icons/issues/new?template=flag-request.yml).
- **Something broken?** [Report a bug](https://github.com/yammadev/flag-icons/issues/new?template=bug-report.yml).
- **Want to fix it yourself?** Read on.

## Setup

Requires [Node.js](https://nodejs.org/) 20.19 or newer.

```sh
git clone https://github.com/yammadev/flag-icons.git
cd flag-icons
npm install
npm test
```

## How the project is organized

`flags.json` is the single source of truth: every flag's code and name. The build generates everything else from it, so **never edit the generated files by hand**.

| Path | What it is | Edited by |
| --- | --- | --- |
| `flags.json` | Code and English name of every flag | You |
| `svg/` | Flag artwork, 21×15 | You (then optimized by `npm run svg`) |
| `png/` | 1x, 2x and 3x renders of each svg | `npm run png` |
| `sass/_variables.scss`, `_mixins.scss`, `flag-icons.scss` | Sass sources | You |
| `sass/_countries.scss`, `sass/_extras.scss` | Lists of codes for Sass | `npm run generate` |
| `flags.d.ts` | TypeScript types | `npm run generate` |
| `README.md` → *Reference* | Table of every flag | `npm run generate` |
| `css/` | Compiled CSS | `npm run build` |
| `.github/banner.png` | Image at the top of the README | `npm run banner` |
| `scripts/` | Build scripts | You |
| `test/` | Tests (`node --test`) | You |

## Adding a flag

1. **Draw the svg.** Save it as `svg/CODE.svg`, 21×15 (`viewBox="0 0 21 15"`), in the same style as the others: flat colors with the subtle top-to-bottom gradient the existing flags use. Use the code from [ISO 3166-1 alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2), or [ISO 3166-2](https://en.wikipedia.org/wiki/ISO_3166-2) for subdivisions (`GB-ENG`).
2. **Add it to `flags.json`**, in alphabetical order: `{ "code": "CODE", "name": "English name" }`. Countries go in `countries`; continents and organizations go in `extras`.
3. **Generate the rest:**

   ```sh
   npm run assets   # optimizes the svg and renders the missing png
   npm run build    # Sass lists, types, README table and CSS
   npm test
   ```

4. **Check it visually** in the demo: run any static server in the project folder (for example `npx serve`) and open `index.html`.
5. **Open a pull request** with all the changed files, including the generated ones. CI fails if they are out of date.

## Changing the Sass or the build

- Keep **backwards compatibility**: markup that worked in 3.x must keep working. `test/fixtures/v3.0.0-classes.txt` and the compatibility tests guard this; if a test there fails, the change needs a new major version.
- Add or update a test in `test/` for any new behavior.
- Run `npm run build && npm test` before committing.

## Commit messages

Short, in English, following [Conventional Commits](https://www.conventionalcommits.org/): `feat: add XK flag`, `fix(css): …`, `docs: …`, `chore(deps): …`.

## Releasing (maintainers)

1. Update `version` in `package.json` and add the entry to `CHANGELOG.md`.
2. `npm run build && npm test`, then commit and push to `master`.
3. When CI is green: `git tag vX.Y.Z && git push origin vX.Y.Z`.

The *Release* workflow publishes to npm (Trusted Publishing, no token) and creates the GitHub release with a zip.
