# Contributing

Mermaid is a client-only TypeScript plugin for Paseo 0.11.0 and newer, including beta releases after 0.11.0. It draws diagrams with React Native views, so it runs on desktop and mobile without a web view or SVG.

## Development setup

Use **Node.js 22.12.0 or newer** and npm. From the repository root:

```sh
npm ci --ignore-scripts --legacy-peer-deps
npm run check        # typecheck, then the full test suite
npm run preview      # regenerates docs/preview.svg from the real parser and layout
```

SDK development dependencies are pinned to 0.13.2 for the types of Paseo's Markdown component and file panels. The plugin still supports 0.11 and 0.12, so typechecking no longer proves an API exists on every supported app: each 0.13 addition goes through `client/compat.ts`, which detects it at runtime, and code that only runs where it exists, like the file panel, says so. `npm run check:bundle` proves it: it compiles the client entry with the installed daemon's own compiler and loads the bundle into a stand-in 0.11 app and a 0.13 app. It needs the `paseo` CLI, so it runs locally, not in CI; run it before a release. Client code must not import `@getpaseo/client` or `@getpaseo/protocol` directly, even for types: they are development dependencies and are absent from an npm installation.

Typechecking runs TypeScript 7, the native compiler. Its npm package ships no `tsserver` and no `lib` files, so an editor set to use the workspace's TypeScript shows no types; let the editor use its bundled TypeScript. `@types/node` stays at the major of the oldest Node.js in the CI matrix, 22, so typechecking catches an API that Node lacks, and Dependabot leaves its majors alone. `vite` is a direct development dependency because Vitest 5 requires it as a peer, and the `--legacy-peer-deps` install in CI skips peers under npm 11 (Node 24).

## Changelog and releases

Versions follow [semantic versioning](https://semver.org). A pull request with a user-visible change adds an entry under `## Unreleased` at the top of `CHANGELOG.md`, in the `Added`, `Changed`, `Fixed`, or `Removed` group. The release notes are that section, so write entries for people who run the plugin.

To cut a release from an up-to-date `main`:

```sh
node scripts/release.mjs prepare minor   # or patch, major, premajor, preminor, prepatch, prerelease (beta id), or 1.2.3-beta.1
npm run check
```

`prepare` dates the Unreleased section, sets the version in `package.json` and `package-lock.json`, and prints the commit, push, and tag commands. Pushing the `v` tag starts the [Release workflow](.github/workflows/release.yml):

```mermaid
flowchart LR
  T["push tag vX.Y.Z"] --> V["verify: tag on main, matches package.json, dated changelog, newer than npm"]
  V --> P["pack + check-package"]
  P --> M["test matrix: macOS + Ubuntu, Node 22.12 + 24"]
  M --> N["npm publish --provenance"]
  N --> G["GitHub release from the changelog"]
  N --> B["getpaseo/plugins bump PR"]
```

Prereleases go to the `next` dist-tag and are marked as prereleases on GitHub. Versions only move forward: the workflow refuses a version below the newest one on npm, prereleases included.

If a run fails for a reason outside the tagged commit, such as npm settings or a flaky runner, fix it and run the workflow again from the same tag with `gh workflow run release.yml --ref vX.Y.Z`. A fix to the code needs a new version. A version already on npm is not published again; the run only completes the GitHub release.

The plugin directory on paseo.sh pins an npm version. A new npm release produces a bump pull request in [getpaseo/plugins](https://github.com/getpaseo/plugins) within about twelve hours, and the listing changes once a reviewer approves it. The listing text comes from `OVERVIEW.md` in the package; update it when setup or behavior changes, and keep install commands out of it: the directory rejects them, and so does `scripts/check-package.mjs`. Paseo Cafe expects the npm version to match `package.json` on `main`, so push the tag right after the release commit.

Publishing uses npm trusted publishing, so the repository stores no npm token. The package's trusted publisher on npmjs.com names repository `dutchakdev/paseo-plugin-mermaid`, workflow `release.yml`, and environment `npm`. Keep that environment limited to `v*` tags in the repository settings, since npm does not check which ref a run started from.

## Live validation

Run the checks, then `paseo plugin reload mermaid` and `paseo plugin ls` (expect `running`). Ask an agent for a flowchart and a sequence diagram and watch them while the message streams, not only after it completes; check the toolbar, pop out, a compact window, and both themes.

## Paseo compatibility

The daily [compatibility workflow](.github/workflows/paseo-compat.yml) tests npm's stable Paseo release on macOS and Linux. It checks both manifest ranges, runs type checks and tests with that SDK, then starts an isolated loopback daemon and waits for the plugin to load. For a local run use a disposable checkout. Run `npm ci --ignore-scripts`, `npm run build --if-present`, then `node scripts/paseo-compat.mjs`. This replaces the checkout's installed SDK without changing the lockfile.
