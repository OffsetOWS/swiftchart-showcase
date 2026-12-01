'use client';

import { useEffect, useRef, useState } from 'react';
import { Brand, Icon } from './icon';

const navigation = [
  { label: 'How it works', href: '#how' },
  { label: 'Products', href: '#products' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="nav" data-scrolled={scrolled || open} data-open={open}>
      <div className="nav-inner">
        <a href="#top" className="nav-brand" aria-label="SwiftChart, back to top"><Brand /></a>
        <nav className="nav-links" aria-label="Main">
          {navigation.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}
        </nav>
        <div className="nav-end">
          <a className="btn btn-primary btn-sm nav-cta" href="#pricing">Get started</a>
          <button ref={button} className="nav-toggle" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
            <Icon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>
      <div id="mobile-menu" className="nav-menu" hidden={!open}>
        {navigation.map(item => <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>)}
        <a className="btn btn-primary" href="#pricing" onClick={() => setOpen(false)}>Get started</a>
      </div>
    </header>
  );
}
