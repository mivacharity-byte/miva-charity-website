import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getEvents, getGallery, getNews, getSiteContent } from '../api/services.js';
import Footer from '../components/Footer.jsx';
import SectionTitle from '../components/SectionTitle.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/States.jsx';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function EventCard({ event, featured = false }) {
  return (
    <article className={`event-card${featured ? ' event-card-featured' : ''}`}>
      {event.image_url ? <img className="event-image" src={event.image_url} alt={event.title} loading="lazy" /> : <div className="event-image event-image-empty" />}
      <div className="event-body">
        <span className="pill pill-gold">{formatDate(event.date)}</span>
        <h3>{event.title}</h3>
        <p>{event.description}</p>
        <div className="event-meta">
          {event.time && <span>{String(event.time).slice(0, 5)}</span>}
          {event.location && <span>{event.location}</span>}
        </div>
        <div className="card-actions">
          {event.registration_url ? <a className="button button-primary" href={event.registration_url} target="_blank" rel="noreferrer">Register</a> : <Link className="button button-primary" to={`/events/${event.id}`}>View Event</Link>}
        </div>
      </div>
    </article>
  );
}

function NewsCard({ article }) {
  const excerpt = String(article.content || '').replace(/\s+/g, ' ').trim();
  return (
    <article className="news-card">
      {article.image_url ? <img src={article.image_url} alt={article.title} loading="lazy" /> : <div className="news-image-empty" />}
      <div className="news-card-body">
        <span className="news-date">{formatDate(article.published_at || article.created_at)}</span>
        <h3>{article.title}</h3>
        <p>{excerpt.length > 150 ? `${excerpt.slice(0, 150)}…` : excerpt}</p>
        <Link className="text-link" to={`/news/${article.id}`}>Read More <span aria-hidden="true">→</span></Link>
      </div>
    </article>
  );
}

