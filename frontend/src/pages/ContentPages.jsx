import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getEvent, getEvents, getExecutives, getGallery, getNews, getNewsArticle, getResources, getSiteContent } from '../api/services.js';
import Footer from '../components/Footer.jsx';
import SectionTitle from '../components/SectionTitle.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';

function useLoad(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  useEffect(() => {
    let active = true;
    setState({ data: null, loading: true, error: '' });
    loader().then((data) => active && setState({ data, loading: false, error: '' }))
      .catch((error) => active && setState({ data: null, loading: false, error: error.message || 'Unable to load this page.' }));
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

function PageFrame({ title, description, children }) {
  const contentState = useLoad(getSiteContent, []);
  const rows = Array.isArray(contentState.data) ? contentState.data : [];
  const content = Object.fromEntries(rows.map((item) => [item.content_key, item.content_value]));
  return <><main className="inner-page">
    <section className="page-heading">
      <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>{title}</span></div>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </section>
    {children(content)}
  </main><Footer content={content} /></>;
}

function ItemCard({ title, image, description, meta, action }) {
  return <article className="content-card">
    {image ? <img src={image} alt={title} loading="lazy" /> : <div className="content-card-image-empty" />}
    <div className="content-card-body">
      {meta && <span className="content-meta">{meta}</span>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  </article>;
}

function ExecutiveTeam() {
  const { data, loading, error } = useLoad(getExecutives, []);

  const members = Array.isArray(data)
    ? data
        .filter((person) => person.is_active !== false)
        .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
    : [];

  if (loading || error || !members.length) return null;

  return (
    <section className="page-section executive-public-section">
      <SectionTitle
        eyebrow="LEADERSHIP"
        title="Executive Council"
        centered
      />

      <div className="executive-public-grid">
        {members.map((person) => (
          <article key={person.id}>
            {person.photo_url ? (
              <img
                src={person.photo_url}
                alt={person.name}
                loading="lazy"
              />
            ) : (
              <div className="executive-public-placeholder">
                {String(person.name || 'M')
                  .split(' ')
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join('')}
              </div>
            )}

            <h3>{person.name}</h3>
            <p className="executive-public-title">{person.title}</p>

            {person.department && (
              <p className="executive-public-detail">
                Department: {person.department}
              </p>
            )}

            {person.level && (
              <p className="executive-public-detail">
                Level: {person.level}
              </p>
            )}

            {person.bio && (
              <p className="executive-public-bio">{person.bio}</p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

export function AboutPage() {
  const { data: galleryData } = useLoad(getGallery, []);
  const gallery = Array.isArray(galleryData) ? galleryData.slice(0, 4) : [];
  const objectives = [
    ['✦', 'Community Outreach', 'Supporting communities through practical service, care and meaningful volunteer action.'],
    ['♧', 'Capacity Building', 'Creating opportunities for people to learn, contribute and grow together.'],
    ['♡', 'Humanitarian Support', 'Responding to needs with compassion, dignity and collective responsibility.'],
    ['◎', 'Sustainable Impact', 'Encouraging lasting change through consistent and purposeful initiatives.'],
  ];
  return <PageFrame title="About Miva Charity & Volunteering Club" description="Who we are, what we stand for and the impact we hope to create.">
    {(content) => <>
      <section className="about-history page-section">
        <img src="/assets/story-volunteers.png" alt="Miva volunteers serving their community" loading="lazy" />
        <div className="about-history-copy"><span className="eyebrow">OUR HISTORY</span><h2>Driven by compassion. United by service.</h2>
          <p>{content.about_description || 'Miva Charity & Volunteering Club brings students together to make a meaningful difference through service, community engagement and humanitarian initiatives.'}</p>
          <p>We believe that small acts of kindness, when carried out together, can create lasting and positive change.</p>
        </div>
      </section>
      <section className="vision-grid page-section">
        <article><span className="eyebrow">OUR VISION</span><h2>Our Vision</h2><p>{content.vision || 'To build a compassionate community where people are inspired and empowered to make a positive difference.'}</p></article>
        <article><span className="eyebrow">OUR MISSION</span><h2>Our Mission</h2><p>{content.mission || 'To mobilise volunteers, support meaningful causes and deliver impactful initiatives that improve lives.'}</p></article>
      </section>
      <section className="objectives-section page-section">
        <SectionTitle eyebrow="CORE OBJECTIVES" title="What We Are Working Towards" centered />
        <div className="objectives-grid">{objectives.map(([icon, title, body]) => <article key={title}><span className="objective-icon">{icon}</span><h3>{title}</h3><p>{body}</p></article>)}</div>
      </section>
      <ExecutiveTeam />
      <section className="about-contributions page-section">
        <SectionTitle eyebrow="OUR IMPACT" title="Digital Contributions" centered />
        {gallery.length > 0 ? <div className="contribution-grid">{gallery.map(item => <article key={item.id}><img src={item.image_url} alt={item.title || 'Miva volunteer activity'} loading="lazy"/><div><h3>{item.title}</h3><p>{item.description || item.album || 'Moments from our community initiatives.'}</p></div></article>)}</div> : <p className="about-gallery-empty">Our community initiatives and volunteer activities will be featured here.</p>}
      </section>
    </>}
  </PageFrame>;
}

export function EventsPage() {
  const [tab, setTab] = useState('upcoming');
  const { data, loading, error } = useLoad(getEvents, []);
  const events = Array.isArray(data) ? data : [];
  const visible = useMemo(() => events.filter((event) => tab === 'upcoming' ? ['upcoming', 'ongoing'].includes(event.status) : ['completed', 'cancelled'].includes(event.status)), [events, tab]);
  return <PageFrame title="Events" description="">
    {() => <section className="page-section collection-section">
      <div className="filter-tabs"><button className={tab === 'upcoming' ? 'selected' : ''} onClick={() => setTab('upcoming')}>Upcoming</button><button className={tab === 'past' ? 'selected' : ''} onClick={() => setTab('past')}>Past</button></div>
      {loading ? <LoadingState label="Loading events" /> : error ? <ErrorState>{error}</ErrorState> : !visible.length ? <EmptyState>No {tab} events are available.</EmptyState> : <div className="content-grid">{visible.map((event) => <ItemCard key={event.id} title={event.title} image={event.image_url} description={event.description} meta={`${event.date}${event.location ? ` · ${event.location}` : ''}`} action={<Link className="text-link" to={`/events/${event.id}`}>View Event →</Link>} />)}</div>}
    </section>}
  </PageFrame>;
}

export function EventDetailPage() {
  const { id } = useParams();
  const { data, loading, error } = useLoad(() => getEvent(id), [id]);
  return <PageFrame title="Events" description="">
    {() => loading ? <LoadingState label="Loading event" /> : error ? <ErrorState>{error}</ErrorState> : !data ? <EmptyState>Event not found.</EmptyState> : <section className="detail-layout page-section">
      {data.image_url && <img className="detail-image" src={data.image_url} alt={data.title} />}
      <div><span className="eyebrow">{data.status}</span><h2>{data.title}</h2><p>{data.description}</p><p className="detail-meta">{data.date}{data.time ? ` · ${String(data.time).slice(0, 5)}` : ''}{data.location ? ` · ${data.location}` : ''}</p>{data.registration_url && <a className="button button-primary" href={data.registration_url} target="_blank" rel="noreferrer">Register</a>}</div>
    </section>}
  </PageFrame>;
}

export function NewsPage() {
  const { data, loading, error } = useLoad(getNews, []);
  return <PageFrame title="News" description="">
    {() => loading ? <LoadingState label="Loading news" /> : error ? <ErrorState>{error}</ErrorState> : !data?.length ? <EmptyState>No news articles have been published yet.</EmptyState> : <section className="page-section content-grid">{data.map((item) => <ItemCard key={item.id} title={item.title} image={item.image_url} description={String(item.content || '').length > 150 ? `${String(item.content).slice(0, 150)}…` : item.content} meta={item.published_at ? new Date(item.published_at).toLocaleDateString() : ''} action={<Link className="text-link" to={`/news/${item.id}`}>Read More →</Link>} />)}</section>}
  </PageFrame>;
}

export function NewsDetailPage() {
  const { id } = useParams();
  const { data, loading, error } = useLoad(() => getNewsArticle(id), [id]);
  return <PageFrame title="News" description="">
    {() => loading ? <LoadingState label="Loading article" /> : error ? <ErrorState>{error}</ErrorState> : !data ? <EmptyState>Article not found.</EmptyState> : <article className="article-detail page-section">
      {data.image_url && <img src={data.image_url} alt={data.title} />}
      <span className="eyebrow">{data.published_at ? new Date(data.published_at).toLocaleDateString() : 'MIVA'}</span>
      <h2>{data.title}</h2><p>{data.content}</p>
    </article>}
  </PageFrame>;
}

export function GalleryPage() {
  const { data, loading, error } = useLoad(getGallery, []);
  const items = Array.isArray(data) ? data : [];
  const albums = ['All', ...new Set(items.map((item) => item.album).filter(Boolean))];
  const [album, setAlbum] = useState('All');
  const visible = album === 'All' ? items : items.filter((item) => item.album === album);
  return <PageFrame title="Gallery" description="">
    {() => <section className="page-section collection-section">
      {albums.length > 1 && <div className="filter-tabs">{albums.map((value) => <button key={value} className={album === value ? 'selected' : ''} onClick={() => setAlbum(value)}>{value}</button>)}</div>}
      {loading ? <LoadingState label="Loading gallery" /> : error ? <ErrorState>{error}</ErrorState> : !visible.length ? <EmptyState>No gallery photos have been published yet.</EmptyState> : <div className="gallery-page-grid">{visible.map((item) => <figure key={item.id}><img src={item.image_url} alt={item.title} loading="lazy"/><figcaption>{item.title}</figcaption></figure>)}</div>}
    </section>}
  </PageFrame>;
}

export function ResourcesPage() {
  const { data, loading, error } = useLoad(() => getResources(), []);
  const items = Array.isArray(data) ? data : [];
  const categories = ['All', ...new Set(items.map((item) => item.category).filter(Boolean))];
  const [category, setCategory] = useState('All');
  const visible = category === 'All' ? items : items.filter((item) => item.category === category);
  return <PageFrame title="Resources" description="">
    {() => <section className="page-section collection-section">
      {categories.length > 1 && <div className="filter-tabs">{categories.map((value) => <button key={value} className={category === value ? 'selected' : ''} onClick={() => setCategory(value)}>{value}</button>)}</div>}
      {loading ? <LoadingState label="Loading resources" /> : error ? <ErrorState>{error}</ErrorState> : !visible.length ? <EmptyState>No resources are available yet.</EmptyState> : <div className="resource-list">{visible.map((item) => <article key={item.id} className="resource-row"><div><span className="content-meta">{item.category}</span><h3>{item.title}</h3>{item.description && <p>{item.description}</p>}</div><a className="button button-outline" href={item.file_url} target="_blank" rel="noreferrer">Open Resource</a></article>)}</div>}
    </section>}
  </PageFrame>;
}


const DEFAULT_WHATSAPP_URL =
  'https://chat.whatsapp.com/DXoElTXSSBSDMIMIOYXvtS?s=cl&p=a&iam=2';

export function ContactPage() {
  return (
    <PageFrame title="Contact" description="">
      {(content) => {
        const email = content.contact_email || 'mivacharity@gmail.com';
        const phone = content.contact_phone || '';
        const address =
          content.contact_address || 'MIVA Headquarters';
        const location = content.contact_location || 'Abuja, Nigeria';
        const hours = content.contact_hours || '';
        const whatsappUrl =
          content.contact_whatsapp_url || DEFAULT_WHATSAPP_URL;

        return (
          <section className="contact-page-grid page-section">
            <div>
              <span className="eyebrow">EMAIL</span>
              <h2>
                <a href={`mailto:${email}`}>{email}</a>
              </h2>
              <p>General inquiries</p>

              {phone && (
                <>
                  <span className="eyebrow">PHONE</span>
                  <h2>
                    <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>
                      {phone}
                    </a>
                  </h2>
                </>
              )}

              {hours && (
                <>
                  <span className="eyebrow">OFFICE HOURS</span>
                  <p>{hours}</p>
                </>
              )}

              <a
                className="button button-primary"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Join Our WhatsApp Community
              </a>
            </div>

            <div>
              <span className="eyebrow">OFFICE</span>
              <h2>{address}</h2>
              <p>{location}</p>
            </div>
          </section>
        );
      }}
    </PageFrame>
  );
}

export function LegalPage({ title, contentKey }) {
  const { data, loading, error } = useLoad(getSiteContent, []);
  const value = (Array.isArray(data) ? data : []).find((item) => item.content_key === contentKey)?.content_value;
  return <PageFrame title={title} description="">
    {() => loading ? <LoadingState /> : error ? <ErrorState>{error}</ErrorState> : <section className="legal-copy page-section">{value ? value.split(/\n\s*\n/).map((paragraph,index)=><p key={index}>{paragraph}</p>) : <EmptyState>This policy is being prepared. Please check back soon.</EmptyState>}</section>}
  </PageFrame>;
}
