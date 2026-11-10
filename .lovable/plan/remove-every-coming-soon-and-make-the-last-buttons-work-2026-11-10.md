# Remove every "Coming soon" and make the last buttons work

Nearly every button already opens a real page. Only these footer and homepage items still show the "Coming soon" popup:

1. **App download section (Google Play / App Store):** remove the whole section from the homepage, as you asked.
2. **Newsletter "Join" box in the footer:** make it work. The visitor's email is saved and they see a "You're subscribed" message. Admins get a new "Subscribers" tab on the admin page that lists the saved emails.
3. **Social icons (Facebook, Instagram, YouTube, X):** each icon opens your page in a new tab. Paste the four links when you approve this plan. Any icon without a link is hidden, so nothing stays broken.
4. **Clean-up:** delete the "Coming soon" popup completely so it can never come back by accident.
5. **Check:** open every page and click every button in the header, homepage and footer to confirm none of them is a dead end.

## Technical details
- A new subscribers table: anyone can add an email (unique, validated), and only admins can read or delete it. Add a public server function to subscribe, plus admin functions to list and delete subscribers.
- Social links come from one settings list in a shared file. Icons with an empty link are not shown.
- Remove the `AppDownload` usage from the homepage, delete `ComingSoon.tsx`, and take its provider out of `__root.tsx`.
