// The path an enquiry takes, in order. Rename a label freely; keep the keys, they are stored with each enquiry.
export const stages = [
  { key: 'new', label: 'New enquiry' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'visit', label: 'Visit arranged' },
  { key: 'visited', label: 'Visited' },
  { key: 'negotiation', label: 'Negotiation' },
  { key: 'booked', label: 'Booked' },
  { key: 'closed', label: 'Not going ahead' },
];
export const sources = ['Website', 'Phone', 'WhatsApp', 'Email', 'Walk-in', 'Agent', 'Other'];
export const statuses = ['Available', 'Reserved', 'Sold'];
export const collections = ['ocean', 'sun', 'sky'];
