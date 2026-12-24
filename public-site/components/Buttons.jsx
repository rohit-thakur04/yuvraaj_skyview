import TideLink from './TideLink';

// Splits a label into letters for the wave effects. Screen readers get the plain text.
export function Letters({ children, kind = 'roll' }) {
  return (
    <>
      <span className={kind} aria-hidden="true">
        {[...children].map((c, i) => <span key={i} className={`${kind}__c`} style={{ '--i': i }} data-c={c}>{c}</span>)}
      </span>
      <span className="sr-only">{children}</span>
    </>
  );
}

function Base({ href, className, children, ...rest }) {
  if (!href) return <button type="button" className={className} {...rest}>{children}</button>;
  if (/^(https?:|tel:|mailto:)/.test(href)) return <a href={href} className={className} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} {...rest}>{children}</a>;
  return <TideLink href={href} className={className} {...rest}>{children}</TideLink>;
}

export function SunButton({ children, className = '', small, ...rest }) {
  return (
    <Base className={`btn btn-sun ${small ? 'btn--small' : ''} ${className}`} data-glint="magnet" {...rest}>
      <span className="btn-sun__leaf" aria-hidden="true" />
      <span className="btn-sun__sea" aria-hidden="true" />
      <Letters>{children}</Letters>
    </Base>
  );
}

export function TideButton({ children, className = '', small, solid, ...rest }) {
  return (
    <Base className={`btn btn-tide ${small ? 'btn--small' : ''} ${solid ? 'is-solid' : ''} ${className}`} data-glint="magnet" {...rest}>
      <span className="btn-tide__label">{children}</span>
      <span className="btn-tide__sea" aria-hidden="true">{children}</span>
    </Base>
  );
}

export function WaveLink({ children, className = '', ...rest }) {
  return <Base className={`wlink ${className}`} {...rest}>{children}</Base>;
}

const paths = {
  right: 'M3 12h18M14 5l7 7-7 7', left: 'M21 12H3M10 5l-7 7 7 7', up: 'M12 21V3M5 10l7-7 7 7', down: 'M12 3v18M5 14l7 7 7-7',
  close: 'M5 5l14 14M19 5L5 19', plus: 'M12 4v16M4 12h16', minus: 'M4 12h16', expand: 'M4 10V4h6M20 14v6h-6M4 4l7 7M20 20l-7-7',
  heart: 'M12 20.2C5.6 15.8 3 12.4 3 8.9 3 6.2 5 4.3 7.4 4.3c1.9 0 3.6 1.1 4.6 3 1-1.9 2.7-3 4.6-3C19 4.3 21 6.2 21 8.9c0 3.5-2.6 6.9-9 11.3Z',
  sound: 'M3 12c1.5-4 3-4 4.5 0s3 4 4.5 0 3-4 4.5 0 3 4 4.5 0', silent: 'M3 12h18',
  phone: 'M5 3.5h3.6l1.6 4.6-2.1 1.7a12 12 0 0 0 6.1 6.1l1.7-2.1 4.6 1.6V19a1.8 1.8 0 0 1-2 1.8A16.6 16.6 0 0 1 3.2 5.5 1.8 1.8 0 0 1 5 3.5Z',
};
export const Icon = ({ name }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>;

export function RingButton({ icon, dir, label, className = '', small, solid, children, ...rest }) {
  return (
    <Base className={`ring ${small ? 'ring--small' : ''} ${solid ? 'ring--solid' : ''} ${className}`} data-dir={dir ?? icon} data-glint="magnet" aria-label={label} {...rest}>
      <svg className="ring__svg" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="27.5" /><circle className="ring__gold" cx="28" cy="28" r="27" pathLength="100" /></svg>
      <span className="ring__icon"><Icon name={icon} /><Icon name={icon} /></span>
      {children}
    </Base>
  );
}
