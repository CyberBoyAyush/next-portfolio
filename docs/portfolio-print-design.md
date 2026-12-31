# Portfolio print design

The shared layout uses upright sans-serif headings and JetBrains Mono labels. The font switch changes body text between Geist and JetBrains Mono. Navigation, typography and reduced motion are in `src/styles/globals.css`; page layouts live in `home.css`, `archive.css`, `blog-content.css` and `chat.css`.

`src/lib/palettes.ts` defines the dark and light colors for each palette. The first palette, Blueprint, is the default. The root document generates the CSS variables and restores the selected palette before first paint. Visit `/palettes` to compare or `/?palette=blueprint` to share a specific look. The picker stores the selection in this browser, independently of the light/dark setting. Use Shift+P to toggle the picker.

Both audience modes use `Hero`. The portraits in `public/images/` were processed from the existing founder and engineer photos. Hover feedback belongs to the orbital artwork; the photo, crop and orbit stay in place.

Domain Square (03) is the published AYSH logo in the header, footer and site icons. The starburst remains a decorative motif. `/logos` compares ten identity studies and remembers selections for this tab's gallery. A link such as `/?logo=7` previews another logo on the homepage without changing the published identity.

Home sections use the existing founder and work data, with native disclosures for receipts and roles. The two-column work history and compact writing link are styled in `home.css`. The home loader requests article metadata only. The contribution calendar reads validated daily totals through `src/lib/contributions.ts`, with a 15-minute server cache and a profile link during outages.

Project previews use native dialogs. Cards use the first entry in `screenshots` from `src/data/projects.ts` or fall back to `public/images/work/{slug}.webp`. The dialog and case study share the same gallery, with arrow keys and buttons to change slides. The case study links to the current full-size image.

For BucketBuddy, TuduAI and QuickBang, keep four 1440×900 WebPs per project, starting with the homepage. Use sample data for workspace captures. The absolute `image` URL points to a separate 1200×630 JPEG for social previews and structured data. When replacing any of these files, update its `?v=` value to the first 8–12 characters of its SHA-256 digest to refresh the 30-day image cache. Wait for the production rollout to finish before requesting new asset URLs, as the CDN can cache a 404 from the previous container. Use `updatedYear` for the latest refresh and keep `year` for the original release.

Blog summaries share `PostLink` across featured, archive and related views. Each article has its own illustration, colors and pattern within the shared ticket frame. Add the design to `scripts/blog-covers.py` and run `uv run scripts/blog-covers.py <slug>` after `pnpm install`. Upload the 1200×655 WebP from `src/assets/blog/` to UploadThing and set the post’s `imageUrl` to its public URL. The site and social previews use that URL directly.

Article pages use the common site navigation, a reading progress line and responsive type controls. If the engagement services are down, comments offer email and likes stay hidden. Chat preserves the AI SDK transport and offers an email fallback when sending fails.
