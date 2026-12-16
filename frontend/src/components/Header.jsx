
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const WHATSAPP_GROUP_URL =
  'https://chat.whatsapp.com/DXoElTXSSBSDMIMIOYXvtS?s=cl&p=a&iam=2';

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

        {/* Website Logo */}
        <Link
          to="/"
          className="brand"
          aria-label="MIVA Charity Home"
        >
          <img
            src="/assets/logo.png"
            alt="MIVA Charity logo"
            className="brand-mark"
          />
          <span>MIVA</span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="desktop-nav"
          aria-label="Main navigation"
        >
          {links.map(([label, href]) => (
            <NavLink
              key={href}
              to={href}
              end={href === '/'}
              className={({ isActive }) =>
                `nav-link${isActive ? ' active' : ''}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop WhatsApp Join Button */}
        <a
          className="button button-primary header-join"
          href={WHATSAPP_GROUP_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Join Now
        </a>

        {/* Mobile Menu Toggle */}
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <img src="/assets/menu.svg" alt="" />
        </button>

      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav
          className="mobile-nav"
          aria-label="Mobile navigation"
        >
          {links.map(([label, href]) => (
            <NavLink
              key={href}
              to={href}
              end={href === '/'}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </NavLink>
          ))}

          {/* Mobile WhatsApp Join Button */}
          <a
            className="button button-primary"
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
          >
            Join Now
          </a>
        </nav>
      )}
    </header>
  );
}
