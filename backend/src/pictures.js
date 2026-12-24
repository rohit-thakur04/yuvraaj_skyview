// Makes an uploaded photo ready for the website, works out what the page needs to know about it, and stores it in Cloudinary
import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { v2 as cloudinary } from 'cloudinary'; // reads CLOUDINARY_URL by itself
import { Bad } from './check.js';

sharp.concurrency(1); sharp.cache(false); // Render's small plan has 512 MB
const hex = (c) => `#${c.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`;
const mean = async (img) => (await img.removeAlpha().toColourspace('srgb').stats()).channels.slice(0, 3).map((c) => c.mean);

export async function prepare(input) {
  try {
    const { data: bytes, info } = await sharp(input, { limitInputPixels: 80e6 }).rotate().resize({ width: 2000, height: 2400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 86 }).toBuffer({ resolveWithObject: true });
    if (info.width < 800) throw new Bad('This photo is too small. Use one at least 800 pixels wide.');
    const tint = await mean(sharp(bytes)), top = await mean(sharp(await sharp(bytes).extract({ left: 0, top: 0, width: info.width, height: Math.ceil(info.height * 0.14) }).png().toBuffer()));
    const tone = top[0] * 0.3 + top[1] * 0.6 + top[2] * 0.1 > 150 ? 'light' : 'dark'; // whether the menu over it is dark or white
    return { bytes, meta: { w: info.width, h: info.height, tint: hex(tint), focus: [[0.5, 0.5], [0.5, 0.5]], tone: [tone, tone] } };
  } catch (e) { if (e instanceof Bad) throw e; throw new Bad('This file could not be read as a photo. Use a JPG, PNG or WebP.'); }
}

export function store({ dir = '.data', url = process.env.CLOUDINARY_URL } = {}) {
  if (url) return {
    async save(bytes) {
      const r = await new Promise((ok, no) => cloudinary.uploader.upload_stream({ folder: 'seasky', resource_type: 'image' }, (e, x) => (e ? no(new Error(`Cloudinary: ${e.message}`)) : ok(x))).end(bytes));
      return { cloud: r.public_id, src: r.secure_url, share: cloudinary.url(r.public_id, { secure: true, version: r.version, width: 1200, height: 630, crop: 'fill', fetch_format: 'jpg', quality: 'auto' }) };
    },
    // a photo left behind in Cloudinary does no harm, so a failed clean-up only gets logged
    async drop(photos) { for (const p of photos) if (p.cloud) await cloudinary.uploader.destroy(p.cloud, { invalidate: true }).catch((e) => console.error('Cloudinary clean-up failed:', p.cloud, e.message)); },
  };
  if (process.env.NODE_ENV === 'production') throw new Error('CLOUDINARY_URL is missing. Add it in the Render dashboard.');
  const media = `${dir}/media`;
  return {
    media,
    async save(bytes) { const id = randomUUID(); await mkdir(media, { recursive: true }); await writeFile(`${media}/${id}.webp`, bytes); await sharp(bytes).resize(1200, 630).jpeg({ quality: 80 }).toFile(`${media}/${id}.jpg`); return { cloud: id, src: `/media/${id}.webp`, share: `/media/${id}.jpg` }; },
    async drop(photos) { for (const p of photos) if (p.cloud) for (const x of ['webp', 'jpg']) await rm(`${media}/${p.cloud}.${x}`, { force: true }); },
  };
}
