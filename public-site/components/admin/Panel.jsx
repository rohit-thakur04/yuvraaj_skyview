'use client';
import { useEffect, useRef } from 'react';
import { RingButton } from '../Buttons';

// A side panel on <dialog>: focus stays inside, and Escape or a click beside it closes it
export default function Panel({ title, onClose, children }) {
  const el = useRef(null); useEffect(() => { const d = el.current; if (!d.open) d.showModal(); return () => d.close(); }, []);
  const down = useRef(false); // so that selecting text and letting go outside does not close it
  return (
    <dialog ref={el} className="adm-panel" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onPointerDown={(e) => { down.current = e.target === el.current; }} onClick={(e) => { if (e.target === el.current && down.current) onClose(); }}>
      <div className="adm-panel__in"><div className="adm-panel__top"><h2 className="t-3">{title}</h2><RingButton small icon="close" label="Close" onClick={onClose} /></div>{children}</div>
    </dialog>
  );
}
