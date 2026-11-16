# Full website QA and bug-fix pass

Goal: review the whole Kisan Vault site, find every bug or error, fix it, and confirm the fix.

## What gets checked
1. **Error logs first**: build errors, browser errors and failed network requests from the preview.
2. **Every page, in all 5 languages (English, Telugu, Kannada, Tamil, Hindi), at desktop (1280px), tablet (927px) and phone (390px)**:
   Home, Listings, Listing detail, Offers Window, About, How it works, Services, Contact, Sign in, Reset password, and the signed-in pages: Dashboard, Profile, Post an ad, Favorites, Messages, Admin.
   For each: overlapping or cut-off text, words left in English, sideways scrolling, broken images, dead links/buttons, layout breaks, page titles.
3. **Main journeys end to end, with real input**:
   - Sign up, sign in, sign out, password reset request
   - Search (Buy / Rent) with category and location filters
   - Post an ad with several photos (limits, duplicate-photo rejection, cover photo)
   - Edit profile with the address dropdowns and save
   - Save favorites, send a message to a seller
   - Offers Window search
   - Admin: approve/reject ads, manage offers, view contact messages and newsletter list
   - Contact form and newsletter signup
4. **Code review**: unused or broken code, missing error/empty states, slow or repeated data loading, accessibility basics (labels, keyboard use, contrast).
5. **Security check**: run the security scan and the database linter; report findings (fix only those that are clear bugs, list the rest for your decision).
6. **Automated tests**: run the existing tests and add a test for any rule-related bug that gets fixed.

## How fixes are handled
- Every issue found is fixed in the same pass, then re-tested the same way it was found.
- Look and feel, wording and features stay as they are unless something is actually broken.
- Final report: list of issues found, what was fixed, and anything that needs your input.

## Needs from you
- To test signed-in and admin pages, I need to know which account to test as (there are several accounts). I will ask for approval when signing the preview in.

## Technical details
- Playwright scripts under /tmp/browser loop routes x languages x viewports, checking scrollWidth overflow, element overlap via bounding boxes, console/page errors, failed requests, and Latin-only text nodes in non-English modes.
- Signed-in runs use a minted session via `lovable auth-session --user <uuid>`.
- Server functions re-checked for auth middleware and admin `has_role` checks.
