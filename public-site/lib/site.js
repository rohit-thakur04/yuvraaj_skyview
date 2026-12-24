// Business details in one place.
// Lines marked CONFIRM were read off the brand book mock-ups and need checking before launch.
export const site = {
  name: 'SeaSky Royal Beach Villa',
  shortName: 'SeaSky',
  description: 'Sea-facing villas on the Konkan coast at Rajapur, Maharashtra. Browse them by view, bedrooms and budget, see each one from dawn to night, and arrange a visit.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  place: 'Rajapur, Ratnagiri district, Maharashtra',
  phone: '+91 79724 86720', // CONFIRM: business card. The letterhead prints +91 91757 07577.
  whatsapp: '917972486720', // CONFIRM: same number, digits only
  email: 'ceo@seskyroyalbeachvilla.com', // CONFIRM: printed as "sesky" (no "a") in the brand book

  // MahaRERA asks for the registration number, QR code and its web address on project promotions.
  // Fill these in and the footer and villa pages show them automatically.
  rera: { number: '', qr: '' }, // qr: path to the image in /public, e.g. '/brand/maharera-qr.png'

  // While true, the site says plainly that villa names, areas and prices are samples.
  // Set to false once the admin holds the real villas. That also lets search engines list the site (app/robots.js).
  sampleListings: true,
};

export const whatsappLink = (text) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
export const telLink = `tel:${site.phone.replace(/\s/g, '')}`;
