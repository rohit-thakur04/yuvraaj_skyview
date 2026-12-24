# SeaSky Royal Beach Villa: website

Next.js 16, React 19, GSAP, Lenis and a small WebGL water effect.

    npm install
    npm run dev      # work on it: http://localhost:3000
    npm run build    # then: npm start

Villas and enquiries come from the backend in `../backend`, so start that first (see its README). Two settings, in `.env.local` here and in the Vercel dashboard online:

- `API_URL`: where the backend runs, for example `https://seasky-backend.onrender.com`. Rebuild after changing it. Without it the site shows its built-in samples, and the admin and visit form are not connected.
- `NEXT_PUBLIC_SITE_URL`: the real address of the website, for example `https://example.com`.

The admin is at `/admin`.

## Before launch

Villas are managed in the admin. Contact details and the rest are in `lib/site.js`.

- **Villas are samples.** The brand book lists no individual villas, so the names, prices, sizes, plans and availability were made up. Replace them in the admin, then set `sampleListings` to `false` in `lib/site.js`. Until then the site says the figures are samples and `robots.txt` keeps search engines out.
- **Photographs are stand-ins.** They come from Unsplash and the brand book and do not show SeaSky. Replace the villas' photos in the admin. The others are in `public/`, with sizes and crops in `lib/photos.json`. Files ending in `-water.webp` mark in white where water should move. If the footer notice about photographs no longer applies, edit it in `components/Footer.jsx`.
- **Phone.** The business card has +91 79724 86720 (used here); the letterhead has +91 91757 07577.
- **Email.** The brand book spells it "sesky", without the first "a". Check that the address works.
- **Address.** The brand book only has a placeholder, so the site just says Rajapur.
- **Plot size.** The brand book says "10,000 acre of each villa". The site reads this as 10,000 sq ft (each villa has its own plot size in the admin).
- **MahaRERA.** Add the registration number and QR image under `rera`. Have the final wording checked.
- **Brand-book pictures.** Confirm that you hold the rights to use them on a website.

## Enquiries

The visit form (`components/VisitLetter.jsx`) sends the letter to the backend, and it appears in the admin under "New enquiry". If the backend cannot be reached, the visitor is offered WhatsApp or email with the same words. The site now stores names and phone numbers, so add a privacy notice before launch.

## Fonts

Forum, Montserrat and Tiro Devanagari Marathi, hosted with the site. Licences are in `app/fonts`.

## Photo sources

From the brand book: `hero/1`, `brand/sea`, `brand/leaf`, `place/aerial`, `place/wave`, `place/bay`, `place/couple`.

From Unsplash (cropped, retouched and colour graded), by photo id:

- kinara-day: photo-1584132967334-10e028bd69f7
- kinara-evening: photo-1582719508461-905c673771fd
- kinara-deck: photo-1584132869994-873f9363a562
- kinara-bedroom: photo-1584132915807-fd1f5fbc078f
- sagarika-day: photo-1596178065887-1198b6148b2b
- sagarika-evening: photo-1596436889106-be35e843f974
- sagarika-hall: photo-1573052905904-34ad8c27f0cc
- sagarika-bedroom: photo-1505693416388-ac5ce068fe85
- sagarika-bath: photo-1564540583246-934409427776
- lehar-day: photo-1615571022219-eb45cf7faa9d
- lehar-evening: photo-1561501900-3701fa6a0864
- lehar-pool: photo-1586611292717-f828b167408c
- lehar-living: photo-1600210492493-0946911123ea
- lehar-bedroom: photo-1578683010236-d716f9a3f461
- amrai-day: photo-1582610116397-edb318620f90
- amrai-evening: photo-1615880484746-a134be9a6ecf
- amrai-bedroom: photo-1611892440504-42a792e24d32
- amrai-bath: photo-1507652313519-d4e9174996dd
- sandhya-day: photo-1564013799919-ab600027ffc6
- sandhya-evening: photo-1416331108676-a22ccb276e35
- sandhya-living: photo-1600210491892-03d54c0aaf87
- sandhya-bedroom: photo-1559599238-308793637427
- surangi-day: photo-1583608205776-bfd35f0d9f83
- surangi-evening: photo-1566073771259-6a8506099945
- surangi-bedroom: photo-1587985064135-0366536eab42
- nilambar-day: photo-1613977257363-707ba9348227
- nilambar-evening: photo-1572331165267-854da2b10ccc
- nilambar-terrace: photo-1613977257365-aaae5a9817ff
- nilambar-living: photo-1600607687939-ce8a6c25118c
- nilambar-bedroom: photo-1616594039964-ae9021a400a0
- chandani-day: photo-1613490493576-7fde63acd811
- chandani-evening: photo-1561501878-aabd62634533
- chandani-living: photo-1616137466211-f939a420be84
- chandani-bedroom: photo-1591088398332-8a7791972843
- megh-day: photo-1600596542815-ffad4c1539a9
- megh-evening: photo-1544984243-ec57ea16fe25
- megh-living: photo-1618221195710-dd6b41faaea6
- megh-bedroom: photo-1631049307264-da0ec9d70304
- hero-2: photo-1610641818989-c2051b5e2cfd
- hero-3: photo-1473116763249-2faaef81ccda
- hero-4: photo-1542314831-068cd1dbfeeb
- ring-ocean: photo-1518837695005-2083093ee35b
- ring-sky: photo-1499346030926-9a72daac6c63
- mango: photo-1591073113125-e46713c829ed
- dawn: photo-1507525428034-b723cf961d3e
- garden: photo-1617859047452-8510bcf207fd
