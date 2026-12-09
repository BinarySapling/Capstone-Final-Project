import React, { useEffect, useState } from 'react';
import { Menu, X, Zap, Code2, Github } from 'lucide-react';

const links = [['/events', 'Hackathons'], ['/community', 'Community'], ['/resources', 'Resources'], ['/leaderboard', 'Leaderboard']];

export function SiteHeader({ route = '/', user }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [route]);
  useEffect(() => {
    if (!open) return;
    const close = event => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  return <header className="site-header">
    <a className="brand" href="#/" aria-label="HackOrbit home"><img className="brand-logo" src="/images/hackorbit-logo.png" width="44" height="44" alt=""/><span>hack<span className="brand-thin">orbit</span></span></a>
    <nav id="site-navigation" className={open ? 'site-nav is-open' : 'site-nav'} aria-label="Main navigation">
      {links.map(([path, label]) => <a key={path} href={'#' + path} aria-current={route.startsWith(path) ? 'page' : undefined}>{label}</a>)}
      <a href="#/about" className="mobile-about">About HackOrbit</a>
    </nav>
    <div className="site-nav-actions"><a className="text-btn" href={user ? (user.role === 'organizer' ? '#/organizer' : '#/dashboard') : '#/login'}>{user ? 'Workspace' : 'Log in'}</a><a className="btn primary small" href="#/signup">Join the orbit <Zap size={15}/></a><button className="icon-btn site-menu" onClick={() => setOpen(value => !value)} aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="site-navigation">{open ? <X size={20}/> : <Menu size={20}/>}</button></div>
  </header>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <div className="footer-intro"><a className="brand" href="#/" aria-label="HackOrbit home"><img className="brand-logo" src="/images/hackorbit-logo.png" width="38" height="38" alt=""/>hack<span className="brand-thin">orbit</span></a><p>Small ideas. Unreasonable possibilities.<br/>A little space for your next big thing.</p><span className="footer-console"><Code2 size={16}/> made for the builders_</span></div>
    <div className="footer-link-group"><strong>Explore</strong>{links.map(([path, label]) => <a key={path} href={'#' + path}>{label}</a>)}</div>
    <div className="footer-link-group"><strong>Your orbit</strong><a href="#/dashboard">Student workspace</a><a href="#/organizer">Organizer workspace</a><a href="#/about">About us</a><a href="#/contact">Get in touch</a></div>
    <div className="footer-link-group"><strong>Built in the open</strong><a href="https://github.com/mayankchaudharyyy/Capstone-Final-Project" target="_blank" rel="noreferrer"><Github size={16}/> View source</a><span>Frontend concept.</span><span>Illustrative events and people.<br/>No real registrations.</span></div>
    <div className="site-footer-bottom"><span>© {new Date().getFullYear()} HackOrbit. Build beyond the classroom.</span><span>LPU inspired. Open to possibility. <span aria-hidden="true">✳</span></span></div>
  </footer>;
}
