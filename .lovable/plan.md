# Sitewide QA and bug-fix pass (all 5 languages)

## Goal
Test every page in English, Telugu, Kannada, Tamil and Hindi on desktop, tablet and mobile, find every visible and functional bug, fix them, and re-test until clean.

## 1. Test every page
Public: Home, Listings, Listing detail, About, How it works, Services, Contact, Sign in, Reset password.
Signed-in: Search, Post ad (multi-photo), Dashboard, Favorites, Messages, Profile, Admin (moderation, offers, newsletter, content).

For each page, in each language, at 1280px, 924px and 390px, check:
- Overlapping, clipped or cut-off text, especially Telugu/Tamil/Kannada line height and long words in buttons, tabs, cards, menus and dropdowns
- English text left untranslated in the local language (labels, placeholders, buttons, empty states, errors, toasts, page titles)
- Sideways scrolling, broken layout, misaligned cards, hidden controls
- Links and buttons that go nowhere or show errors
- Forms: required fields, wrong-input messages, success messages
- Browser errors and failed requests

## 2. Test key flows end to end (signed in)
Sign up / sign in / sign out, password reset screen, search with filters, post an ad with several photos, edit/delete ad, favorite, send a message, update profile with address, offer search, admin approve/reject and publish an offer.

## 3. Fix
Fix every issue found: spacing and wrapping, missing translations (all five languages), broken links, form validation, errors in the code, plus anything else found. Re-run the same checks after fixing.

## 4. Report
A short list of what was found and fixed, plus anything that cannot be fixed without your input (for example real Mandal/village lists, social links, real contact details, or translations needing native-speaker review).

## Technical notes
- Playwright scripts loop over routes x languages x viewports, saving screenshots and detecting overflow (scrollWidth > clientWidth, element overlap via bounding boxes), untranslated English strings, console errors and failed network requests.
- Signed-in testing needs a session; if minting fails due to multiple accounts I will ask which account to use.
- Run existing tests and add tests for any rule-level bugs fixed; check build log is clean.
- Translations remain machine-generated and should be reviewed by native speakers.
