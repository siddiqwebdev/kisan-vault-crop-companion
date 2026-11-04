# KisanVault Homepage (from Figma prototype view)

Build the homepage as shown in the Figma prototype's first screen. Content is sample data for now, with no login or database. Small text that wasn't readable in the prototype will be filled in with sensible placeholder wording.

## Sections (top to bottom)

1. **Top bar**: KisanVault logo, location picker, nav links (Home, Buy, Sell, Services, About, Contact) and a sign-in button.
2. **Hero**: full-width farm photo with dark overlay, a tagline above "Find Everything for Your Farm", a subtitle, Buy/Rent toggle pills, a search bar with a green Search button, and a row of quick-stat chips below.
3. **Category row**: breadcrumb/location line, then round coloured icons (Tractors, Property, Land, Services, Crops, More).
4. **Latest Posts**: filter chips (category, price, location) and a 3-column grid of 8 listing cards. Each card has a photo, a tag, save/share icons, the price in rupees, title, location and details, and a green "View Full Details" button.
5. **Promo strip**: "JCB Monsoon Offer – 20% Off on All Equipment" on an orange/brown background with a JCB image and a CTA.
6. **Ecosystem section**: dark green background, "Your Complete Agricultural Ecosystem", 6 tiles alternating green and light (Buy & Sell, Rent Equipment, Services, Land, Finance, Training), and two buttons.
7. **Voices from the Field**: 3 testimonial cards (middle one highlighted in green), carousel arrows and dots.
8. **CTA strip**: "Ready to Transform Your Farming Experience?" over a field image with two buttons.
9. **App download**: "Introducing KisanVault – Grow Smarter, Securely", a short description, Google Play / App Store badges, and a phone mockup in a hand.
10. **Footer**: dark, with logo, a short about line, Quick Links and Contact columns.

## Design direction

- Fresh agricultural green as the main colour, warm yellow/orange accents, dark forest green for the dark sections, and a clean white body.
- Rounded cards, soft shadows, a friendly sans-serif font pair (not Inter).
- Works on mobile: the grid stacks to 1–2 columns and the nav collapses into a menu.

## Images

Generated farm images: hero farmer with tractor, tractors, farmhouse, wheat field, harvester, land plot, JCB, field CTA, and a phone-in-hand mockup.

## Technical details

- Replace the placeholder at `src/routes/index.tsx`; split sections into components under `src/components/home/`.
- Sample listings and testimonials live in one local data file.
- Colour tokens are defined in `src/styles.css` (oklch); the font is loaded via a link in `__root.tsx`.
- Unique title/description/og meta on the index route; fix the root's default "Lovable App" meta.
- Carousel and filter chips work on the page only (no backend).
