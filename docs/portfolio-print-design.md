# Portfolio print design

The shared layout uses upright sans-serif headings and JetBrains Mono labels. The font switch changes body text between Geist and JetBrains Mono. Navigation, typography and reduced motion are in `src/styles/globals.css`; page layouts live in `home.css`, `archive.css`, `blog-content.css` and `chat.css`.

`src/lib/palettes.ts` defines the dark and light colors for each palette. The first palette, Blueprint, is the default. The root document generates the CSS variables and restores the selected palette before first paint. Visit `/palettes` to compare or `/?palette=blueprint` to share a specific look. The picker stores the selection in this browser, independently of the light/dark setting. Use Shift+P to toggle the picker.

Both audience modes use `Hero`. The portraits in `public/images/` were processed from the existing founder and engineer photos. Hover feedback belongs to the orbital artwork; the photo, crop and orbit stay in place.

Domain Square (03) is the published AYSH logo in the header, footer and site icons. The starburst remains a decorative motif. `/logos` compares ten identity studies and remembers selections for this tab's gallery. A link such as `/?logo=7` previews another logo on the homepage without changing the published identity.

Home sections use the existing founder and work data, with native disclosures for receipts and roles. The two-column work history and compact writing link are styled in `home.css`. The home loader requests article metadata only. The contribution calendar reads validated daily totals through `src/lib/contributions.ts`, with a 15-minute server cache and a profile link during outages.

Project previews use native dialogs. The small WebP mockups in `public/images/work/` are optimized copies of existing project images, named by slug. Update the matching mockup when replacing a project screenshot.

Blog summaries share `PostLink` across featured, archive and related views. Optimized covers in `src/assets/blog/` are named by slug; new posts fall back to their frontmatter image URL. Article pages use the common site navigation, a reading progress line and responsive type controls. If the engagement services are down, comments offer email and likes stay hidden. Chat preserves the AI SDK transport and offers an email fallback when sending fails.
