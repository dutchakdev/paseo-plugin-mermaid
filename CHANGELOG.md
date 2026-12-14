# Changelog

## 0.6.0 - 2026-12-14

### Changed

- Open diagrams full screen with drag, wheel and pinch controls. Select individual labels, copy diagram text or copy the source. Respect the host text size in the toolbar and source view.

## 0.5.3 - 2026-12-02

### Changed

- Added compatibility coverage for Paseo 0.19.0-beta.1. Existing minimum Paseo versions still apply.

## 0.5.2 - 2026-11-28

### Changed

- Verified Mermaid with the Paseo 0.18 SDK and checked that its daemon serves the timeline and file panel bundle.

## 0.5.1 - 2026-11-24

### Fixed

- On clients with native Markdown, an assistant reply with a `ui` or `app` fence stays whole so GenUI can render it. When GenUI is absent, Paseo renders the Mermaid diagram and shows the other fence as code. User messages and older clients keep the existing Mermaid rendering.

## 0.5.0 - 2026-11-06

### Added

- Flowchart node shapes: cylinder `[( )]`, hexagon `{{ }}`, parallelogram `[/ /]` and `[\ \]`, trapezoid `[/ \]` and `[\ /]`, and double circle `((( )))`. Diagrams with them are drawn inline instead of going to Paseo. On Android, where React Native cannot skew a View, a diagram with a parallelogram or a trapezoid is rendered by Mermaid.
- Mermaid 11 shape objects, `id@{ shape: db, label: "Orders" }`, for the shape names that map to a shape the plugin draws (`cyl`, `hex`, `lean-r`, `trap-t`, `dbl-circ`, ...). An object with another key or shape name is not read.

### Changed

- On Paseo 0.13 and newer, a message with a mermaid block never leaves the plugin. A diagram the plugin does not draw in full is rendered by Mermaid through Paseo's Markdown, inside the plugin's message, and the message's other diagrams stay inline. A diagram that turns out to need Mermaid while it streams switches once. Paseo 0.11 and 0.12 keep leaving such messages to Paseo.
- On Paseo 0.13 and newer, a message that defines reference-style links or footnotes is kept whole and rendered by Paseo's Markdown, which also draws its diagrams. It used to go to Paseo.
- A diagram that goes to Mermaid has the shape objects the plugin reads written in bracket syntax first, `A@{ shape: db, label: "Orders" }` as `A[("Orders")]`, because Paseo's renderer refuses any source holding `@{`. That covers diagrams inside a message, messages kept whole for link definitions or footnotes, and the `.mmd` file tab. An object the plugin does not read (another shape name such as `cloud`, another key such as `img`, an object over several lines) stays as written and shows as code.
- A node written more than once takes the last label and shape given, as in Mermaid. It used to keep the first label.
- The README and the plugin directory listing say why diagrams show as code when Better Paseo's "Plugin markdown for replies" is on, and to turn it off.

## 0.4.3 - 2026-11-04

### Changed

- The README and the plugin directory listing link to the author's other Paseo plugins.

## 0.4.2 - 2026-11-01

### Changed

- The documents and the plugin directory listing say Paseo 0.11 or newer, as the manifest does, and name no newest release.

## 0.4.1 - 2026-10-27

### Changed

- Typechecked with TypeScript 7 and tested with Vitest 5. The plugin's code is the same as in 0.4.0.

## 0.4.0 - 2026-10-27

### Added

- On Paseo 0.13 and newer, `.mmd` and `.mermaid` files open in the file tab as a diagram, with the same toolbar, and redraw when the file changes on disk. A diagram the plugin does not draw in full is rendered there by Paseo.

### Changed

