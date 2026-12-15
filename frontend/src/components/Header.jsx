import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const links = [
  ['Home', '/'],
  ['About', '/about'],
  ['Events', '/events'],
  ['News', '/news'],
  ['Resources', '/resources'],
  ['Contact', '/contact'],
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="MIVA home" onClick={() => setMenuOpen(false)}>
          <img src="/assets/logo.png" alt="" className="brand-mark" />
          <span>MIVA</span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <NavLink key={href} to={href} end={href === '/'} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <Link className="button button-primary header-join" to="/contact">Join Us</Link>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
          <img src="/assets/menu.svg" alt="" />
        </button>
      </div>
      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {links.map(([label, href]) => (
            <NavLink key={href} to={href} end={href === '/'} onClick={() => setMenuOpen(false)}>
              {label}
            </NavLink>
          ))}
          <Link className="button button-primary" to="/contact" onClick={() => setMenuOpen(false)}>Join Us</Link>
        </nav>
      )}
    </header>
  );
}