export default function HomePage() {
  const [data, setData] = useState({ events: [], news: [], gallery: [], content: {} });
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([getEvents(), getNews(), getGallery(), getSiteContent()]).then((results) => {
      if (!active) return;
      const nextErrors = [];
      const valueAt = (index, fallback) => {
        const result = results[index];
        if (result.status === 'fulfilled') return Array.isArray(result.value) ? result.value : fallback;
        nextErrors.push(result.reason?.message || 'A content section could not be loaded');
        return fallback;
      };
      const siteContentRows = valueAt(3, []);
      const content = Object.fromEntries(siteContentRows.map((item) => [item.content_key, item.content_value]));
      setData({
        events: valueAt(0, []),
        news: valueAt(1, []),
        gallery: valueAt(2, []),
        content,
      });
      setErrors(nextErrors);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const upcomingEvents = useMemo(() => data.events
    .filter((event) => ['upcoming', 'ongoing'].includes(event.status))
    .sort((a, b) => new Date(a.date) - new Date(b.date)), [data.events]);
  const featuredEvent = upcomingEvents.find((event) => event.is_featured) || upcomingEvents[0];
  const sideEvents = upcomingEvents.filter((event) => event.id !== featuredEvent?.id).slice(0, 2);
  const articles = data.news.slice(0, 3);
  const galleryItems = data.gallery.slice(0, 8);

  return (
    <>
      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <h1>Serving humanity,<br />inspiring hope,<br />creating impact.</h1>
            <p>Miva Charity &amp; Volunteering Club brings people together to serve communities, support meaningful causes, and create lasting impact through collective action.</p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/contact">Join Us</Link>
              <Link className="button button-outline" to="/events">Explore Our Impact</Link>
            </div>
          </div>
          <div className="hero-visual" aria-label="MIVA volunteers serving the community">
            <img className="hero-shape" src="/assets/hero-shape.svg" alt="" />
            <img className="hero-photo" src="/assets/hero-volunteers.png" alt="Volunteers working together" />
          </div>
        </section>

        <section className="why-section section-pad" id="about">
          <img className="decor decor-why" src="/assets/why-shape.svg" alt="" />
          <div className="section-inner">
            <SectionTitle eyebrow="WHAT WE DO" description="Miva brings volunteers together to support communities, contribute to meaningful causes, and make a positive difference through action." centered />
            <div className="feature-grid">
              <article className="feature-card">
                <div className="feature-icon"><img src="/assets/feature-community.svg" alt="" /></div>
                <h3>Community Development</h3>
                <p>Every initiative is designed and run by students who live in the communities we serve.</p>
              </article>
              <article className="feature-card">
                <div className="feature-icon"><img src="/assets/feature-education.svg" alt="" /></div>
                <h3>Educational Outreach</h3>
                <p>Promoting opportunities and initiatives that support learning, awareness, and community development.</p>
              </article>
              <article className="feature-card">
                <div className="feature-icon"><img src="/assets/feature-humanitarian.svg" alt="" /></div>
                <h3>Humanitarian Efforts</h3>
                <p>Supporting people and communities through collective action and meaningful service.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="story-section" id="story">
          <div className="story-card">
            <div className="story-photo-wrap"><img src="/assets/story-volunteers.png" alt="MIVA volunteers taking part in community service" loading="lazy" /></div>
            <div className="story-copy">
              <span className="eyebrow eyebrow-light">OUR STORY</span>
              <h2>Built on Service. Driven by Community.</h2>
              <p>Miva Charity &amp; Volunteering Club brings students together around a shared commitment to service. Through community engagement and collective action, members turn compassion into practical support for people and communities.</p>
              <Link className="button button-light" to="/about">Learn More About Us</Link>
            </div>
          </div>
        </section>

        <section className="events-section section-pad" id="events">
          <div className="section-topline">
            <div>
              <span className="eyebrow">UPCOMING</span>
              <h2>Discover upcoming opportunities to connect, serve, and make an impact within our communities.</h2>
            </div>
            <Link className="button button-outline small-button" to="/events">View Events</Link>
          </div>
          {loading ? <LoadingState label="Loading events" /> : errors.length && !data.events.length ? <ErrorState>{errors[0]}</ErrorState> : !featuredEvent ? <EmptyState>No upcoming events are available right now.</EmptyState> : (
            <div className="events-layout">
              <EventCard event={featuredEvent} featured />
              <div className="event-side-list">
                {sideEvents.map((event) => <EventCard key={event.id} event={event} />)}
                {!sideEvents.length && <EmptyState>More events will appear here when published.</EmptyState>}
              </div>
            </div>
          )}
        </section>

        <section className="gallery-section" id="gallery">
          <div className="gallery-heading">
            <span className="eyebrow eyebrow-dark">GALLERY</span>
            <p>Moments of service. Stories of impact.<br />A community making a difference.</p>
          </div>
          {loading ? <LoadingState label="Loading gallery" /> : !galleryItems.length ? <EmptyState>No gallery photos have been published yet.</EmptyState> : (
            <div className="gallery-ribbon">
              {galleryItems.map((item, index) => (
                <Link className={`gallery-tile gallery-tile-${index % 6}`} to="/gallery" key={item.id} aria-label={item.title}>
                  <img src={item.image_url} alt={item.title} loading="lazy" />
                </Link>
              ))}
            </div>
          )}
          <Link className="button button-primary gallery-button" to="/gallery">View Full Gallery</Link>
        </section>

        <section className="news-section section-pad" id="news">
          <div className="section-topline">
            <div>
              <span className="eyebrow">LATEST FROM MIVA</span>
              <p>Stay connected with what's happening at Miva.</p>
            </div>
            <Link className="button button-outline small-button" to="/news">View All</Link>
          </div>
          {loading ? <LoadingState label="Loading news" /> : errors.length && !data.news.length ? <ErrorState>{errors[0]}</ErrorState> : !articles.length ? <EmptyState>No news articles have been published yet.</EmptyState> : (
            <div className="news-grid">{articles.map((article) => <NewsCard article={article} key={article.id} />)}</div>
          )}
        </section>

        <section className="join-section" id="join">
          <div className="join-copy">
            <h2>Ready to make an impact?</h2>
            <p>Your time, skills, and passion can help us make a difference. Join our community of volunteers today.</p>
            <Link className="button button-primary" to="/contact">Join Us</Link>
          </div>
          <img src="/assets/heart-hands.png" alt="Hands forming a heart shape" loading="lazy" />
        </section>
      </main>
      <Footer content={data.content} />
    </>
  );
}
