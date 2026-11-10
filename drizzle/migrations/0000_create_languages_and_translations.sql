create table public.languages (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name_english text not null,
  name_native text not null,
  is_active boolean not null default true,
  sort_order int not null default 0
);

grant select on public.languages to anon;
grant select on public.languages to authenticated;
grant all on public.languages to service_role;

alter table public.languages enable row level security;

create policy "Anyone can read active languages"
on public.languages for select to anon, authenticated
using (is_active);

create table public.translations (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  language_code text not null references public.languages(code) on delete cascade,
  value text not null,
  unique (key, language_code)
);

grant select on public.translations to anon;
grant select on public.translations to authenticated;
grant all on public.translations to service_role;

alter table public.translations enable row level security;

create policy "Anyone can read translations"
on public.translations for select to anon, authenticated
using (true);

insert into public.languages (code, name_english, name_native, sort_order) values
  ('en', 'English', 'English', 1),
  ('te', 'Telugu', 'తెలుగు', 2),
  ('kn', 'Kannada', 'ಕನ್ನಡ', 3),
  ('ta', 'Tamil', 'தமிழ்', 4),
  ('hi', 'Hindi', 'हिन्दी', 5);

insert into public.translations (key, language_code, value)
select v.key, v.lang, v.value
from (values
  ('nav.buy','en','Buy'),('nav.buy','te','కొనండి'),('nav.buy','kn','ಖರೀದಿಸಿ'),('nav.buy','ta','வாங்க'),('nav.buy','hi','खरीदें'),
  ('nav.rent','en','Rent'),('nav.rent','te','అద్దె'),('nav.rent','kn','ಬಾಡಿಗೆ'),('nav.rent','ta','வாடகை'),('nav.rent','hi','किराया'),
  ('nav.sell','en','Sell'),('nav.sell','te','అమ్మండి'),('nav.sell','kn','ಮಾರಾಟ'),('nav.sell','ta','விற்க'),('nav.sell','hi','बेचें'),
  ('nav.services','en','Services'),('nav.services','te','సేవలు'),('nav.services','kn','ಸೇವೆಗಳು'),('nav.services','ta','சேவைகள்'),('nav.services','hi','सेवाएँ'),
  ('nav.about','en','About'),('nav.about','te','గురించి'),('nav.about','kn','ಬಗ್ಗೆ'),('nav.about','ta','பற்றி'),('nav.about','hi','हमारे बारे में'),
  ('nav.contact','en','Contact'),('nav.contact','te','సంప్రదించండి'),('nav.contact','kn','ಸಂಪರ್ಕಿಸಿ'),('nav.contact','ta','தொடர்பு'),('nav.contact','hi','संपर्क करें'),
  ('header.signin','en','Sign in'),('header.signin','te','సైన్ ఇన్'),('header.signin','kn','ಸೈನ್ ಇನ್'),('header.signin','ta','உள்நுழை'),('header.signin','hi','साइन इन'),
  ('header.postad','en','Post free ad'),('header.postad','te','ఉచిత ప్రకటన పోస్ట్ చేయండి'),('header.postad','kn','ಉಚಿತ ಜಾಹೀರಾತು ಹಾಕಿ'),('header.postad','ta','இலவச விளம்பரம் இடுங்கள்'),('header.postad','hi','मुफ़्त विज्ञापन डालें'),
  ('hero.badge','en','Built for India''s farmers'),('hero.badge','te','భారత రైతుల కోసం నిర్మించబడింది'),('hero.badge','kn','ಭಾರತದ ರೈತರಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ'),('hero.badge','ta','இந்திய விவசாயிகளுக்காக உருவாக்கப்பட்டது'),('hero.badge','hi','भारत के किसानों के लिए बनाया गया'),
  ('hero.title','en','Everything your farm needs, in one place.'),('hero.title','te','మీ వ్యవసాయానికి కావాల్సినవన్నీ, ఒకే చోట.'),('hero.title','kn','ನಿಮ್ಮ ಕೃಷಿಗೆ ಬೇಕಾದದ್ದೆಲ್ಲ, ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ.'),('hero.title','ta','உங்கள் விவசாயத்திற்கு தேவையான அனைத்தும், ஒரே இடத்தில்.'),('hero.title','hi','आपके खेत की हर ज़रूरत, एक ही जगह।'),
  ('hero.subtitle','en','Buy, rent and sell tractors, land, crops and services directly with verified farmers near you.'),('hero.subtitle','te','మీ సమీపంలోని ధృవీకరించబడిన రైతులతో నేరుగా ట్రాక్టర్లు, భూమి, పంటలు మరియు సేవలను కొనండి, అద్దెకు తీసుకోండి మరియు అమ్మండి.'),('hero.subtitle','kn','ನಿಮ್ಮ ಹತ್ತಿರದ ಪರಿಶೀಲಿತ ರೈತರೊಂದಿಗೆ ನೇರವಾಗಿ ಟ್ರ್ಯಾಕ್ಟರ್, ಭೂಮಿ, ಬೆಳೆ ಮತ್ತು ಸೇವೆಗಳನ್ನು ಖರೀದಿಸಿ, ಬಾಡಿಗೆಗೆ ಪಡೆಯಿರಿ ಮತ್ತು ಮಾರಾಟ ಮಾಡಿ.'),('hero.subtitle','ta','உங்கள் அருகிலுள்ள சரிபார்க்கப்பட்ட விவசாயிகளுடன் நேரடியாக டிராக்டர்கள், நிலம், பயிர்கள் மற்றும் சேவைகளை வாங்கி, வாடகைக்கு எடுத்து விற்றிடுங்கள்.'),('hero.subtitle','hi','अपने आस-पास के सत्यापित किसानों से सीधे ट्रैक्टर, ज़मीन, फ़सल और सेवाएँ खरीदें, किराए पर लें और बेचें।'),
  ('search.category','en','Category'),('search.category','te','వర్గం'),('search.category','kn','ವರ್ಗ'),('search.category','ta','வகை'),('search.category','hi','श्रेणी'),
  ('search.subcategory','en','Sub category'),('search.subcategory','te','ఉప వర్గం'),('search.subcategory','kn','ಉಪವರ್ಗ'),('search.subcategory','ta','துணை வகை'),('search.subcategory','hi','उप-श्रेणी'),
  ('search.keyword','en','Keyword'),('search.keyword','te','కీవర్డ్'),('search.keyword','kn','ಕೀವರ್ಡ್'),('search.keyword','ta','முக்கிய வார்த்தை'),('search.keyword','hi','कीवर्ड'),
  ('search.country','en','Country'),('search.country','te','దేశం'),('search.country','kn','ದೇಶ'),('search.country','ta','நாடு'),('search.country','hi','देश'),
  ('search.state','en','State'),('search.state','te','రాష్ట్రం'),('search.state','kn','ರಾಜ್ಯ'),('search.state','ta','மாநிலம்'),('search.state','hi','राज्य'),
  ('search.district','en','District'),('search.district','te','జిల్లా'),('search.district','kn','ಜಿಲ್ಲೆ'),('search.district','ta','மாவட்டம்'),('search.district','hi','ज़िला'),
  ('search.town','en','Nearest town'),('search.town','te','సమీప పట్టణం'),('search.town','kn','ಹತ್ತಿರದ ಪಟ್ಟಣ'),('search.town','ta','அருகிலுள்ள நகரம்'),('search.town','hi','नज़दीकी शहर'),
  ('search.village','en','Village'),('search.village','te','గ్రామం'),('search.village','kn','ಗ್ರಾಮ'),('search.village','ta','கிராமம்'),('search.village','hi','गाँव'),
  ('search.cta','en','Search'),('search.cta','te','వెతకండి'),('search.cta','kn','ಹುಡುಕಿ'),('search.cta','ta','தேடு'),('search.cta','hi','खोजें'),
  ('stats.farmers','en','Farmers'),('stats.farmers','te','రైతులు'),('stats.farmers','kn','ರೈತರು'),('stats.farmers','ta','விவசாயிகள்'),('stats.farmers','hi','किसान'),
  ('stats.listings','en','Live listings'),('stats.listings','te','ప్రత్యక్ష ప్రకటనలు'),('stats.listings','kn','ಲೈವ್ ಪಟ್ಟಿಗಳು'),('stats.listings','ta','நேரடி விளம்பரங்கள்'),('stats.listings','hi','लाइव विज्ञापन'),
  ('stats.villages','en','Villages'),('stats.villages','te','గ్రామాలు'),('stats.villages','kn','ಗ್ರಾಮಗಳು'),('stats.villages','ta','கிராமங்கள்'),('stats.villages','hi','गाँव'),
  ('stats.rating','en','App rating'),('stats.rating','te','యాప్ రేటింగ్'),('stats.rating','kn','ಆ್ಯప್ ರೇಟಿಂಗ್'),('stats.rating','ta','ஆப் மதிப்பீடு'),('stats.rating','hi','ऐप रेटिंग'),
  ('cat.eyebrow','en','Browse by category'),('cat.eyebrow','te','వర్గం వారీగా చూడండి'),('cat.eyebrow','kn','ವರ್ಗವಾರು ಬ್ರೌಸ್ ಮಾಡಿ'),('cat.eyebrow','ta','வகை வாரியாக உலாவுக'),('cat.eyebrow','hi','श्रेणी अनुसार देखें'),
  ('cat.heading','en','What does your farm need?'),('cat.heading','te','మీ వ్యవసాయానికి ఏమి కావాలి?'),('cat.heading','kn','ನಿಮ್ಮ ಕೃಷಿಗೆ ಏನು ಬೇಕು?'),('cat.heading','ta','உங்கள் விவசாயத்திற்கு என்ன தேவை?'),('cat.heading','hi','आपके खेत को क्या चाहिए?'),
  ('cat.explore','en','Explore everything'),('cat.explore','te','అన్నీ చూడండి'),('cat.explore','kn','ಎಲ್ಲವನ್ನೂ ನೋಡಿ'),('cat.explore','ta','அனைத்தையும் பார்க்க'),('cat.explore','hi','सब कुछ देखें'),
  ('cat.equipment','en','Equipment'),('cat.equipment','te','పరికరాలు'),('cat.equipment','kn','ಉಪಕರಣಗಳು'),('cat.equipment','ta','உபகரணங்கள்'),('cat.equipment','hi','उपकरण'),
  ('cat.property','en','Property'),('cat.property','te','ఆస్తి'),('cat.property','kn','ಆಸ್ತಿ'),('cat.property','ta','சொத்து'),('cat.property','hi','संपत्ति'),
  ('cat.land','en','Land'),('cat.land','te','భూమి'),('cat.land','kn','ಭೂಮಿ'),('cat.land','ta','நிலம்'),('cat.land','hi','ज़मीन'),
  ('cat.crops','en','Crops'),('cat.crops','te','పంటలు'),('cat.crops','kn','ಬೆಳೆಗಳು'),('cat.crops','ta','பயிர்கள்'),('cat.crops','hi','फ़सलें'),
  ('cat.services','en','Services'),('cat.services','te','సేవలు'),('cat.services','kn','ಸೇವೆಗಳು'),('cat.services','ta','சேவைகள்'),('cat.services','hi','सेवाएँ'),
  ('cat.more','en','More'),('cat.more','te','మరిన్ని'),('cat.more','kn','ಇನ್ನಷ್ಟು'),('cat.more','ta','மேலும்'),('cat.more','hi','और भी'),
  ('cat.listings','en','listings'),('cat.listings','te','ప్రకటనలు'),('cat.listings','kn','ಪಟ್ಟಿಗಳು'),('cat.listings','ta','விளம்பரங்கள்'),('cat.listings','hi','विज्ञापन'),
  ('list.eyebrow','en','Fresh today'),('list.eyebrow','te','ఈరోజు తాజాగా'),('list.eyebrow','kn','ಇಂದು ಹೊಸದಾಗಿ'),('list.eyebrow','ta','இன்று புதிதாக'),('list.eyebrow','hi','आज नया'),
  ('list.heading','en','Latest near you'),('list.heading','te','మీ సమీపంలో తాజావి'),('list.heading','kn','ನಿಮ್ಮ ಹತ್ತಿರದ ಇತ್ತೀಚಿನವು'),('list.heading','ta','உங்கள் அருகில் புதியவை'),('list.heading','hi','आपके पास नई पोस्टिंग'),
  ('list.viewall','en','View all listings'),('list.viewall','te','అన్ని ప్రకటనలు చూడండి'),('list.viewall','kn','ಎಲ್ಲಾ ಪಟ್ಟಿಗಳನ್ನು ನೋಡಿ'),('list.viewall','ta','அனைத்து விளம்பரங்களையும் பார்க்க'),('list.viewall','hi','सभी विज्ञापन देखें'),
  ('list.all','en','All'),('list.all','te','అన్నీ'),('list.all','kn','ಎಲ್ಲಾ'),('list.all','ta','அனைத்தும்'),('list.all','hi','सभी'),
  ('list.details','en','View details'),('list.details','te','వివరాలు చూడండి'),('list.details','kn','ವಿವರಗಳನ್ನು ನೋಡಿ'),('list.details','ta','விவரங்களைப் பார்க்க'),('list.details','hi','विवरण देखें'),
  ('promo.ends','en','Offer ends in 6 days'),('promo.ends','te','ఆఫర్ 6 రోజుల్లో ముగుస్తుంది'),('promo.ends','kn','ಆಫರ್ 6 ದಿನಗಳಲ್ಲಿ ಮುಗಿಯುತ್ತದೆ'),('promo.ends','ta','சலுகை 6 நாட்களில் முடிகிறது'),('promo.ends','hi','ऑफ़र 6 दिनों में समाप्त'),
  ('promo.title','en','JCB Monsoon Offer'),('promo.title','te','JCB వర్షాకాల ఆఫర్'),('promo.title','kn','JCB ಮಾನ್ಸೂನ್ ಆಫರ್'),('promo.title','ta','JCB பருவமழை சலுகை'),('promo.title','hi','JCB मानसून ऑफ़र'),
  ('promo.desc','en','Flat 20% off on all earth-moving equipment rentals this season.'),('promo.desc','te','ఈ సీజన్‌లో అన్ని భూమి తవ్వకం పరికరాల అద్దెలపై ఫ్లాట్ 20% తగ్గింపు.'),('promo.desc','kn','ಈ ಋತುವಿನಲ್ಲಿ ಎಲ್ಲಾ ಮಣ್ಣು ತೋಡುವ ಉಪಕರಣಗಳ ಬಾಡಿಗೆಯಲ್ಲಿ ಫ್ಲಾಟ್ 20% ರಿಯಾಯಿತಿ.'),('promo.desc','ta','இந்த பருவத்தில் அனைத்து மண் அகழ்வு உபகரண வாடகைகளிலும் 20% தள்ளுபடி.'),('promo.desc','hi','इस सीज़न सभी मिट्टी-खुदाई उपकरणों के किराए पर सीधी 20% छूट।'),
  ('promo.claim','en','Claim offer'),('promo.claim','te','ఆఫర్ పొందండి'),('promo.claim','kn','ಆಫರ್ ಪಡೆಯಿರಿ'),('promo.claim','ta','சலுகையைப் பெறுக'),('promo.claim','hi','ऑफ़र पाएँ'),
  ('eco.eyebrow','en','One platform. Every possibility.'),('eco.eyebrow','te','ఒకే వేదిక. ప్రతీ అవకాశం.'),('eco.eyebrow','kn','ಒಂದೇ ವೇದಿಕೆ. ಪ್ರತಿಯೊಂದು ಅವಕಾಶ.'),('eco.eyebrow','ta','ஒரே தளம். ஒவ்வொரு வாய்ப்பும்.'),('eco.eyebrow','hi','एक मंच। हर संभावना।'),
  ('eco.heading','en','Your complete agricultural ecosystem'),('eco.heading','te','మీ సంపూర్ణ వ్యవసాయ పరిసర వ్యవస్థ'),('eco.heading','kn','ನಿಮ್ಮ ಸಂಪೂರ್ಣ ಕೃಷಿ ಪರಿಸರ ವ್ಯವಸ್ಥೆ'),('eco.heading','ta','உங்கள் முழுமையான விவசாய சூழல் அமைப்பு'),('eco.heading','hi','आपका संपूर्ण कृषि पारिस्थितिकी तंत्र'),
  ('eco.side','en','From your first seed to your next harvest. Everything your farm needs, together.'),('eco.side','te','మీ మొదటి విత్తనం నుండి మీ తదుపరి పంట వరకు. మీ వ్యవసాయానికి కావాల్సినవన్నీ కలిసి.'),('eco.side','kn','ನಿಮ್ಮ ಮೊದಲ ಬೀಜದಿಂದ ನಿಮ್ಮ ಮುಂದಿನ ಸುಗ್ಗಿಯವರೆಗೆ. ನಿಮ್ಮ ಕೃಷಿಗೆ ಬೇಕಾದದ್ದೆಲ್ಲ ಒಂದೇಚೊಟ್ಟే.'),('eco.side','ta','உங்கள் முதல் விதை முதல் அடுத்த அறுவடை வரை. உங்கள் விவசாயத்திற்கு தேவையான அனைத்தும் ஒன்றாக.'),('eco.side','hi','आपके पहले बीज से अगली फ़सल तक। आपके खेत की हर ज़रूरत, एक साथ।'),
  ('eco.marketplace','en','The marketplace'),('eco.marketplace','te','మార్కెట్‌ప్లేస్'),('eco.marketplace','kn','ಮಾರುಕಟ್ಟೆ'),('eco.marketplace','ta','சந்தை'),('eco.marketplace','hi','बाज़ार'),
  ('eco.buysell','en','Buy & sell produce'),('eco.buysell','te','పంటలు కొనండి & అమ్మండి'),('eco.buysell','kn','ಬೆಳೆಗಳನ್ನು ಖರೀದಿಸಿ ಮತ್ತು ಮಾರಾಟ ಮಾಡಿ'),('eco.buysell','ta','பயிர்களை வாங்கி விற்கவும்'),('eco.buysell','hi','फ़सलें खरीदें और बेचें'),
  ('eco.buyselldesc','en','Sell crops straight to buyers at fair prices. No commission traps.'),('eco.buyselldesc','te','సరసమైన ధరలకు నేరుగా కొనుగోలుదారులకు పంటలను అమ్మండి. కమీషన్ ఉచ్చులు లేవు.'),('eco.buyselldesc','kn','ಸರಿಯಾದ ಬೆಲೆಗೆ ನೇರವಾಗಿ ಖರೀದಿದಾರರಿಗೆ ಬೆಳೆಗಳನ್ನು ಮಾರಾಟ ಮಾಡಿ. ಕಮಿಷನ್ ಬಲೆಗಳಿಲ್ಲ.'),('eco.buyselldesc','ta','நியாயமான விலைக்கு நேரடியாக வாங்குபவர்களுக்கு பயிர்களை விற்கவும். கமிஷன் சிக்கல்கள் இல்லை.'),('eco.buyselldesc','hi','सही दाम पर सीधे खरीदारों को फ़सल बेचें। कोई कमीशन के जाल नहीं।'),
  ('eco.explore','en','Explore marketplace'),('eco.explore','te','మార్కెట్‌ప్లేస్ చూడండి'),('eco.explore','kn','ಮಾರುಕಟ್ಟೆ ನೋಡಿ'),('eco.explore','ta','சந்தையை ஆராயுங்கள்'),('eco.explore','hi','बाज़ार देखें'),
  ('eco.rent','en','Rent equipment'),('eco.rent','te','పరికరాలు అద్దెకు'),('eco.rent','kn','ಉಪಕರಣಗಳು ಬಾಡಿಗೆಗೆ'),('eco.rent','ta','உபகரணங்கள் வாடகைக்கு'),('eco.rent','hi','उपकरण किराए पर'),
  ('eco.rentdesc','en','Tractors, harvesters and JCBs by the hour or day.'),('eco.rentdesc','te','ట్రాక్టర్లు, హార్వెస్టర్లు మరియు JCBలు గంట లేదా రోజు వారీగా.'),('eco.rentdesc','kn','ಗಂಟೆ ಅಥವಾ ದಿನದ ಹಂತದಲ್ಲಿ ಟ್ರ್ಯಾಕ్టರ್, ಹಾರ್ವೆಸ್ಟರ್ ಮತ್ತು JCB.'),('eco.rentdesc','ta','மணி அல்லது நாள் வாரியாக டிராக்டர், அறுவடை இயந்திரம் மற்றும் JCB.'),('eco.rentdesc','hi','घंटे या दिन के हिसाब से ट्रैक्टर, हार्वेस्टर और JCB।'),
  ('eco.services','en','Farm services'),('eco.services','te','వ్యవసాయ సేవలు'),('eco.services','kn','ಕೃಷಿ ಸೇವೆಗಳು'),('eco.services','ta','விவசாய சேவைகள்'),('eco.services','hi','कृषि सेवाएँ'),
  ('eco.servicesdesc','en','Spraying, ploughing, borewell and more.'),('eco.servicesdesc','te','స్ప్రేయింగ్, దున్నడం, బోరుబావి మరియు మరిన్ని.'),('eco.servicesdesc','kn','ಸಿಂಪಡಣೆ, ಉಳುಮೆ, ಬೋರ್ವೆಲ್ ಮತ್ತು ಇನ್ನಷ್ಟು.'),('eco.servicesdesc','ta','தெளிப்பு, உழவு, ஆழ்துளை கிணறு மற்றும் பல.'),('eco.servicesdesc','hi','छिड़काव, जुताई, बोरवेल और बहुत कुछ।'),
  ('eco.land','en','Land & lease'),('eco.land','te','భూమి & లీజ్'),('eco.land','kn','ಭೂಮಿ ಮತ್ತು ಗುತ್ತಿಗೆ'),('eco.land','ta','நிலம் & குத்தகை'),('eco.land','hi','ज़मीन और पट्टा'),
  ('eco.landdesc','en','Verified titles and transparent lease terms.'),('eco.landdesc','te','ధృవీకరించబడిన టైటిళ్లు మరియు పారదర్శక లీజ్ నిబంధనలు.'),('eco.landdesc','kn','ಪರಿಶీಲಿತ ಹಕ್ಕುಪತ್ರಗಳು ಮತ್ತು ಪಾರದರ್ಶಕ ಗುತ್ತಿಗೆ ಷರತ್ತುಗಳು.'),('eco.landdesc','ta','சரிபார்க்கப்பட்ட உரிமைகள் மற்றும் வெளிப்படையான குத்தகை விதிகள்.'),('eco.landdesc','hi','सत्यापित दस्तावेज़ और पारदर्शी पट्टा शर्तें।'),
  ('eco.loans','en','Loans & insurance'),('eco.loans','te','రుణాలు & బీమా'),('eco.loans','kn','ಸಾಲ ಮತ್ತು ವಿಮೆ'),('eco.loans','ta','கடன் & காப்பீடு'),('eco.loans','hi','ऋण और बीमा'),
  ('eco.loansdesc','en','Compare Kisan credit and crop cover.'),('eco.loansdesc','te','కిసాన్ క్రెడిట్ మరియు పంట బీమాను పోల్చండి.'),('eco.loansdesc','kn','ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಮತ್ತು ಬೆಳೆ ವಿಮೆಯನ್ನು ಹೋಲಿಸಿ.'),('eco.loansdesc','ta','கிசான் கடன் மற்றும் பயிர் காப்பீட்டை ஒப்பிடுக.'),('eco.loansdesc','hi','किसान क्रेडिट और फ़सल बीमा की तुलना करें।'),
  ('eco.learn','en','Learn & grow'),('eco.learn','te','నేర్చుకోండి & ఎదగండి'),('eco.learn','kn','ಕಲಿಯಿರಿ ಮತ್ತು ಬೆಳೆಯಿರಿ'),('eco.learn','ta','கற்று வளருங்கள்'),('eco.learn','hi','सीखें और बढ़ें'),
  ('eco.learndesc','en','Expert tips in your own language.'),('eco.learndesc','te','మీ స్వంత భాషలో నిపుణుల చిట్కాలు.'),('eco.learndesc','kn','ನಿಮ್ಮ ಸ್ವಂತ ಭಾಷೆಯಲ್ಲಿ ತಜ್ಞರ ಸಲಹೆಗಳು.'),('eco.learndesc','ta','உங்கள் சொந்த மொழியில் நிபுணர் குறிப்புகள்.'),('eco.learndesc','hi','अपनी भाषा में विशेषज्ञ सुझाव।'),
  ('eco.learntag','en','Better knowledge. Better harvests.'),('eco.learntag','te','మంచి జ్ఞానం. మంచి పంట.'),('eco.learntag','kn','ಉತ್ತಮ ಜ್ಞಾನ. ಉತ್ತಮ ಸುಗ್ಗಿ.'),('eco.learntag','ta','சிறந்த அறிவு. சிறந்த அறுவடை.'),('eco.learntag','hi','बेहतर ज्ञान। बेहतर फ़सल।'),
  ('how.eyebrow','en','Simple by design'),('how.eyebrow','te','సరళంగా రూపకల్పన'),('how.eyebrow','kn','ಸರಳವಾಗಿ ವಿನ್ಯಾಸ'),('how.eyebrow','ta','எளிமையான வடிவமைப்பு'),('how.eyebrow','hi','सरल डिज़ाइन'),
  ('how.heading','en','How KisanVault works'),('how.heading','te','కిసాన్‌వాల్ట్ ఎలా పనిచేస్తుంది'),('how.heading','kn','ಕಿಸಾನ್‌ವಾಲ್ಟ್ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ'),('how.heading','ta','கிசான்வால்ட் எப்படி செயல்படுகிறது'),('how.heading','hi','किसानवॉल्ट कैसे काम करता है'),
  ('how.step1','en','Post in 60 seconds'),('how.step1','te','60 సెకన్లలో పోస్ట్ చేయండి'),('how.step1','kn','60 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಪೋಸ್ಟ್ ಮಾಡಿ'),('how.step1','ta','60 வினாடிகளில் பதிவிடுங்கள்'),('how.step1','hi','60 सेकंड में पोस्ट करें'),
  ('how.step1desc','en','Snap a photo, set your price and go live. It''s free.'),('how.step1desc','te','ఫోటో తీసి, ధర నిర్ణయించి లైవ్ అవ్వండి. ఇది ఉచితం.'),('how.step1desc','kn','ಫೋಟೋ ತೆಗೆಯಿರಿ, ಬೆಲೆ ನಿಗದಿಪಡಿಸಿ ಲೈವ್ ಆಗಿ. ಇದು ಉಚಿತ.'),('how.step1desc','ta','புகைப்படம் எடுத்து, விலை நிர்ணயித்து நேரடியாகுங்கள். இது இலவசம்.'),('how.step1desc','hi','फोटो लें, दाम तय करें और लाइव हों। यह मुफ़्त है।'),
  ('how.step2','en','Connect directly'),('how.step2','te','నేరుగా కనెక్ట్ అవ్వండి'),('how.step2','kn','ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ'),('how.step2','ta','நேரடியாக இணையுங்கள்'),('how.step2','hi','सीधे जुड़ें'),
  ('how.step2desc','en','Chat or call verified buyers and sellers near you.'),('how.step2desc','te','మీ సమీపంలోని ధృవీకరించబడిన కొనుగోలుదారులు మరియు అమ్మకందారులతో చాట్ లేదా కాల్ చేయండి.'),('how.step2desc','kn','ನಿಮ್ಮ ಹತ್ತಿರದ ಪರಿಶೀಲಿತ ಖರೀದಿದಾರರು ಮತ್ತು ಮಾರಾಟಗಾರರೊಂದಿಗೆ ಚಾಟ್ ಅಥವಾ ಕರೆ ಮಾಡಿ.'),('how.step2desc','ta','அருகிலுள்ள சரிபார்க்கப்பட்ட வாங்குபவர்கள் மற்றும் விற்பனையாளர்களுடன் அரட்டை அல்லது அழைப்பு.'),('how.step2desc','hi','पास के सत्यापित खरीदारों और विक्रेताओं से चैट या कॉल करें।'),
  ('how.step3','en','Close the deal'),('how.step3','te','ఒప్పందం కుదుర్చుకోండి'),('how.step3','kn','ಒಪ್ಪಂದ ಮಾಡಿಕೊಳ್ಳಿ'),('how.step3','ta','ஒப்பந்தம் செய்யுங்கள்'),('how.step3','hi','सौदा पक्का करें'),
  ('how.step3desc','en','Meet, inspect and agree on your own terms.'),('how.step3desc','te','కలవండి, తనిఖీ చేసి మీ స్వంత నిబంధనలపై అంగీకరించండి.'),('how.step3desc','kn','ಭೇಟಿಯಾಗಿ, ಪರಿಶೀಲಿಸಿ ಮತ್ತು ನಿಮ್ಮ ಸ್ವಂತ ಷರತ್ತುಗಳಲ್ಲಿ ಒಪ್ಪಿಗೆ ಸೂಚಿಸಿ.'),('how.step3desc','ta','சந்தித்து, பரிசோதித்து உங்கள் சொந்த விதிகளில் ஒப்புக்கொள்ளுங்கள்.'),('how.step3desc','hi','मिलें, जाँचें और अपनी शर्तों पर सहमत हों।'),
  ('testi.eyebrow','en','Real stories'),('testi.eyebrow','te','నిజమైన కథలు'),('testi.eyebrow','kn','ನಿಜವಾದ ಕಥೆಗಳು'),('testi.eyebrow','ta','உண்மைக் கதைகள்'),('testi.eyebrow','hi','सच्ची कहानियाँ'),
  ('testi.heading','en','Voices from the field'),('testi.heading','te','పొలం నుండి గళాలు'),('testi.heading','kn','ಹೊಲದಿಂದ ಧ್ವನಿಗಳು'),('testi.heading','ta','வயலிலிருந்து குரல்கள்'),('testi.heading','hi','खेतों से आवाज़ें'),
  ('cta.heading','en','Ready to transform your farming?'),('cta.heading','te','మీ వ్యవసాయాన్ని మార్చడానికి సిద్ధంగా ఉన్నారా?'),('cta.heading','kn','ನಿಮ್ಮ ಕೃಷಿಯನ್ನು ಬದಲಾಯಿಸಲು ಸಿದ್ಧರಿದ್ದೀರಾ?'),('cta.heading','ta','உங்கள் விவசாயத்தை மாற்ற தயாரா?'),('cta.heading','hi','अपनी खेती बदलने को तैयार हैं?'),
  ('cta.sub','en','Join lakhs of farmers already growing smarter with KisanVault.'),('cta.sub','te','కిసాన్‌వాల్ట్‌తో తెలివిగా వ్యవసాయం చేస్తున్న లక్షలాది రైతులతో చేరండి.'),('cta.sub','kn','ಕಿಸಾನ್‌ವಾಲ್ಟ್‌ನೊಂದಿಗೆ ಚತುರವಾಗಿ ಬೆಳೆಯುತ್ತಿರುವ ಲಕ್ಷಾಂತರ ರೈತರನ್ನು ಸೇರಿ.'),('cta.sub','ta','கிசான்வால்ட்டுடன் புத்திசாலித்தனமாக வளரும் லட்சக்கணக்கான விவசாயிகளுடன் இணையுங்கள்.'),('cta.sub','hi','किसानवॉल्ट के साथ समझदारी से खेती कर रहे लाखों किसानों से जुड़ें।'),
  ('cta.post','en','Post a listing'),('cta.post','te','ప్రకటన పోస్ట్ చేయండి'),('cta.post','kn','ಪಟ್ಟಿ ಪೋಸ್ಟ್ ಮಾಡಿ'),('cta.post','ta','விளம்பரம் பதிவிடுக'),('cta.post','hi','विज्ञापन डालें'),
  ('app.eyebrow','en','Now on mobile'),('app.eyebrow','te','ఇప్పుడు మొబైల్‌లో'),('app.eyebrow','kn','ಈಗ ಮೊಬೈಲ್‌ನಲ್ಲಿ'),('app.eyebrow','ta','இப்போது மொபைலில்'),('app.eyebrow','hi','अब मोबाइल पर'),
  ('app.heading','en','Grow smarter, securely — from your pocket.'),('app.heading','te','మీ జేబు నుండి తెలివిగా, భద్రంగా వ్యవసాయం చేయండి.'),('app.heading','kn','ನಿಮ್ಮ ಜೇಬಿನಿಂದ ಚತುರವಾಗಿ, ಸುರಕ్షಿತವಾಗಿ ಬೆಳೆಯಿರಿ.'),('app.heading','ta','உங்கள் பாக்கெட்டிலிருந்து புத்திசாலித்தனமாக, பாதுகாப்பாக வளருங்கள்.'),('app.heading','hi','अपनी जेब से समझदारी और सुरक्षित खेती करें।'),
  ('app.desc','en','Instant alerts for new listings, chat with buyers, and mandi prices in your own language.'),('app.desc','te','కొత్త ప్రకటనల కోసం తక్షణ హెచ్చరికలు, కొనుగోలుదారులతో చాట్, మరియు మీ స్వంత భాషలో మండీ ధరలు.'),('app.desc','kn','ಹೊಸ ಪಟ್ಟಿಗಳಿಗೆ ತಕ್ಷಣದ ಎಚ್ಚರಿಕೆಗಳು, ಖರೀದಿದಾರರೊಂದಿಗೆ ಚಾಟ್ ಮತ್ತು ನಿಮ್ಮ ಸ್ವಂತ ಭಾಷೆಯಲ್ಲಿ ಮಂಡಿ ಬೆಲೆಗಳು.'),('app.desc','ta','புதிய விளம்பரங்களுக்கு உடனடி எச்சரிக்கைகள், வாங்குபவர்களுடன் அரட்டை மற்றும் உங்கள் சொந்த மொழியில் மண்டி விலைகள்.'),('app.desc','hi','नए विज्ञापनों की तुरंत सूचना, खरीदारों से चैट और अपनी भाषा में मंडी भाव।'),
  ('app.scan','en','Scan to download'),('app.scan','te','డౌన్‌లోడ్ చేయడానికి స్కాన్ చేయండి'),('app.scan','kn','ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ'),('app.scan','ta','பதிவிறக்க ஸ்கேன் செய்யவும்'),('app.scan','hi','डाउनलोड के लिए स्कैन करें'),
  ('footer.tagline','en','India''s trusted marketplace connecting farmers with equipment, land, buyers and services.'),('footer.tagline','te','పరికరాలు, భూమి, కొనుగోలుదారులు మరియు సేవలతో రైతులను కలిపే భారతదేశపు విశ్వసనీయ మార్కెట్‌ప్లేస్.'),('footer.tagline','kn','ಉಪಕರಣ, ಭೂಮಿ, ಖರೀದಿದಾರರು ಮತ್ತು ಸೇವೆಗಳೊಂದಿಗೆ ರೈತರನ್ನು ಸಂಪರ್ಕಿಸುವ ಭಾರತದ ವಿಶ್ವಾಸಾರ್ಹ ಮಾರುಕಟ್ಟೆ.'),('footer.tagline','ta','உபகரணங்கள், நிலம், வாங்குபவர்கள் மற்றும் சேவைகளுடன் விவசாயிகளை இணைக்கும் இந்தியாவின் நம்பகமான சந்தை.'),('footer.tagline','hi','उपकरण, ज़मीन, खरीदारों और सेवाओं से किसानों को जोड़ने वाला भारत का भरोसेमंद बाज़ार।'),
  ('footer.marketplace','en','Marketplace'),('footer.marketplace','te','మార్కెట్‌ప్లేస్'),('footer.marketplace','kn','ಮಾರುಕಟ್ಟೆ'),('footer.marketplace','ta','சந்தை'),('footer.marketplace','hi','बाज़ार'),
  ('footer.company','en','Company'),('footer.company','te','కంపెనీ'),('footer.company','kn','ಕಂಪನಿ'),('footer.company','ta','நிறுவனம்'),('footer.company','hi','कंपनी'),
  ('footer.stayloop','en','Stay in the loop'),('footer.stayloop','te','అప్‌డేట్స్ కోసం చేరండి'),('footer.stayloop','kn','ಅಪ್‌ಡೇಟ್‌ಗಳಿಗಾಗಿ ಸೇರಿ'),('footer.stayloop','ta','புதுப்பிப்புகளுக்கு இணையுங்கள்'),('footer.stayloop','hi','अपडेट के लिए जुड़ें'),
  ('footer.email','en','Your email'),('footer.email','te','మీ ఇమెయిల్'),('footer.email','kn','ನಿಮ್ಮ ಇಮెಯിൽ'),('footer.email','ta','உங்கள் மின்னஞ்சல்'),('footer.email','hi','आपका ईमेल'),
  ('footer.join','en','Join'),('footer.join','te','చేరండి'),('footer.join','kn','ಸೇರಿ'),('footer.join','ta','சேருக'),('footer.join','hi','जुड़ें'),
  ('footer.rights','en','© 2026 KisanVault. All rights reserved.'),('footer.rights','te','© 2026 KisanVault. అన్ని హక్కులు రక్షించబడినవి.'),('footer.rights','kn','© 2026 KisanVault. ಎಲ್ಲಾ ಹಕ್ಕುಗಳು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.'),('footer.rights','ta','© 2026 KisanVault. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.'),('footer.rights','hi','© 2026 KisanVault. सर्वाधिकार सुरक्षित।')
) as v(key, lang, value);