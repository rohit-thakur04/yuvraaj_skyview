// The three parts of the site, named after the logo. The admin and backend use the same keys.
export const collections = {
  ocean: { name: 'Ocean', where: 'On the beach', line: 'First row on the sand. Step off the deck and you are at the waterline.' },
  sun: { name: 'Sun', where: 'In the palm grove', line: 'A short walk back from the beach, with gardens, shade and the long evening light.' },
  sky: { name: 'Sky', where: 'On the ridge', line: 'Highest on the site, with more horizon than anywhere else on the bay.' },
};
export const collectionOrder = ['ocean', 'sun', 'sky'];

export function filterVillas(villas, { collection = 'all', beds = 0, budget = 0, available = false, saved = null } = {}) {
  return villas.filter((v) => (collection === 'all' || v.collection === collection) && (!beds || v.beds >= beds) && (!budget || v.price <= budget) && (!available || v.status === 'Available') && (!saved || saved.includes(v.slug)));
}