- A message with a diagram the plugin cannot draw in full is left to Paseo's own Mermaid renderer instead of being drawn with lines missing or shown as source. That covers other diagram types, subgraphs, `style` and `classDef` lines, `&` and `;` joining several nodes or statements on one line, sequence blocks such as `loop`, `%%{init}%%` directives anywhere on a line, and front matter. While a message streams, a line counts once its newline has arrived, so a half-typed line never hands the diagram over; a diagram that turns out to need Paseo switches renderer once. A finished message is judged on every line, even when its fence never closed.
- The flowchart parser refuses what it would draw wrong instead of drawing boxes with stray brackets in the label: cylinders, hexagons (drawn as diamonds until now), parallelograms, trapezoids, double circles, Markdown string labels, and several nodes on one line joined with `&` or `;`, quoted or not. Diagrams with them go to Paseo.
- On Paseo 0.13 and newer, the text around a diagram is rendered with Paseo's own Markdown, so links, tables and highlighted code look as they do in the rest of the chat. Paseo 0.11 and 0.12 keep the plugin's renderer. A message that defines reference-style links or footnotes is left to Paseo, since split around the diagram a definition would not reach its link.

### Fixed

- A sequence message from a participant to itself is drawn as a loop beside its lifeline with its label next to it. It used to collapse to a one-pixel line with its label hidden. The drawing widens when the label would run past the last column.

### Removed

- The "lines not drawn" note under a flowchart and the "Showing the source instead" notice: those diagrams now go to Paseo.

## 0.3.1 - 2026-10-27

### Changed

- Paseo 0.14 checked, including its betas: a 0.14 daemon loads the plugin, and the plugin typechecks and passes its tests against the 0.14 SDK. 0.14 changes only the server half of the SDK and leaves the client entries as they were, so this client-only plugin did not need changes.

## 0.3.0 - 2026-10-26

### Added

- A plugin icon, a small flowchart, which the Paseo plugin directory shows on the listing. The manifest declares it as `assets/icon.png`, and the package check fails when the tarball lacks the icon the manifest names.

### Changed

- Requires Paseo 0.11 or newer, on the daemon and in the app. Paseo 0.8 to 0.10 and the 0.11.0 betas refuse a manifest with an `icon` field. Those versions can stay on 0.2.4: `paseo plugin add dutchakdev/paseo-plugin-mermaid --ref v0.2.4`.

## 0.2.4 - 2026-10-22

### Changed

- The README opens with a PNG preview and a short summary, and its install section lists
  the plugin directory, npm and GitHub sources by Paseo version.

## 0.2.3 - 2026-10-22

### Changed

- Paseo 0.13 checked, including its betas: a 0.13 daemon loads the plugin, and the plugin typechecks and passes its tests against the 0.13 SDK. The plugin keeps importing UI from `@getpaseo/plugin/client/react-native`, which 0.13 deprecates in favor of `client/ui` but still serves; only the old path works on every supported app from 0.8.

## 0.2.2 - 2026-10-17

### Changed

- Paseo 0.12 checked, including its betas: a 0.12 daemon loads the plugin, and the plugin typechecks and passes its tests against the 0.12 SDK. The plugin itself did not need changes.

## 0.2.1 - 2026-10-15

### Changed

- The npm package includes `OVERVIEW.md`, which the Paseo plugin directory shows on the
  plugin's page.
- npm releases are published from GitHub Actions with provenance, so you can trace a
  package version to the commit and workflow that built it.

## 0.2.0 - 2026-09-21

### Added

- A toolbar above every diagram: zoom out, the zoom level, zoom in, fit to view, pop out
  and show code. Zoom follows Paseo's own diagram viewer: 100% is the fitted drawing, in
  steps of 1.25 between 25% and 400%.
- Pop out opens the diagram in a modal fitted to the window, with its own zoom.

### Changed

- Requires Paseo 0.8 or newer: the plugin loads from an `index.client.tsx` runtime entry
  and the manifest declares `requirements.paseo`. Paseo 0.9, 0.10 and 0.11 are supported;
  npm releases start with this version.

## 0.1.0 - 2026-08-27

### Added

- Mermaid flowcharts and sequence diagrams in agent messages are drawn in the timeline
  with React Native views, on desktop and mobile.
- A diagram is drawn while its fence is still streaming, from whatever has parsed so far.
- The drawing is fitted to the row and scrolls sideways once labels would become too
  small to read; edges that skip a layer get their own lane instead of crossing nodes.
