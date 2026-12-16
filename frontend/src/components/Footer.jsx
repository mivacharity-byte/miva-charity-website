
import { Link } from 'react-router-dom';

const quickLinks = [
  ['Home', '/'],
  ['About', '/about'],
  ['Events', '/events'],
  ['News', '/news'],
  ['Gallery', '/gallery'],
  ['Resources', '/resources'],
];

const WHATSAPP_GROUP_URL =
  'https://chat.whatsapp.com/DXoElTXSSBSDMIMIOYXvtS?s=cl&p=a&iam=2';

export default function Footer({ content = {} }) {
  const email = content.contact_email || 'mivacharity@gmail.com';
  const phone = content.contact_phone || '';
  const address =
    content.contact_address || 'MIVA Headquarters, Abuja, Nigeria';
  const whatsappUrl = content.contact_whatsapp_url || WHATSAPP_GROUP_URL;

  const socialLinks = [
    ['X', content.social_x_url, '/assets/social-x.svg'],
    ['Instagram', content.social_instagram_url, '/assets/social-instagram.svg'],
    ['YouTube', content.social_youtube_url, '/assets/social-youtube.svg'],
    ['LinkedIn', content.social_linkedin_url, '/assets/social-linkedin.svg'],
  ];

  return (
    <footer className="site-footer" id="contact">
      <div className="footer-main">
        <div className="footer-about">
          <Link to="/" className="brand brand-light">
            <img src="/assets/logo.png" alt="MIVA logo" className="brand-mark" />
            <span>MIVA</span>
          </Link>

          <p>
            Miva Charity &amp; Volunteering Club is committed to inspiring
            civic action and creating meaningful impact through service,
            community engagement, and collective action.
          </p>

          <div className="social-links" aria-label="Social media">
            {socialLinks.map(([label, href, image]) =>
              href ? (
                <a
                  href={href}
                  aria-label={label}
                  key={label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src={image} alt="" />
                </a>
              ) : (
                <span
                  className="social-link-disabled"
                  aria-label={`${label} link not configured`}
                  key={label}
                >
                  <img src={image} alt="" />
                </span>
              )
            )}
          </div>
        </div>

        <div className="footer-links">
          <div className="footer-column">
            <h3>QUICK LINKS</h3>
            {quickLinks.map(([label, href]) => (
              <Link key={href} to={href}>
                {label}
              </Link>
            ))}
          </div>

          <div className="footer-column">
            <h3>LEGAL</h3>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/cookies">Cookie Policy</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
          </div>

          <div className="footer-column footer-contact">
            <h3>CONTACT</h3>

            <a href={`mailto:${email}`}>{email}</a>

            {phone && (
              <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>
                {phone}
              </a>
            )}

            <span>{address}</span>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Join our WhatsApp community
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} Miva Charity &amp; Volunteering Club.
        All rights reserved.
      </div>
    </footer>
  );
}
