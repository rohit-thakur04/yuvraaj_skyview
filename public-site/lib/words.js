// Counts in words, so the text stays right when villas are added or removed
const W = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const word = (n) => W[n] ?? String(n);
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const allVillas = (n) => (n === 1 ? 'the villa' : n === 2 ? 'both villas' : `all ${word(n)} villas`);
export const join = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
