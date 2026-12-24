export const price = (cr) => `₹${cr.toFixed(2)} Cr`;
export const area = (sqft) => `${sqft.toLocaleString('en-IN')} sq ft`;
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
