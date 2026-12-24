// SAMPLE INVENTORY, used only while the website runs without its backend (no API_URL). With the backend, villas are
// managed in the admin and this list is ignored; the backend starts out with a copy of it.
//
// The brand book describes the project but does not list individual villas,
// so names, areas, prices, plans and availability below are placeholders to replace with real data.
//
// price   in crore rupees
// built   built-up area in sq ft, verandahs and terraces under a roof included
// at      position on the aerial picture, in percent from the left and top
// photos  files in /public/villas/<slug>/ with a caption. 'day' and 'evening' are required, any others are optional
// plan    rooms in metres as [name, x1, z1, x2, z2]; +z faces the sea. 'open' marks verandahs, balconies and decks

export const PLOT = 10000; // CONFIRM: the brand book says "10,000 acre of each villa"; read here as sq ft

export const villas = [
  {
    slug: 'kinara', name: 'Kinara', marathi: 'किनारा', meaning: 'the shore', collection: 'ocean', beds: 3, baths: 2, built: 1870, price: 3.9, status: 'Available', at: [21, 66],
    line: 'A thatched house on the sand, with the tide for a front garden.',
    about: 'Kinara stands right where the beach begins. Its verandah looks along the sand on one side, and on the other a timber deck leads to a pool laid level with the sea. Everything is on one floor, so nobody has to choose between a good bedroom and a good view.',
    features: ['Steps from the deck to the sand', 'Pool, 14.5 by 3.2 metres', 'Deep verandah under thatch', 'All three bedrooms on one floor'],
    photos: [['day', 'The verandah on the sand'], ['evening', 'The deck in the last hour of sun'], ['pool', 'Pool and sea at the same level'], ['bedroom', 'Morning in the main bedroom'], ['deck', 'Palms leaning over the deck']],
    plan: [{ name: 'Ground floor', terrace: [-12.5, -6.6, 12.5, 9.8], pool: [-7.25, 5, 7.25, 8.2], rooms: [['Living and dining', -4.8, -6.8, 2.2, 0.4], ['Kitchen', 2.2, -6.8, 4.8, -2.6], ['Study', 2.2, -2.6, 4.8, 0.4], ['Main bedroom', -12, -6.5, -7.6, -0.3], ['Bath', -7.6, -6.5, -5.4, -3.4], ['Dressing', -7.6, -3.4, -5.4, -0.3], ['Bedroom 2', 5.4, -3.4, 12, -0.3], ['Bedroom 3', 8.4, -6.5, 12, -3.4], ['Bath', 5.4, -6.5, 8.4, -3.4], ['Verandah', -6.2, 0.4, 6.2, 2.2, 'open']] }],
  },
  {
    slug: 'sagarika', name: 'Sagarika', marathi: 'सागरिका', meaning: 'born of the sea', collection: 'ocean', beds: 5, baths: 4, built: 3090, price: 7.5, status: 'Available', at: [50, 59.5],
    line: 'A court of still water and tall palms that runs straight down to the beach.',
    about: 'You arrive on the axis: water, palms, and the sea at the far end of it. A bedroom pavilion stands on either side of the court, the great hall closes it, and the main suite sits above under its own roof. In the evening the lamps come on along the pool and the whole court doubles in the water.',
    features: ['Palm court with reflecting water', 'Great hall with a coffered ceiling', 'Two separate bedroom pavilions', 'Library, and an upper lounge for the family'],
    photos: [['day', 'The water court, looking out to sea'], ['evening', 'The pool terrace after sundown'], ['hall', 'The great hall'], ['bedroom', 'The main bedroom'], ['bath', 'Marble and brass in the main bath']],
    plan: [
      { name: 'Ground floor', terrace: [-15.2, -7.8, 15.2, 10.6], pool: [-4.8, 3.6, 4.8, 8.8], rooms: [['Great hall', -6, -4.4, 6, -0.2], ['Kitchen', -6, -7.8, -1.6, -4.4], ['Stair', -1.6, -7.8, 1.6, -4.4], ['Pooja room', 1.6, -7.8, 3.9, -4.4], ['Bath', 3.9, -7.8, 6, -4.4], ['Bedroom 4', -9, -7.1, -6, -1.7], ['Library', 6, -7.1, 9, -1.7], ['Bedroom 2', -14.1, 0.6, -8.3, 5.8], ['Bath', -14.1, -1.7, -8.3, 0.6], ['Bedroom 3', 8.3, 0.6, 14.1, 5.8], ['Bath', 8.3, -1.7, 14.1, 0.6], ['Verandah', -6.8, -0.2, 6.8, 1.6, 'open']] },
      { name: 'First floor', rooms: [['Main bedroom', -4.8, -6.1, -0.4, -0.7], ['Lounge', -0.4, -3.4, 4.8, -0.7], ['Bedroom 5', 1.4, -6.1, 4.8, -3.4], ['Bath', -0.4, -6.1, 1.4, -3.4]] },
    ],
  },
  {
    slug: 'lehar', name: 'Lehar', marathi: 'लहर', meaning: 'the wave', collection: 'ocean', beds: 4, baths: 5, built: 3290, price: 5.4, status: 'Reserved', at: [81.5, 43.5],
    line: 'White rooms held up over the breaking waves.',
    about: 'Lehar is lifted off the beach on a timber frame, so at high tide the sound comes up through the floor. The living room is glazed from wall to wall on the sea side. A long pool terrace runs along the shore beside it for the hours when the water is too rough to swim.',
    features: ['Living rooms raised above the tide', 'Glass along the whole sea side', 'Pool, 11.5 by 3.6 metres', 'Balcony across the upper floor'],
    photos: [['day', 'The house above the surf'], ['evening', 'The pool terrace under a pink sky'], ['pool', 'Day beds at the water’s edge'], ['living', 'The living room'], ['bedroom', 'The main bedroom']],
    plan: [
      { name: 'Ground floor', terrace: [-12.5, -6.7, 12.5, 9.9], pool: [-1.75, 4.5, 9.75, 8.1], rooms: [['Living room', -10.9, -2.6, -1.5, 1.6], ['Kitchen', -10.9, -6.4, -6.6, -2.6], ['Stair', -6.6, -6.4, -4.2, -2.6], ['Powder room', -4.2, -6.4, -1.5, -2.6], ['Dining', -1.1, -6.6, 3.1, -0.2], ['Bedroom 3', 3.1, -4.2, 7.3, -0.2], ['Bath', 3.1, -6.6, 7.3, -4.2], ['Bedroom 4', 7.3, -4.2, 11.5, -0.2], ['Bath', 7.3, -6.6, 11.5, -4.2], ['Verandah', -11.2, 1.6, -1.1, 4.6, 'open'], ['Verandah', -0.3, -0.2, 11.5, 1.4, 'open']] },
      { name: 'First floor', rooms: [['Main bedroom', -10.7, -2.6, -5.7, 1.4], ['Bedroom 2', -5.7, -2.6, -1.7, 1.4], ['Bath', -10.7, -6.2, -7.4, -2.6], ['Stair', -7.4, -6.2, -4.8, -2.6], ['Bath', -4.8, -6.2, -1.7, -2.6], ['Balcony', -11.3, 1.4, -1.1, 4.6, 'open']] },
    ],
  },
  {
    slug: 'amrai', name: 'Amrai', marathi: 'आमराई', meaning: 'the mango grove', collection: 'sun', beds: 4, baths: 2, built: 2170, price: 4.2, status: 'Available', at: [31, 84],
    line: 'A garden pavilion, a green pool and shade all day long.',
    about: 'The trees were here first. Amrai is laid out around them: bedrooms along two wings, shutters that fold right back, and a pool dark enough to hold the reflection of every branch. The verandah on the far side looks over the tops of the grove to the hills.',
    features: ['Garden pool, 8.4 by 3 metres', 'Mango tree in the inner court', 'Bedrooms in two separate wings', 'Open-air bath beside the main bedroom'],
    photos: [['day', 'The pavilion and its pool'], ['evening', 'The verandah above the grove'], ['bedroom', 'A bedroom that opens to the garden'], ['bath', 'The bath, open to the sky']],
    plan: [{ name: 'Ground floor', terrace: [-11.2, -9.2, 11.2, 8.4], pool: [-4.2, 4.5, 4.2, 7.5], tree: [0, 1.8], rooms: [['Living room', -3.6, -8.7, 3.6, -3.3], ['Dining', -8.8, -8.7, -3.6, -3.3], ['Kitchen', 3.6, -8.7, 8.8, -3.3], ['Main bedroom', -10.2, 1.6, -5, 5], ['Bath', -10.2, -0.3, -5, 1.6], ['Bedroom 2', -10.2, -3.3, -5, -0.3], ['Bedroom 3', 5, 1.6, 10.2, 5], ['Bath', 5, -0.3, 10.2, 1.6], ['Bedroom 4', 5, -3.3, 10.2, -0.3], ['Verandah', -4.8, -3.3, 4.8, -1.2, 'open']] }],
  },
  {
    slug: 'sandhya', name: 'Sandhya', marathi: 'संध्या', meaning: 'the evening', collection: 'sun', beds: 3, baths: 3, built: 3190, price: 4.6, status: 'Available', at: [62.5, 77],
    line: 'Two floors of verandah, turned to face the evening sun.',
    about: 'A white house with a deep verandah on each floor, set back behind its pool. The rooms stay cool behind the shade until late in the day, when the light comes in low under the roof and turns the timber gold. That is the hour Sandhya is named after, and the one it was planned for.',
    features: ['Verandah on both floors', 'Pool, 9.6 by 3.8 metres', 'Living room with arched windows', 'Garden room beside the pool'],
    photos: [['day', 'The house across the pool'], ['evening', 'Sundown on the timber deck'], ['living', 'The living room'], ['bedroom', 'The main bedroom']],
    plan: [
      { name: 'Ground floor', terrace: [-10.4, -7.2, 10.4, 9.4], pool: [-1, 4.8, 8.6, 8.6], rooms: [['Living room', -8, -2.6, -0.6, 2], ['Dining', -0.6, -2.6, 4.4, 2], ['Study', -8, -6.6, -3.2, -2.6], ['Stair', -3.2, -6.6, -0.6, -2.6], ['Kitchen', -0.6, -6.6, 4.4, -2.6], ['Bath', 4.4, -6.6, 7.4, -3.8], ['Garden room', 4.4, -3.8, 9.2, 1.4], ['Verandah', -8, 2, 4.4, 4, 'open']] },
      { name: 'First floor', rooms: [['Main bedroom', -8, -2.6, -2.4, 2], ['Bedroom 2', -2.4, -2.6, 2.2, 2], ['Bath', 2.2, -2.6, 4.4, 2], ['Bath', -8, -6.6, -5.2, -2.6], ['Dressing', -5.2, -6.6, -3.2, -2.6], ['Stair', -3.2, -6.6, -0.6, -2.6], ['Bedroom 3', -0.6, -6.6, 4.4, -2.6], ['Verandah', -8, 2, 4.4, 4, 'open']] },
    ],
  },
  {
    slug: 'surangi', name: 'Surangi', marathi: 'सुरंगी', meaning: 'a Konkan flower', collection: 'sun', beds: 2, baths: 2, built: 1640, price: 2.85, status: 'Available', at: [81, 71.5],
    line: 'Red roofs, white walls and a pool that holds the whole sky.',
    about: 'Named after the small, strongly scented flower that comes out on the Konkan each spring. The house is low and tiled, with an arcade on the garden side that you live in more than any room. After dark the arches are lit from within and the round pool gives them all back.',
    features: ['Arcade along the garden side', 'Round pool, 6.8 metres across', 'Red tiled roofs, lime-washed walls', 'The smallest house, and the easiest to keep'],
    photos: [['day', 'Red roofs across the pool'], ['evening', 'The arches after dark'], ['bedroom', 'The main bedroom']],
    plan: [{ name: 'Ground floor', terrace: [-10.8, -6.8, 12, 9.8], roundPool: [2.6, 5.4, 3.4], rooms: [['Living room', -9, -2.4, -2.6, 1.6], ['Dining', -2.6, -2.4, 1.4, 1.6], ['Study', -9, -5.8, -5.4, -2.4], ['Hall', -5.4, -5.8, -2.6, -2.4], ['Kitchen', -2.6, -5.8, 1.4, -2.4], ['Main bedroom', 1.4, -5.8, 6, -1.8], ['Bath', 6, -5.8, 8.4, -3.4], ['Bath', 8.4, -5.8, 10.6, -3.4], ['Bedroom 2', 6, -3.4, 10.6, 0.6], ['Arcade', -9, 1.6, 1.4, 3.4, 'open'], ['Arcade', 1.4, -1.8, 6, 0, 'open']] }],
  },
  {
    slug: 'nilambar', name: 'Nilambar', marathi: 'नीलांबर', meaning: 'the blue sky', collection: 'sky', beds: 4, baths: 4, built: 2340, price: 5.2, status: 'Available', at: [53, 94],
    line: 'White terraces stacked against the blue.',
    about: 'The ground floor runs wide along the ridge, with a covered terrace that opens straight onto the pool. Upstairs, two bedrooms share a roof terrace large enough to eat, sleep and play on. From up here you see the weather coming in long before it arrives.',
    features: ['Roof terrace with open sea views', 'Pool, 10 by 2.8 metres', 'Covered terrace beside the living room', 'Ground-floor bedrooms for parents or guests'],
    photos: [['day', 'The house from the pool'], ['evening', 'Last light on the pool terrace'], ['terrace', 'The covered terrace'], ['living', 'Living room and kitchen'], ['bedroom', 'The main bedroom']],
    plan: [
      { name: 'Ground floor', terrace: [-11.5, -6.8, 11.5, 8.8], pool: [0.6, 5, 10.6, 7.8], rooms: [['Living room', -6.2, -3.2, 1.2, 0.8], ['Dining', 1.2, -3.2, 5.6, 0.8], ['Bedroom 3', 5.6, -3.2, 10.6, 0.8], ['Kitchen', -6.2, -6.8, -1.6, -3.2], ['Stair', -1.6, -6.8, 1, -3.2], ['Pooja room', 1, -6.8, 5.6, -3.2], ['Bath', 5.6, -6.8, 10.6, -3.2], ['Bedroom 4', -10.5, -3.4, -6.3, 0.6], ['Bath', -10.5, -6.6, -6.3, -3.4]] },
      { name: 'First floor', rooms: [['Main bedroom', -7, -4, -2.2, -0.3], ['Bedroom 2', -2.2, -4, 2.6, -0.3], ['Bath', -7, -6.5, -3.4, -4], ['Stair', -3.4, -6.5, -1, -4], ['Bath', -1, -6.5, 2.6, -4], ['Roof terrace', 2.6, -6.8, 11.1, 2.6, 'open']] },
    ],
  },
  {
    slug: 'chandani', name: 'Chandani', marathi: 'चांदणी', meaning: 'a star', collection: 'sky', beds: 5, baths: 5, built: 3880, price: 5.9, status: 'Available', at: [74.5, 87.5],
    line: 'Tall white rooms by day, and an open terrace for nights with a moon.',
    about: 'Three floors stepped back up the ridge, each with its own terrace under a timber ceiling. Downstairs is for company, the middle floor for children and guests, and the main suite has the top level to itself. The open deck beside it is as far as you can get from a street lamp.',
    features: ['A terrace on every floor', 'Open top deck for stargazing', 'Timber ceilings inside and out', 'Main suite on a level of its own'],
    photos: [['day', 'The house over its pool'], ['evening', 'The terrace under the moon'], ['living', 'The living room'], ['bedroom', 'A guest bedroom']],
    plan: [
      { name: 'Ground floor', terrace: [-12.5, -7.5, 12.5, 9.5], pool: [-10.3, 5.6, -0.9, 8.4], rooms: [['Living room', -10.8, -2.1, -2.4, 3.3], ['Dining', -2.4, -2.1, 2.4, 3.3], ['Kitchen', 2.4, -2.1, 5.8, 3.3], ['Bedroom 5', 5.8, 0.2, 10.8, 3.3], ['Bath', 5.8, -2.1, 10.8, 0.2]] },
      { name: 'First floor', rooms: [['Bedroom 2', -8.2, -4, -2.8, -0.6], ['Bedroom 3', -2.8, -4, 2.8, -0.6], ['Bedroom 4', 2.8, -4, 8.2, -0.6], ['Bath', -8.2, -6.2, -3.4, -4], ['Stair', -3.4, -6.2, -0.6, -4], ['Bath', -0.6, -6.2, 3.4, -4], ['Bath', 3.4, -6.2, 8.2, -4], ['Terrace', -10.9, -0.6, 10.9, 3.6, 'open']] },
      { name: 'Top floor', rooms: [['Main bedroom', -2.4, -5, 6, -2.3], ['Bath', -2.4, -6.9, 1.6, -5], ['Dressing', 1.6, -6.9, 6, -5], ['Star deck', -8.3, -6.8, -2.4, -0.3, 'open'], ['Terrace', -2.4, -2.3, 8.3, -0.3, 'open']] },
    ],
  },
  {
    slug: 'megh', name: 'Megh', marathi: 'मेघ', meaning: 'the cloud', collection: 'sky', beds: 3, baths: 3, built: 2040, price: 3.6, status: 'Available', at: [92.5, 80],
    line: 'Three white blocks, one on top of the other, with the roof left open to the weather.',
    about: 'Megh takes up the least ground of any house on the ridge and goes up instead. You swim and cook at the bottom, sleep in the middle, and climb to the roof when the monsoon clouds build over the water. On most evenings the sky does the rest.',
    features: ['Roof terrace over the whole house', 'Pool, 12 by 3.4 metres', 'Smallest footprint on the ridge', 'Corner windows in every main room'],
    photos: [['day', 'The house above its pool'], ['evening', 'The pool as the sky turns'], ['living', 'The living room'], ['bedroom', 'The main bedroom']],
    plan: [
      { name: 'Ground floor', terrace: [-9.6, -7.4, 9.6, 8.6], pool: [-9, 4.2, 3, 7.6], rooms: [['Living room', -6, -2.6, 1.6, 2.2], ['Dining', 1.6, -2.6, 6.6, 2.2], ['Kitchen', -6, -6.8, -1.4, -2.6], ['Stair', -1.4, -6.8, 1.4, -2.6], ['Bedroom 3', 1.4, -6.8, 5, -2.6], ['Bath', 5, -6.8, 6.6, -2.6]] },
      { name: 'First floor', rooms: [['Main bedroom', -5, -3, 0.4, 1.4], ['Bedroom 2', 0.4, -3, 5.6, 1.4], ['Bath', -5, -5.8, -1.4, -3], ['Stair', -1.4, -5.8, 1.4, -3], ['Bath', 1.4, -5.8, 5.6, -3]] },
      { name: 'Roof', rooms: [['Roof terrace', -5, -5.8, 5.6, 1.4, 'open']] },
    ],
  },
];
