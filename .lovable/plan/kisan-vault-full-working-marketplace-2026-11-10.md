# Kisan Vault: full working marketplace

Turn the homepage demo into a working marketplace where farmers can post, browse, search, save and contact sellers, using the same look as the homepage (Inter, green brand, trademark logo, language picker).

## Pages

```text
Public:      /  /about  /how-it-works  /services  /contact  /listings  /listings/:id
Login only:  /post-ad  /dashboard (My ads, Saved, Messages, Profile)
Admin:       /admin (approve/reject ads, manage categories, locations, languages, videos)
```

1. **Listings page**: grid of real ads with filters for Buy/Rent/Sell, category and sub-category, and Country, State, District, Nearest town, Village. Also price range, sort and pagination. The homepage search goes here with your choices already filled in. You must sign in to search, as you asked earlier.
2. **Ad detail page**: photo gallery, price (sale price or rent per day/hour/acre), specs, location, seller card, Call / WhatsApp / Send message buttons, Save, Share, and similar ads.
3. **Post free ad**: step-by-step form (type, category, details, price, location, up to 8 photos, contact). New ads wait for admin approval before going live.
4. **My dashboard**: my ads (edit, mark sold, delete), saved ads, messages with buyers and sellers, and profile (name, phone, village, preferred language).
5. **Admin panel**: approve or reject ads, and edit categories, locations, languages and testimonial videos. Categories and locations move into the database so you can manage them yourself.
6. **Info pages**: About, How it works, Services, and Contact (the form saves to the database so you can read the messages).
7. **Homepage**: "Latest listings" and category counts show real ads. All "Coming soon" pop-ups are switched to real pages; app-store links stay "Coming soon".
8. **Sign-in**: email and password stay; Google sign-in is added.

## Content to start with
About 12 sample ads (tractors, land, harvesters, crops) are added so the site isn't empty. The text on the About and Contact pages, phone numbers and addresses will be placeholders until you send the real details.

## Not included yet (tell me if needed)
- Phone OTP sign-in
- Payments or featured/paid ads
- Mobile app
- Translating ad content (site labels translate; what sellers type stays in their language)

## Technical details
- New tables: categories, subcategories, locations (one tree table with a level column), listings, listing_images, favorites, conversations, messages, contact_messages, user_roles (with an admin role and a has_role() check). All have row-level security and access grants. Published ads can be read by anyone; owners can see their own pending ads.
- Photos go in a public storage bucket, in a folder per user.
- Reads and writes go through server functions; admin and owner actions are protected with requireSupabaseAuth. Messages update in real time.
- Routes: listings.index, listings.$id, about, how-it-works, services, contact, and _authenticated/{post-ad, dashboard, admin}. Each page has its own title and description.
- Tests cover: approval required before an ad is public, only the owner can edit their ad, and only admins can approve.
- Built in phases in this order: data, browse/detail, post ad, dashboard/messages, admin, info pages. Each phase is checked in the browser before the next one starts.
