# KisanVault Homepage – elevated version of the Figma reference

The Figma prototype sets the content and section order. The build improves on it with stronger visuals, clearer hierarchy, richer interactions and better mobile use. Content is sample data for now, with no login or database.

## Upgrades over the Figma

- **Bolder hero**: a large cinematic farm photo with a gradient overlay and oversized headline type. A glass-style search panel has Buy / Rent / Sell tabs, a category dropdown, location and search. Animated trust stats sit below (farmers, listings, villages, rating).
- **Category row**: larger tiles with icons and listing counts that lift on hover, replacing the plain dots.
- **Latest Posts**: polished cards with an image zoom on hover, Verified/New badges, a working save (heart) button, price with unit, location and posted time, and an outlined "View details" button. Filter chips actually filter the grid, and a "View all" link is added.
- **Promo strip**: a richer JCB offer card with a countdown-style "Offer ends" tag and a strong CTA.
- **Ecosystem section**: a bento-style grid instead of 6 equal tiles, with one large feature tile plus smaller tiles, icons, short descriptions and arrow links.
- **New "How it works"**: 3 steps (Post, Connect, Deal) to build trust. This is not in the Figma.
- **Voices from the Field**: a smooth carousel with star ratings, farmer photo, village and crop, plus auto-play and swipe on mobile.
- **CTA strip**: a full-width image band with large type and two buttons (Post a listing / Explore).
- **App download**: phone mockup with a subtle float animation, a QR code placeholder, and store badges.
- **Footer**: 4 columns (About, Marketplace, Company, Contact), newsletter input, social icons and language note (English / Hindi / Telugu).
- **Sticky header**: becomes solid on scroll, with a mobile slide-out menu.
- Subtle scroll-in animations throughout, kept light.

## Design direction

- A deep, earthy palette instead of flat bright green: forest green primary, fresh leaf-green highlight, warm harvest-gold accent and a soft cream background.
- Distinctive font pairing: a characterful display font for headlines and a clean readable sans for body text.
- Generous spacing, large rounded corners and soft layered shadows.
- Mobile-first: cards stack, the search panel stacks, and buttons are thumb-friendly.

## Images

Generated high-quality images: hero farmer in field at golden hour, tractors, farmhouse, wheat field, harvester, land plot, JCB, field band and phone-in-hand mockup, plus farmer portraits for testimonials.

## Technical details

- Replace the placeholder at `src/routes/index.tsx`; sections go in `src/components/home/`.
- Sample listings, categories and testimonials live in one local data file.
- Colour, gradient and shadow tokens go in `src/styles.css` (oklch); fonts are loaded via a link in `__root.tsx`.
- Embla carousel via the existing shadcn carousel pattern; filtering and saving are local state only.
- Unique title, description and og meta on the index route; replace the root's default "Lovable App" meta.
