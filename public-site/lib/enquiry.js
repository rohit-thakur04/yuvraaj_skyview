import { site, whatsappLink } from './site';
import { join as names } from './words';

export { names };

// The visit form sends its fields to the backend, where they appear in the admin as a new enquiry.
// The same words as a letter are the fallback: WhatsApp or the visitor's mail app opens with the text ready.
export async function send(fields) {
  const wait = AbortSignal.timeout(80000); // the backend may have to wake up first
  try {
    const r = await fetch('/api/enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields), signal: wait });
    if (r.status === 201) return { ok: true };
    const b = await r.json().catch(() => ({})); return { ok: false, error: r.status < 500 && r.status !== 404 ? b.error : undefined };
  } catch { return { ok: false }; }
}

export function letter({ name, phone, email, villas, people, when, note }) {
  return [
    `Hello SeaSky, my name is ${name.trim()}. I would like to see ${villas.length ? names(villas) : 'the villas'}.`,
    `There will be ${people} of us and we could come ${when}.`.replace('There will be 1 of us and we could come', 'I will be on my own and could come'),
    `You can reach me on ${phone.trim()}${email.trim() ? ` or at ${email.trim()}` : ''}.`,
    note.trim(),
  ].filter(Boolean).join('\n\n');
}
export function check({ name, phone, email }) {
  const wrong = {}, digits = phone.replace(/\D/g, '');
  if (!name.trim()) wrong.name = 'Add your name so we know who is coming.';
  if (digits.length < 10 || digits.length > 15) wrong.phone = 'Add a phone number with at least 10 digits.';
  if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) wrong.email = 'This email address looks incomplete. Correct it or leave it empty.';
  return wrong;
}
export const byWhatsapp = (fields) => whatsappLink(letter(fields));
export const byEmail = (fields) => `mailto:${site.email}?subject=${encodeURIComponent('A visit to SeaSky')}&body=${encodeURIComponent(letter(fields))}`;
