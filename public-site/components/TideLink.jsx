'use client';
import Link from 'next/link';
import { useTide } from './Tide';

// A normal link that lets the tide carry you to the next page. New-tab clicks and the like behave as usual.
export default function TideLink({ href, onNavigate, children, ...rest }) {
  const { go } = useTide();
  return (
    <Link href={href} onNavigate={(e) => { onNavigate?.(e); e.preventDefault(); go(href); }} {...rest}>
      {children}
    </Link>
  );
}
