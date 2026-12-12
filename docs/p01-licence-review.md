# P01 licence and redistribution engineering review

Evidence: actual CI run 48909421383 (head 9439ba4), artefact 16588321256, installed Linux x64 dependency inventory: 297 licence-group package records, 306 distinct package/version pairs, 12 SPDX licence families. Audit reports zero vulnerabilities. This is not legal certification or approval to distribute all dependencies. No website deployment occurs in P01.

| Licence | Records | Disposition |
|---|---:|---|
| MIT | 250 | Use with original copyright and licence notices retained |
| Apache-2.0 | 20 | Preserve licence, applicable NOTICE and modification notices |
| LGPL-3.0-or-later | 2 | Native libvips packages, build only; do not distribute binaries without separate LGPL assessment |
| BlueOak-1.0.0 | 2 | Preserve licence notice |
| Python-2.0 | 1 | Preserve licence and applicable attribution |
| MPL-2.0 | 1 | axe-core test dependency; if distributed later, meet source availability and notice obligations |
| CC-BY-4.0 | 1 | caniuse-lite tooling data; if redistributed, preserve attribution and licence/change information |
| BSD-2-Clause | 7 | Retain required notices |
| ISC | 9 | Retain copyright and permission notice |
| BSD-3-Clause | 2 | Retain notices; no endorsement |
| CC0-1.0 | 1 | Record provenance |
| 0BSD | 1 | Record provenance |

Direct client framework candidates Next.js 15.5.29, React 19.1.5 and React DOM 19.1.5 are MIT according to installed metadata. PostCSS 8.5.23 is MIT; Sharp 0.35.5 and TypeScript 5.9.3 are Apache-2.0; ESLint 9.39.1 MIT. Native libvips 1.3.4 packages are LGPL-3.0-or-later. axe-core 4.14.1 is MPL-2.0. caniuse-lite 1.0.30001832 is CC-BY-4.0.

Controls: collect actual packaged notices into static output; include Next bundled dependency notices where present; fail unreviewed licence IDs and absent direct runtime notices; record missing notices and stop native/test binary files entering static export. Inventory is installed Linux graph, not a complete proof of browser chunk provenance or other platform optional dependencies. Do not publish node_modules, server bundles or CI binaries. Before P02 public preview and production distribution, review actual browser chunks and all embedded notices, resolve relevant missing notices, audit redistribution and any changed dependencies; licence review repeats for new packages/assets/content. Public source visibility does not grant a separate open source licence to StudOp project code; Sponsor retains licence selection authority.

Primary references: https://opensource.org/license/mit ; https://www.mozilla.org/en-US/MPL/2.0/ ; https://www.gnu.org/licenses/lgpl-3.0.html ; https://www.apache.org/licenses/LICENSE-2.0 ; https://creativecommons.org/licenses/by/4.0/ .

P01 engineering inventory review performed; automated controls require fresh CI evidence. Final legal/redistribution approval is limited to the actual release artefact and remains gated, not implied.
