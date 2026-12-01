<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Homepage sections live in src/components/home/ with sample data in data.ts; language and testimonial data come from the Supabase backend (see language.functions.ts).
- The Kisan Vault logo is the trademark vector in src/components/home/BrandMark.tsx (interlocking green house outlines) plus live "KISAN VAULT™ / IT’S OURS" text in Logo; keep it vector for HD and as the site icon instead of raster logo art.
- Marketplace server logic lives in src/lib/market/*.functions.ts (public / user / admin); signed-in pages go under src/routes/_authenticated/. Why: keeps public reads, user-auth calls and admin checks separate.
- Admin functions must verify has_role server-side in every handler; never trust the UI's Admin link. Why: server functions are directly callable.
- Shared search controls resolve labels through LanguageProvider, with browser-safe search translation fallbacks after database overrides; keep taxonomy IDs/slugs unchanged so localization never changes filtering.
- Offers Window reads scheduled promotions and selected approved listings from public.offers; all offer writes verify admin role server-side. Why: visibility and management must remain consistent across direct calls and the homepage.
- Offer search requires an authenticated server function; promotion targeting uses taxonomy IDs and linked offers inherit current listing targeting. Why: keep filters consistent with listings and preserve the sign-in requirement.
- Direct listing-photo downloads are owner-scoped; shared photos use 15-minute signed URLs only after caller-scoped listing_images visibility and listing-owner folder checks. Why: preserve marketplace photos without exposing unrelated stored files.
- Listing uploads share photo limits and validation in market/photos.ts; the photo gallery handles thumbnails, swiping and full-size viewing. Why: keep multi-photo behavior consistent and reject repeated file content before upload.
- Pre-optimize the shared gallery dialog and query dependencies in Vite. Why: prevent late gallery discovery from changing React dependency generations during preview navigation.
- Contact messages and newsletter subscriptions use validated create-only public server functions with explicit insert fields; client INSERT grants are revoked. Why: prevent direct writes from bypassing validation while preserving public forms.
- Customer profile editing uses a dedicated form and shared validation; address IDs must follow the country/state/district/mandal/village hierarchy, with Mandal distinct from town. Why: prevent mislabeled address data and invalid parent selections.
- Search location is one device-remembered value (src/lib/market/saved-location.ts) set from the header picker and read by hero search and Offers Window. Why: users pick their area once instead of on every search.
- External Kisan Vault API calls run through server-only `src/lib/kisan-api/client.server.ts` (token-cached) and `/api/public/kisan-media` proxies `http://` uploads over HTTPS; published hosting requires a domain name in `KISAN_API_BASE_URL` (raw IP URLs fail with Cloudflare error 1003). Why: keeps API credentials off the client and prevents mixed-content blocks.
- API search facets use a short-cached `GetMastersByActivePosts` snapshot (Service, Sub_Service, City, Location for Buy/Rent plus Country/State/District masters) and derive active ancestors; never cache in-flight Promises at module scope, and never restrict posting/profile masters. Why: keeps search choices fast, avoids Cloudflare Worker cross-request promise errors and subrequest limits, and hides inactive categories, subcategories and locations.
- Saved API search locations use namespaced API IDs in the existing device store; legacy UUIDs resolve through parent-qualified names and Offers converts back to its own taxonomy (unmapped selections match nothing). Why: preserve one remembered location without mixing unrelated taxonomy identifiers.
- Render the shared search-location dialog in a body portal. Why: transformed homepage sections must not clip its controls on mobile.
