# Dependency security status

Reviewed November 1, 2026. This records a dependency audit, not a blanket security certification. See [recurring maintenance](maintenance.md) for detection and remediation schedules.

## Dependency updates

The maintenance refresh updates the React/Radix dependencies within their existing major versions and upgrades the Astro, Storybook, Vite, Vitest, Wrangler and Happy DOM development toolchain. Happy DOM moves to 21.0.4 to fix its host code execution advisory. DayPicker moves to v10 after checking its removed deprecated APIs against our calendar and date-picker wrappers; consumers relying on deprecated v9 props must follow the [upstream migration guide](https://daypicker.dev/upgrading). Calendar day labels include the visible day text alongside the full date and selection context for voice control. The committed lockfile resolves all 19 Dependabot findings open at the start of the review, plus additional transitive findings from `pnpm audit`.

Two scoped overrides are necessary while parent dependencies retain vulnerable constraints:

- `monaco-editor>dompurify`: at least 3.4.17, replacing Monaco 0.57.0's exact 3.4.15 dependency. This addresses the template and shadow-root sanitization advisories in the catalog editor.
- `@joshwooding/vite-plugin-react-docgen-typescript>glob`: at least 14.0.2 (resolved to 14.0.3), bringing minimatch 11.0.3. This addresses glob and minimatch findings in Storybook's documentation tooling. The Storybook build exercises this integration after the major transitive upgrade.

Remove each override when its parent supports the fixed dependency. Keep source-viewer behavior and Storybook build checks in the validation path.

The earlier open `http-cache-semantics` finding is no longer present: Astro now resolves 4.3.0. Updated sanitize-html 2.18.1 also removes the unpatched deepmerge dependency from the installed tree.

`pnpm audit --audit-level low` reports **no known vulnerabilities** across the full locked dependency tree. No advisory exceptions, dismissed findings or severity filters were used to reach that result. New advisories can change the result at any time.

## Other security surfaces

GitHub Dependabot and secret scanning returned no open alerts on November 1. Secret scanning and push protection remain enabled. The first CodeQL analysis of main reported six high-severity findings in repository tooling: five filesystem races in the local catalog servers and one case-sensitive HTML script-tag matcher in the artifact dependency checker.

The follow-up uses one catalog server that reads metadata and content through the same open file handle, confines resolved assets to the catalog directory, and rejects paths and symlinks escaping that directory. Astro script dependency discovery uses an HTML parser for script elements and source attributes, including unusual closing-tag syntax, while scanning frontmatter separately. The parser is a development dependency and is not added to either public renderer package. Regression tests exercise served assets, directory indexes, malformed URLs, path/symlink escapes and hidden React imports. CodeQL results must confirm closure after the follow-up merges; no findings are dismissed or suppressed.

The CodeQL action init/analyze steps use the same updated revision. All Node setup steps request the latest matching version instead of relying on a cached minor version: a previous Node 22 CI failure selected 22.23.3 while Astro requires at least 22.23.4.

Daily GitHub audits detect newly published dependency advisories even without a code change. The T3 security task checks every six hours and attempts fixes at every severity; unavailable upstream fixes or failed verification remain explicit blockers rather than being silently dismissed.

## November 4 dependency review

The Storybook Astro 1.14.0 update passed the complete CI matrix and was merged in PR #25. The TypeScript 6.0.3 update requires the isolated React consumer to include Vite's client declarations for CSS side-effect imports; the consumer now uses the standard Vite environment declaration while retaining strict TypeScript checking and archive/export validation.

The TanStack Table 9 update keeps the existing v8 table adapter API through a compatibility dependency (`@tanstack/react-table-v8`). The same renderer also accepts v9 `useTable` instances, including tables with optional features omitted. Existing v8 behavior tests remain, and a v9 Storybook composition covers grouped headers, custom cells, sorting, selection, filtering and pagination. New integrations should use v9; the v8 dependency remains while the public v8 contract is supported.

Node type definitions are updated to 26.6.6 with the full Node 22/24 CI matrix retained. No newer runtime APIs are introduced by this update. Both public renderer packages keep their existing runtime engine requirements.

TypeScript 6 landed in PR #29, superseding Dependabot PR #26. The remaining batch includes the changes from Dependabot PRs #27 and #28, which can be closed as superseded after it merges. No vulnerability findings are suppressed.

## December 14 dependency remediation

The full development audit identified GHSA-3924-r96c-gp9w (minimatch),
GHSA-37g9-w4hg-h9qr (ws), and the css-what selector advisories
GHSA-9j36-46c5-8qff and related findings. The lockfile refresh selects patched
minimatch 11.0.13 and ws 8.23.2 where the parent ranges allow them.

Miniflare still pins ws 8.21.0, so `miniflare>ws` is temporarily overridden to
`^8.23.2`. SVGO and css-select still constrain css-what to version 7, so the
parser is temporarily overridden to `^8.1.0`. Version 8 is ESM-only; the
repository's supported Node 22/24 runtimes can load synchronous ESM from
CommonJS. The SVG dependency compatibility test exercises Astro's actual
SVGO path and escaped class selectors. Keep the renderer, Astro and Storybook
checks enabled, and remove these overrides when the parents adopt patched
versions themselves.

## December 28 dependency remediation

The audit reported seven advisories across thirteen dependency findings: six
domutils denial-of-service advisories and Hono's AWS Lambda Host-header
advisory. The candidate lockfile resolves domutils 4.1.2 and Hono 4.13.28.
Hono updates within Storybook Astro's existing dependency range.

SVGO's css-select dependency still constrains domutils to version 3, which has
no patched release. A scoped `css-select>domutils` override selects `^4.1.0`;
htmlparser2 already allows the patched version without an override. The SVG
dependency tests exercise Astro's actual CommonJS SVGO path with escaped,
parent, sibling and positional selectors. Remove the override when css-select
adopts a patched domutils range. Recheck both the local audit and GitHub alerts
after merging; findings on main remain open until the patched lockfile lands.
