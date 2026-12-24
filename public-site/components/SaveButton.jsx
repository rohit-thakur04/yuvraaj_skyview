'use client';
import { toggleSaved, useShortlist } from '@/lib/shortlist';
import { RingButton } from './Buttons';

export default function SaveButton({ slug, name, ...rest }) {
  const on = useShortlist().includes(slug);
  return <RingButton icon="heart" dir="up" className="save" aria-pressed={on} label={on ? `Remove ${name} from your shortlist` : `Save ${name} to your shortlist`} onClick={() => toggleSaved(slug)} {...rest} />;
}
