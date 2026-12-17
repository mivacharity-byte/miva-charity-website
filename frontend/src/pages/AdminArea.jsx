
import { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Newspaper,
  CalendarDays,
  Users,
  Images,
  BookOpen,
  Mail,
  Scale,
  Settings,
  LogOut,
  LogIn,
  Bell,
  Menu,
  Plus,
  FilePlus,
  ImagePlus,
  ArrowLeft,
  ArrowRight,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  Check,
  Upload,
  Save,
  Send,
  Circle,
} from 'lucide-react';
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';

import {
  loginAdmin,
  getCurrentAdmin,
  logoutAdmin,
  getEvents,
  getNews,
  getGallery,
  getResources,
  createEvent,
  updateEvent,
  deleteEvent,
  createNews,
  updateNews,
  deleteNews,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  createResource,
  updateResource,
  deleteResource,
  getExecutives,
  getExecutiveSessions,
  getSiteContent,
  createSiteContent,
  updateSiteContent,
  uploadImage,
  uploadResourceFile,
} from '../api/services.js';

import ExecutiveManagement from './ExecutiveManagement.jsx';

const WHATSAPP_GROUP_URL =
  'https://chat.whatsapp.com/DXoElTXSSBSDMIMIOYXvtS?s=cl&p=a&iam=2';

const NAV = [
  { label: 'Dashboard', path: '/admin', Icon: LayoutDashboard },
  { label: 'News', path: '/admin/news', Icon: Newspaper },
  { label: 'Events', path: '/admin/events', Icon: CalendarDays },
  { label: 'Executives', path: '/admin/executives', Icon: Users },
  { label: 'Gallery', path: '/admin/gallery', Icon: Images },
  { label: 'Resources', path: '/admin/resources', Icon: BookOpen },
  { label: 'Contact Settings', path: '/admin/contact', Icon: Mail },
  { label: 'Legal Pages', path: '/admin/legal', Icon: Scale },
];

const titleCase = (s = '') =>
  s.charAt(0).toUpperCase() + s.slice(1);

function AdminShell({ user, children }) {
  const [mobile, setMobile] = useState(false);
  const navigate = useNavigate();

  const name =
    user?.full_name ||
    user?.name ||
    user?.email ||
    'Administrator';

  const initials =
    name
      .split(/[ .@_-]/)
      .filter(Boolean)
      .slice(0, 2)
      .map((x) => x[0].toUpperCase())
      .join('') || 'AD';

  function signOut() {
    logoutAdmin();
    navigate('/admin/login');
  }

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${mobile ? ' open' : ''}`}>
        <Link to="/" className="admin-brand">
          <span className="admin-brand-mark">M</span>
          <span>
            MIVA
            <small>ADMIN PANEL</small>
          </span>
        </Link>

        <div className="admin-nav-label">MANAGE</div>

        <nav>
          {NAV.map(({ label, path, Icon }) => (
            <NavLink
              end={path === '/admin'}
              key={path}
              to={path}
              onClick={() => setMobile(false)}
            >
              <span className="admin-nav-icon">
                <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              </span>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <NavLink to="/admin/settings">
            <span className="admin-nav-icon"><Settings size={19} strokeWidth={1.8} /></span>
            Settings
          </NavLink>

          <button onClick={signOut}>
            <span className="admin-nav-icon"><LogOut size={19} strokeWidth={1.8} /></span>
            Log out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-mobile-toggle"
            onClick={() => setMobile(!mobile)}
          >
            <Menu size={22} />
          </button>

          <div className="admin-top-spacer" />

          <span className="admin-notice"><Bell size={19} /></span>
          <span className="admin-avatar">{initials}</span>

          <div className="admin-user">
            <strong>{name}</strong>
            <small>{user?.role || 'Administrator'}</small>
          </div>
        </header>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}

function AdminPageHead({ crumb, title, subtitle, action }) {
  return (
    <div className="admin-page-head">
      <div>
        <div className="admin-crumb">
          Admin <span>/</span> {crumb}
        </div>

        <h1>{title}</h1>

        {subtitle && <p>{subtitle}</p>}
      </div>

      {action && <div className="admin-head-action">{action}</div>}
    </div>
  );
}

function Stat({ label, value, detail }) {
  return (
    <div className="admin-stat">
      <span>{label}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </div>
  );
}

function Notice({ children, kind = 'info' }) {
  return children ? (
    <div className={`admin-notice-box ${kind}`}>{children}</div>
  ) : null;
}

function useAdminData(loader) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = async () => {
    setLoading(true);
    setError('');

    try {
      const d = await loader();
      setData(Array.isArray(d) ? d : []);
    } catch (e) {
      setError(e.message || 'Unable to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  return { data, loading, error, reload };
}

function AdminDashboard() {
  const ev = useAdminData(getEvents);
  const nw = useAdminData(getNews);
  const ga = useAdminData(getGallery);
  const re = useAdminData(getResources);
  const ex = useAdminData(getExecutives);

  const upcoming = ev.data.filter((x) =>
    ['upcoming', 'ongoing'].includes(x.status)
  );

  const published = nw.data.filter(
    (x) => x.status === 'published'
  );

  const fmtDate = (value) =>
    value
      ? new Date(value).toLocaleDateString(undefined, {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : 'Ã¢â‚¬â€';

  return (
    <>
      <AdminPageHead
        crumb="Dashboard"
        title="Dashboard"
        subtitle="Welcome back. HereÃ¢â‚¬â„¢s an overview of your website activity."
        action={
          <Link
            className="admin-primary admin-link-button"
            to="/admin/events/new"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <Plus size={17} aria-hidden="true" />
            <span>Create New Event</span>
          </Link>
        }
      />

      <div className="admin-stats">
        <Stat
          label="Active News"
          value={nw.loading ? 'Ã¢â‚¬â€' : published.length}
          detail="Published announcements"
        />

        <Stat
          label="Upcoming Events"
          value={ev.loading ? 'Ã¢â‚¬â€' : upcoming.length}
          detail="Scheduled activities"
        />

        <Stat
          label="Executives"
          value={ex.loading ? 'Ã¢â‚¬â€' : ex.data.length}
          detail="Current leadership roster"
        />

        <Stat
          label="Total Visits"
          value="Ã¢â‚¬â€"
          detail="Analytics not connected"
        />
      </div>

      <div className="admin-dashboard-grid admin-dashboard-grid-figma">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Recent Announcements</h2>
              <p>
                Latest news and updates published on the public website.
              </p>
            </div>

            <Link className="admin-text-link" to="/admin/news">
              View all <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {nw.error ? (
            <Notice kind="error">{nw.error}</Notice>
          ) : nw.loading ? (
            <p className="admin-muted">Loading announcementsÃ¢â‚¬Â¦</p>
          ) : published.length ? (
            <div className="admin-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>TITLE</th>
                    <th>DATE</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {published.slice(0, 5).map((x) => (
                    <tr key={x.id}>
                      <td>
                        <strong>{x.title}</strong>
                      </td>

                      <td>
                        {fmtDate(x.published_at || x.created_at)}
                      </td>

                      <td>
                        <span className="admin-status published">
                          Published
                        </span>
                      </td>

                      <td>
                        <Link
                          to={`/admin/news/${x.id}/edit`}
                          className="admin-text-link"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="admin-muted">
              No published announcements yet.
            </p>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Upcoming Events</h2>
              <p>What is coming up next.</p>
            </div>

            <Link className="admin-text-link" to="/admin/events">
              Manage <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {ev.error ? (
            <Notice kind="error">{ev.error}</Notice>
          ) : ev.loading ? (
            <p className="admin-muted">Loading eventsÃ¢â‚¬Â¦</p>
          ) : upcoming.length ? (
            <div className="admin-upcoming-list">
              {upcoming.slice(0, 4).map((x, i) => (
                <article key={x.id}>
                  <span className="admin-date-tile">
                    <strong>
                      {x.date
                        ? new Date(x.date).getDate()
                        : String(i + 1).padStart(2, '0')}
                    </strong>

                    <small>
                      {x.date
                        ? new Date(x.date).toLocaleDateString(
                            undefined,
                            { month: 'short' }
                          )
                        : 'TBD'}
                    </small>
                  </span>

                  <div>
                    <strong>{x.title}</strong>
                    <small>
                      {x.location || 'Venue to be announced'}
                    </small>
                  </div>

                  <Link
                    to={`/admin/events/${x.id}/edit`}
                    aria-label={`Edit ${x.title}`}
                  >
                    <MoreHorizontal size={19} aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <p className="admin-muted">
              No upcoming events scheduled.
            </p>
          )}
        </section>

        <section className="admin-panel admin-quick-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Quick Actions</h2>
              <p>Shortcuts to common tasks.</p>
            </div>
          </div>

          <div className="admin-quick-actions admin-quick-actions-grid">
            <Link to="/admin/news/new" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <FilePlus size={19} aria-hidden="true" />
              <span>Add News</span>
            </Link>

            <Link to="/admin/events/new" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <CalendarDays size={19} aria-hidden="true" />
              <span>Add Event</span>
            </Link>

            <Link to="/admin/gallery/new" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ImagePlus size={19} aria-hidden="true" />
              <span>Upload Photo</span>
            </Link>

            <Link to="/admin/resources/new" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <FilePlus size={19} aria-hidden="true" />
              <span>Add Resource</span>
            </Link>
          </div>
        </section>
      </div>

      <div className="admin-dashboard-footnote">
        Content summary: {ga.loading ? 'Ã¢â‚¬Â¦' : ga.data.length} gallery items
        {' Ã‚Â· '}
        {re.loading ? 'Ã¢â‚¬Â¦' : re.data.length} resources
      </div>
    </>
  );
}

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      await loginAdmin(email, password);
      nav('/admin');
    } catch (err) {
      setError(
        err.message || 'Sign in failed. Check your email and password.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-auth">
      <div className="admin-auth-brand">
        <Link to="/" className="admin-brand">
          <span className="admin-brand-mark">M</span>
          <span>
            MIVA
            <small>ADMIN</small>
          </span>
        </Link>

        <div className="admin-auth-promo">
          <span className="admin-eyebrow">
            MIVA CHARITY & VOLUNTEERING CLUB
          </span>

          <h1>Manage the Miva website in minutes.</h1>

          <p>
            Publish news, schedule events, update the leadership team
            and manage the gallery, all without touching any code.
          </p>

          <small>Executive Council access only.</small>
        </div>
      </div>

      <div className="admin-auth-form">
        <form onSubmit={submit}>
          <span className="admin-eyebrow">ADMIN PANEL</span>

          <h2>Welcome back</h2>

          <p>
            Sign in with your Executive Council account to manage the website.
          </p>

          <Notice kind="error">{error}</Notice>

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@mivacharity.org"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </label>

          <div className="admin-auth-row">
            <label className="admin-check">
              <input type="checkbox" />
              Keep me signed in
            </label>

            <Link to="/admin/forgot-password">
              Forgot password?
            </Link>
          </div>

          <button className="admin-primary" disabled={busy}>
            {busy ? 'Signing in…' : <><LogIn size={16} aria-hidden="true" /> Sign In</>}
          </button>

          <small>
            For your security, sessions expire after 60 minutes of inactivity.
          </small>

          <Link to="/" className="admin-back-site">
            <ArrowLeft size={16} aria-hidden="true" /> Back to website
          </Link>
        </form>
      </div>
    </div>
  );
}

function AdminList({
  type,
  loader,
  createPath,
  fields,
  remove,
  editPath,
  extraAction,
}) {
  const { data, loading, error, reload } = useAdminData(loader);

  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const filtered = data.filter((item) =>
    fields.some((k) =>
      String(item[k] ?? '').toLowerCase().includes(query.toLowerCase())
    )
  );

  async function del() {
    if (!deleting) return;

    setBusy(true);

    try {
      await remove(deleting.id);
      setMessage('Item deleted.');
      setDeleting(null);
      reload();
    } catch (e) {
      setMessage(e.message || 'Delete failed.');
    } finally {
      setBusy(false);
    }
  }

  const counts = {
    all: data.length,
    published: data.filter((x) => x.status === 'published').length,
    draft: data.filter((x) => x.status === 'draft').length,
  };

  return (
    <>
      <AdminPageHead
        crumb={type}
        title={type}
        subtitle={
          type === 'News'
            ? 'Create, edit and publish news and announcements.'
            : `Manage your ${type.toLowerCase()} on the public website.`
        }
        action={
          <>
            {extraAction}
            <Link
              className="admin-primary admin-link-button"
              to={createPath}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <Plus size={17} aria-hidden="true" />{' '}
              {type === 'News'
                ? 'Create News Post'
                : type === 'Events'
                  ? 'Create Event'
                  : type === 'Gallery'
                    ? 'Upload One Photo'
                    : 'Add Resource'}
            </Link>
          </>
        }
      />

      <div className="admin-stats admin-stats-small">
        <Stat label="All" value={counts.all} />
        <Stat label="Published" value={counts.published} />
        <Stat label="Draft" value={counts.draft} />
      </div>

      <section className="admin-panel admin-list-panel">
        <div className="admin-list-tools">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${type.toLowerCase()}Ã¢â‚¬Â¦`}
          />

          <select aria-label="Sort items" defaultValue="newest">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        <Notice>{message}</Notice>
        <Notice kind="error">{error}</Notice>

        {loading ? (
          <p className="admin-muted">
            Loading {type.toLowerCase()}Ã¢â‚¬Â¦
          </p>
        ) : !filtered.length ? (
          <div className="admin-empty">
            <strong>No {type.toLowerCase()} found</strong>
            <p>Items you add will appear here.</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>TITLE</th>
                  <th>DETAIL</th>
                  <th>STATUS</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>
                        {item.title || item.name || 'Untitled'}
                      </strong>

                      <small>
                        {item.created_at
                          ? new Date(item.created_at).toLocaleDateString()
                          : ''}
                      </small>
                    </td>

                    <td>
                      {item.category ||
                        item.date ||
                        item.album ||
                        item.file_url ||
                        'Ã¢â‚¬â€'}
                    </td>

                    <td>
                      <span
                        className={`admin-status ${
                          item.status || 'published'
                        }`}
                      >
                        {titleCase(item.status || 'Published')}
                      </span>
                    </td>

                    <td className="admin-row-actions">
                      <Link to={editPath(item.id)} aria-label={`Edit ${item.title || item.name || 'item'}`}>
                        <Pencil size={15} aria-hidden="true" />
                        <span>Edit</span>
                      </Link>
                      <button type="button" onClick={() => setDeleting(item)}>
                        <Trash2 size={15} aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {deleting && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <h2>
              Delete this {type.toLowerCase().replace(/s$/, '')}?
            </h2>

            <p>
              <strong>{deleting.title || deleting.name}</strong> will be
              removed from the website and this list. This cannot be undone.
            </p>

            <div>
              <button
                className="admin-secondary"
                onClick={() => setDeleting(null)}
              >
                Cancel
              </button>

              <button
                className="admin-danger"
                disabled={busy}
                onClick={del}
              >
                {busy ? 'Deleting…' : <><Trash2 size={15} aria-hidden="true" /> Delete</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/*
 * Admin editor
 *
 * News publication dates are stored by the API as a datetime, but an HTML
 * date input expects YYYY-MM-DD. We convert the value when loading the
 * article and send the selected date back as YYYY-MM-DD when saving.
 */
function AdminEditor({ type, load, save, back, fields }) {
  const { id } = useParams();
  const edit = Boolean(id);
  const isNews = type === 'News post';

  const [form, setForm] = useState({ status: 'published' });
  const [loading, setLoading] = useState(edit);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadNote, setUploadNote] = useState('');

  useEffect(() => {
    let active = true;

    if (!edit) {
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError('');

    async function loadRecord() {
      try {
        if (typeof load !== 'function') {
          throw new Error(`Unable to load this ${type.toLowerCase()}.`);
        }

        const record = await load(id);

        if (!record) {
          throw new Error(`${type} not found.`);
        }

        if (!active) return;

        // Convert API datetime values into the YYYY-MM-DD format required
        // by HTML date inputs. This keeps the saved date prefilled.
        const normalizedRecord = { ...record };

        fields.forEach((field) => {
          if (field.type === 'date') {
            const value = record[field.key];

            normalizedRecord[field.key] = value
              ? String(value).slice(0, 10)
              : '';
          }
        });

        setForm(normalizedRecord);
      } catch (err) {
        if (active) {
          setError(err.message || `Unable to load ${type.toLowerCase()}.`);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadRecord();

    return () => {
      active = false;
    };
  }, [id]);

  const set = (key, value) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  async function handleFile(field, file) {
    if (!file) return;

    setUploading(true);
    setError('');
    setUploadNote('Uploading securelyÃ¢â‚¬Â¦');

    try {
      const result =
        field === 'image_url'
          ? await uploadImage(file)
          : await uploadResourceFile(file);

      const uploadedUrl = result.secure_url || result.url;

      if (!uploadedUrl) {
        throw new Error('The upload completed but no file URL was returned.');
      }

      set(field, uploadedUrl);
      setUploadNote(`Uploaded: ${file.name}`);
    } catch (err) {
      setUploadNote('');
      setError(
        err.message ||
          'Upload failed. Check the API deployment and try again.'
      );
    } finally {
      setUploading(false);
    }
  }

  async function submit(event) {
    event.preventDefault();

    if (busy || uploading) return;

    setError('');

    if (
      isNews &&
      form.status === 'published' &&
      !form.published_at
    ) {
      setError(
        'Choose a publication date before publishing this news post.'
      );
      return;
    }

    if (isNews && form.published_at) {
      const datePattern = /^\d{4}-\d{2}-\d{2}$/;

      if (!datePattern.test(form.published_at)) {
        setError('Enter a valid publication date.');
        return;
      }
    }

    setBusy(true);

    try {
      let payload = { ...form };

      if (isNews) {
        /*
         * Send the manually selected date to the backend.
         * Do not generate a new date from the current time.
         * When the article is a draft and has no date, send null.
         */
        payload = {
          ...payload,
          published_at: form.published_at || null,
        };
      }

      // Navigate away after the API confirms the save succeeded.
      // A successful save may legitimately return undefined.
      await save(edit ? id : null, payload);
      window.location.assign(back);
    } catch (err) {
      setError(err.message || 'Unable to save. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminPageHead
        crumb={`${type} / ${edit ? 'Edit' : 'Create'}`}
        title={`${edit ? 'Edit' : 'Create'} ${type}`}
        subtitle={`${edit ? 'Update' : 'Add'} the details for this ${type.toLowerCase()}.`}
      />

      {loading ? (
        <p className="admin-muted">LoadingÃ¢â‚¬Â¦</p>
      ) : (
        <form
          className="admin-editor admin-panel"
          onSubmit={submit}
        >
          <Notice kind="error">{error}</Notice>

          {fields.map((field) => (
            <label
              key={field.key}
              className={field.wide ? 'wide' : ''}
            >
              {field.label}

              {field.type === 'textarea' ? (
                <textarea
                  rows={field.rows || 5}
                  value={form[field.key] || ''}
                  onChange={(event) =>
                    set(field.key, event.target.value)
                  }
                  required={field.required}
                />
              ) : field.type === 'select' ? (
                <select
                  value={form[field.key] ?? field.options[0]}
                  onChange={(event) =>
                    set(field.key, event.target.value)
                  }
                >
                  {field.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : field.type === 'file' ? (
                <>
                  <input
                    type="file"
                    accept={field.accept}
                    onChange={(event) =>
                      handleFile(field.key, event.target.files?.[0])
                    }
                    disabled={uploading}
                    required={field.required && !form[field.key]}
                  />

                  {form[field.key] && (
                    <small className="admin-upload-current">
                      {field.key === 'image_url' ? (
                        <img
                          src={form[field.key]}
                          alt="Selected upload preview"
                        />
                      ) : (
                        <a
                          href={form[field.key]}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View uploaded file
                        </a>
                      )}
                    </small>
                  )}

                  {uploadNote && <small>{uploadNote}</small>}
                </>
              ) : (
                <input
                  type={field.type || 'text'}
                  value={form[field.key] ?? ''}
                  onChange={(event) =>
                    set(field.key, event.target.value)
                  }
                  required={field.required}
                  placeholder={field.placeholder || ''}
                />
              )}
            </label>
          ))}

          <div className="admin-editor-actions">
            <Link
              className="admin-secondary admin-link-button"
              to={back}
            >
              <X size={16} aria-hidden="true" />{' '}
              Cancel
            </Link>

            <button
              className="admin-primary"
              type="submit"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              disabled={busy || uploading}
            >
              {uploading ? (
                <>Uploading…</>
              ) : busy ? (
                <>Saving…</>
              ) : edit ? (
                <><Save size={16} aria-hidden="true" /> Save Changes</>
              ) : (
                <><Send size={16} aria-hidden="true" /> Publish</>
              )}
            </button>
          </div>
        </form>
      )}
    </>
  );
}


const eventFields = [
  {
    key: 'title',
    label: 'Event title *',
    required: true,
  },
  {
    key: 'description',
    label: 'Short description',
    type: 'textarea',
    wide: true,
  },
  {
    key: 'date',
    label: 'Date *',
    type: 'date',
    required: true,
  },
  {
    key: 'time',
    label: 'Start time',
    type: 'time',
  },
  {
    key: 'location',
    label: 'Venue *',
    required: true,
  },
  {
    key: 'registration_url',
    label: 'Registration URL',
  },
  {
    key: 'image_url',
    label: 'Upload event cover image',
    type: 'file',
    accept: 'image/jpeg,image/png,image/webp',
    wide: true,
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: [
      'draft',
      'upcoming',
      'ongoing',
      'completed',
      'cancelled',
    ],
  },
];

const newsFields = [
  { key: 'title', label: 'Post title *', required: true },
  {
    key: 'content',
    label: 'Article content',
    type: 'textarea',
    wide: true,
    rows: 10,
  },
  {
    key: 'published_at',
    label: 'Publication date *',
    type: 'date',
    wide: true,
  },
  {
    key: 'image_url',
    label: 'Upload news cover image',
    type: 'file',
    accept: 'image/jpeg,image/png,image/webp',
    wide: true,
  },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: ['draft', 'published'],
  },
];

const galleryFields = [
  { key: 'title', label: 'Photo title *', required: true },
  {
    key: 'description',
    label: 'Description',
    type: 'textarea',
    wide: true,
  },
  {
    key: 'image_url',
    label: 'Upload image *',
    type: 'file',
    accept: 'image/jpeg,image/png,image/webp',
    required: true,
    wide: true,
  },
  { key: 'album', label: 'Album' },
  {
    key: 'is_featured',
    label: 'Featured',
    type: 'select',
    options: ['false', 'true'],
  },
];

const resourceFields = [
  { key: 'title', label: 'Resource title *', required: true },
  {
    key: 'description',
    label: 'Description',
    type: 'textarea',
    wide: true,
  },
  { key: 'category', label: 'Category *', required: true },
  {
    key: 'file_url',
    label: 'Upload PDF or document *',
    type: 'file',
    accept: '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt',
    required: true,
    wide: true,
  },
];

function AdminEvents() {
  return (
    <AdminList
      type="Events"
      loader={getEvents}
      fields={['title', 'location', 'status']}
      createPath="/admin/events/new"
      editPath={(id) => `/admin/events/${id}/edit`}
      remove={deleteEvent}
    />
  );
}

function AdminNews() {
  return (
    <AdminList
      type="News"
      loader={getNews}
      fields={['title', 'content', 'status']}
      createPath="/admin/news/new"
      editPath={(id) => `/admin/news/${id}/edit`}
      remove={deleteNews}
    />
  );
}

function AdminGallery() {
  return (
    <AdminList
      type="Gallery"
      loader={getGallery}
      fields={['title', 'album', 'description']}
      createPath="/admin/gallery/new"
      editPath={(id) => `/admin/gallery/${id}/edit`}
      remove={deleteGalleryItem}
      extraAction={
        <Link
          className="admin-secondary admin-link-button"
          to="/admin/gallery/bulk"
        >
          <Upload size={16} aria-hidden="true" />{' '}
          Bulk Upload
        </Link>
      }
    />
  );
}

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

function fileIsAllowedImage(file) {
  const lowerName = file.name.toLowerCase();
  return (
    ALLOWED_IMAGE_TYPES.includes(file.type) ||
    ALLOWED_IMAGE_EXTENSIONS.some((extension) => lowerName.endsWith(extension))
  );
}

function readFilePreview(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Could not preview ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

function AdminGalleryBulkUpload() {
  const navigate = useNavigate();
  const [album, setAlbum] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState([]);
  const [selectionErrors, setSelectionErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ completed: 0, total: 0 });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function selectFiles(event) {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = '';
    setSelectionErrors([]);
    setError('');
    setMessage('');

    const accepted = [];
    const rejected = [];

    for (const file of selectedFiles) {
      if (!fileIsAllowedImage(file)) {
        rejected.push(`${file.name}: use JPG, JPEG, PNG or WebP.`);
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        rejected.push(`${file.name}: file exceeds the 8 MB limit.`);
        continue;
      }

      try {
        const preview = await readFilePreview(file);
        const title = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        accepted.push({
          id: `${file.name}-${file.lastModified}-${Math.random()}`,
          file,
          preview,
          title,
          status: 'ready',
          itemError: '',
        });
      } catch (previewError) {
        rejected.push(previewError.message);
      }
    }

    if (accepted.length) {
      setItems((current) => [...current, ...accepted]);
    }
    setSelectionErrors(rejected);
  }

  function updateItem(id, changes) {
    setItems((current) =>
      current.map((item) => item.id === id ? { ...item, ...changes } : item)
    );
  }

  function removeItem(id) {
    if (busy) return;
    setItems((current) => current.filter((item) => item.id !== id));
  }

  async function uploadAll() {
    const cleanAlbum = album.trim();
    if (!cleanAlbum) {
      setError('Enter an album name before uploading.');
      return;
    }

    const pending = items.filter((item) => item.status !== 'uploaded');
    if (!pending.length) {
      setMessage('All selected photos have already been uploaded.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');
    setProgress({ completed: 0, total: pending.length });

    let succeeded = 0;
    let failed = 0;

    for (let index = 0; index < pending.length; index += 1) {
      const item = pending[index];
      updateItem(item.id, { status: 'uploading', itemError: '' });

      try {
        const uploaded = await uploadImage(item.file);
        const imageUrl = uploaded?.secure_url || uploaded?.url;
        if (!imageUrl) {
          throw new Error('The image service did not return an image URL.');
        }

        await createGalleryItem({
          title: item.title.trim() || item.file.name,
          description: description.trim(),
          image_url: imageUrl,
          album: cleanAlbum,
          is_featured: false,
        });

        succeeded += 1;
        updateItem(item.id, { status: 'uploaded', itemError: '' });
      } catch (uploadError) {
        failed += 1;
        updateItem(item.id, {
          status: 'failed',
          itemError: uploadError.message || 'Upload failed.',
        });
      }

      setProgress({ completed: index + 1, total: pending.length });
    }

    setBusy(false);
    if (failed) {
      setMessage(
        `${succeeded} photo(s) uploaded successfully; ${failed} failed. Successful photos are already saved. You can retry the failed ones.`
      );
    } else {
      setMessage(`${succeeded} photo(s) uploaded successfully to "${cleanAlbum}".`);
    }
  }

  const pendingCount = items.filter((item) => item.status !== 'uploaded').length;
  const uploadedCount = items.filter((item) => item.status === 'uploaded').length;

  return (
    <>
      <AdminPageHead
        crumb="Gallery / Bulk Upload"
        title="Bulk Upload Photos"
        subtitle="Upload several pictures into one gallery album. Each picture becomes its own gallery entry."
        action={
          <Link className="admin-secondary admin-link-button" to="/admin/gallery" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Gallery
          </Link>
        }
      />

      <section className="admin-panel" style={{ padding: 24 }}>
        <div className="admin-editor" style={{ margin: 0 }}>
          <label>
            Album name *
            <input
              value={album}
              onChange={(event) => setAlbum(event.target.value)}
              placeholder="e.g. Pad A Girl Outreach Ã¢â‚¬â€œ December 2026"
              required
              disabled={busy}
            />
          </label>

          <label className="wide">
            Shared description (optional)
            <textarea
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="A short description shared by all photos in this upload."
              disabled={busy}
            />
          </label>

          <label className="wide">
            Select pictures *
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              multiple
              onChange={selectFiles}
              disabled={busy}
            />
            <small>JPG, JPEG, PNG or WebP. Maximum 8 MB per image.</small>
          </label>
        </div>

        <Notice kind="error">{error}</Notice>
        {selectionErrors.map((itemError) => (
          <Notice kind="error" key={itemError}>{itemError}</Notice>
        ))}
        <Notice>{message}</Notice>

        {items.length > 0 && (
          <>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
                margin: '22px 0 14px',
              }}
            >
              <div>
                <strong>{items.length} selected</strong>
                <small style={{ display: 'block', color: '#64748b', marginTop: 4 }}>
                  {uploadedCount} uploaded Ã‚Â· {pendingCount} remaining
                </small>
              </div>
              <button
                type="button"
                className="admin-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
                onClick={uploadAll}
                disabled={busy || !pendingCount || !album.trim()}
              >
                {busy ? (
                  `Uploading ${progress.completed} of ${progress.total}…`
                ) : pendingCount ? (
                  <><Upload size={16} aria-hidden="true" /> Upload {pendingCount} Photo(s)</>
                ) : (
                  <><Check size={16} aria-hidden="true" /> All Photos Uploaded</>
                )}
              </button>
            </div>

            {busy && (
              <div
                role="status"
                style={{
                  height: 8,
                  background: '#e2e8f0',
                  borderRadius: 20,
                  overflow: 'hidden',
                  marginBottom: 18,
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${progress.total ? (progress.completed / progress.total) * 100 : 0}%`,
                    background: '#0b8f64',
                    transition: 'width 180ms ease',
                  }}
                />
              </div>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                gap: 16,
              }}
            >
              {items.map((item) => (
                <article
                  key={item.id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    padding: 12,
                    minWidth: 0,
                  }}
                >
                  <img
                    src={item.preview}
                    alt={item.title}
                    style={{
                      width: '100%',
                      height: 145,
                      objectFit: 'cover',
                      borderRadius: 8,
                      display: 'block',
                      marginBottom: 10,
                    }}
                  />
                  <label style={{ display: 'block' }}>
                    Photo title
                    <input
                      value={item.title}
                      onChange={(event) => updateItem(item.id, { title: event.target.value })}
                      disabled={busy || item.status === 'uploaded'}
                    />
                  </label>
                  <div style={{ marginTop: 8, fontSize: 13 }}>
                    {item.status === 'uploaded' ? (
                      <span style={{ color: '#087443', display: 'inline-flex', alignItems: 'center', gap: 5 }}><Check size={14} aria-hidden="true" /> Uploaded</span>
                    ) : item.status === 'uploading' ? (
                      <span>UploadingÃ¢â‚¬Â¦</span>
                    ) : item.status === 'failed' ? (
                      <span style={{ color: '#b42318' }}>Failed: {item.itemError}</span>
                    ) : (
                      <span style={{ color: '#64748b' }}>Ready to upload</span>
                    )}
                  </div>
                  {item.status !== 'uploaded' && !busy && (
                    <button
                      type="button"
                      className="admin-secondary"
                      onClick={() => removeItem(item.id)}
                      style={{ marginTop: 10 }}
                    >
                      <Trash2 size={15} aria-hidden="true" /> Remove
                    </button>
                  )}
                </article>
              ))}
            </div>
          </>
        )}

        {items.length === 0 && (
          <div className="admin-empty" style={{ marginTop: 20 }}>
            <strong>No pictures selected yet</strong>
            <p>Choose multiple images above to preview them before uploading.</p>
          </div>
        )}

        <div className="admin-editor-actions" style={{ marginTop: 24 }}>
          <Link className="admin-secondary admin-link-button" to="/admin/gallery">
            Cancel
          </Link>
          {uploadedCount > 0 && pendingCount === 0 && (
            <button
              type="button"
              className="admin-primary"
              onClick={() => navigate('/admin/gallery')}
            >
              <Check size={16} aria-hidden="true" /> Finish
            </button>
          )}
        </div>
      </section>
    </>
  );
}

function AdminResources() {
  return (
    <AdminList
      type="Resources"
      loader={getResources}
      fields={['title', 'category', 'description']}
      createPath="/admin/resources/new"
      editPath={(id) => `/admin/resources/${id}/edit`}
      remove={deleteResource}
    />
  );
}

const LEGAL_PAGES = [
  ['privacy_policy', 'Privacy Policy'],
  ['cookie_policy', 'Cookie Policy'],
  ['terms_and_conditions', 'Terms & Conditions'],
];

function AdminLegalPages() {
  const [rows, setRows] = useState([]);
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function refresh() {
    setLoading(true);
    setError('');

    try {
      const data = await getSiteContent();
      const list = Array.isArray(data) ? data : [];

      setRows(list);

      setValues(
        Object.fromEntries(
          LEGAL_PAGES.map(([key]) => [
            key,
            list.find((x) => x.content_key === key)?.content_value || '',
          ])
        )
      );
    } catch (e) {
      setError(e.message || 'Unable to load legal content.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function saveAll(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');

    try {
      for (const [key, label] of LEGAL_PAGES) {
        const existing = rows.find((x) => x.content_key === key);
        const content_value = (values[key] || '').trim();

        if (!content_value) {
          throw new Error(`Please enter content for ${label}.`);
        }

        if (existing) {
          await updateSiteContent(existing.id, { content_value });
        } else {
          await createSiteContent({ content_key: key, content_value });
        }
      }

      setMessage('All legal pages have been saved.');
      await refresh();
    } catch (e) {
      setError(e.message || 'Unable to save legal pages.');
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminPageHead
        crumb="Legal Pages"
        title="Legal Pages"
        subtitle="Edit the policy text displayed on the public website. Use clear headings and paragraphs."
      />

      <form
        className="admin-panel admin-editor"
        onSubmit={saveAll}
      >
        <Notice kind="error">{error}</Notice>
        <Notice>{message}</Notice>

        {loading ? (
          <p className="admin-muted">Loading legal contentÃ¢â‚¬Â¦</p>
        ) : (
          LEGAL_PAGES.map(([key, label]) => (
            <label className="wide" key={key}>
              {label}

              <textarea
                rows={12}
                value={values[key] || ''}
                onChange={(e) =>
                  setValues((v) => ({
                    ...v,
                    [key]: e.target.value,
                  }))
                }
                placeholder={`Write the ${label.toLowerCase()} here. Include only policies approved by the club.`}
              />

              <small>
                Use blank lines to separate sections. Content is shown on
                the corresponding public page.
              </small>
            </label>
          ))
        )}

        {!loading && (
          <div className="admin-editor-actions">
            <button
              className="admin-primary"
              type="submit"
              disabled={busy}
            >
              {busy ? 'Saving…' : <><Save size={16} aria-hidden="true" /> Save Legal Pages</>}
            </button>
          </div>
        )}
      </form>
    </>
  );
}

/* CONTACT SETTINGS */

const CONTACT_FIELDS = [
  {
    key: 'contact_email',
    label: 'Official Email',
    type: 'email',
    defaultValue: 'mivacharity@gmail.com',
    required: true,
  },
  {
    key: 'contact_phone',
    label: 'Phone Number',
    type: 'tel',
    defaultValue: '',
  },
  {
    key: 'contact_address',
    label: 'Office Address',
    type: 'text',
    defaultValue: 'MIVA Headquarters',
    required: true,
  },
  {
    key: 'contact_location',
    label: 'City / Location',
    type: 'text',
    defaultValue: 'Abuja, Nigeria',
    required: true,
  },
  {
    key: 'contact_hours',
    label: 'Office Hours',
    type: 'text',
    defaultValue: '',
  },
  {
    key: 'contact_whatsapp_url',
    label: 'WhatsApp Group Link',
    type: 'url',
    defaultValue: WHATSAPP_GROUP_URL,
    required: true,
  },
  {
    key: 'social_x_url',
    label: 'X Profile URL',
    type: 'url',
    defaultValue: '',
  },
  {
    key: 'social_instagram_url',
    label: 'Instagram URL',
    type: 'url',
    defaultValue: '',
  },
  {
    key: 'social_youtube_url',
    label: 'YouTube URL',
    type: 'url',
    defaultValue: '',
  },
  {
    key: 'social_linkedin_url',
    label: 'LinkedIn URL',
    type: 'url',
    defaultValue: '',
  },
];

function AdminContactSettings() {
  const [rows, setRows] = useState([]);
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function refresh() {
    setLoading(true);
    setError('');

    try {
      const data = await getSiteContent();
      const list = Array.isArray(data) ? data : [];

      setRows(list);

      const initialValues = Object.fromEntries(
        CONTACT_FIELDS.map((field) => [
          field.key,
          list.find((item) => item.content_key === field.key)
            ?.content_value ?? field.defaultValue,
        ])
      );

      setValues(initialValues);
    } catch (err) {
      setError(err.message || 'Unable to load contact settings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  function updateValue(key, value) {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function saveSettings(event) {
    event.preventDefault();

    setBusy(true);
    setError('');
    setMessage('');

    try {
      const currentRows = [...rows];

      for (const field of CONTACT_FIELDS) {
        const content_value = (values[field.key] || '').trim();

        if (field.required && !content_value) {
          throw new Error(`${field.label} is required.`);
        }

        const existing = currentRows.find(
          (item) => item.content_key === field.key
        );

        if (existing) {
          await updateSiteContent(existing.id, { content_value });
        } else {
          await createSiteContent({
            content_key: field.key,
            content_value,
          });
        }
      }

      setMessage('Contact settings saved successfully.');
      await refresh();
    } catch (err) {
      setError(
        err.message ||
          'Unable to save all contact settings. Please try again.'
      );

      await refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminPageHead
        crumb="Contact Settings"
        title="Contact Settings"
        subtitle="Manage the official contact information displayed across the public website."
      />

      <form
        className="admin-panel admin-editor"
        onSubmit={saveSettings}
      >
        <Notice kind="error">{error}</Notice>
        <Notice>{message}</Notice>

        {loading ? (
          <p className="admin-muted">Loading contact settingsÃ¢â‚¬Â¦</p>
        ) : (
          <>
            <div className="admin-panel-head">
              <div>
                <h2>Official Contact Information</h2>
                <p>
                  These details appear on the Contact page and website footer.
                </p>
              </div>
            </div>

            <div className="admin-settings-fields">
              {CONTACT_FIELDS.map((field) => (
                <label key={field.key}>
                  {field.label}

                  <input
                    type={field.type}
                    value={values[field.key] ?? ''}
                    onChange={(event) =>
                      updateValue(field.key, event.target.value)
                    }
                    required={Boolean(field.required)}
                    placeholder={
                      field.defaultValue ||
                      `Enter ${field.label.toLowerCase()}`
                    }
                  />
                </label>
              ))}
            </div>

            <div className="admin-editor-actions">
              <button
                className="admin-primary"
                type="submit"
                disabled={busy || loading}
              >
                {busy ? 'Saving…' : <><Save size={16} aria-hidden="true" /> Save Contact Settings</>}
              </button>
            </div>
          </>
        )}
      </form>
    </>
  );
}

function AdminExecutives() {
  return <ExecutiveManagement />;
}

function AdminSettings({ user }) {
  const name = user?.full_name || user?.name || '';
  const email = user?.email || '';
  const role = user?.role || 'Administrator';

  return (
    <>
      <AdminPageHead
        crumb="Settings"
        title="Settings"
        subtitle="Manage your profile, password and account security."
      />

      <div className="admin-settings-layout">
        <div className="admin-settings-main">
          <section className="admin-panel">
            <div className="admin-panel-head">
              <div>
                <h2>Profile</h2>
                <p>Your account information.</p>
              </div>
            </div>

            <div className="admin-profile-row">
              <span className="admin-profile-avatar">
                {name
                  .split(' ')
                  .map((x) => x[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase() || 'AD'}
              </span>

              <div>
                <strong>{name || 'Administrator'}</strong>
                <small>
                  Profile photo and personal details are managed by your
                  administrator.
                </small>
              </div>
            </div>

            <div className="admin-settings-fields">
              <label>
                Full name
                <input value={name} readOnly />
              </label>

              <label>
                Email address
                <input value={email} readOnly />
              </label>

              <label className="wide">
                Designation
                <input value={role} readOnly />
              </label>
            </div>

            <p className="admin-settings-hint">
              Profile editing is not enabled by the connected backend.
            </p>

            <button className="admin-primary" disabled>
              Save changes
            </button>
          </section>

          <section className="admin-panel">
            <div className="admin-panel-head">
              <div>
                <h2>Change password</h2>
                <p>Use a strong password to keep your account secure.</p>
              </div>
            </div>

            <div className="admin-settings-fields">
              <label className="wide">
                Current password
                <input
                  type="password"
                  placeholder="Enter your current password"
                  disabled
                />
              </label>

              <label>
                New password
                <input
                  type="password"
                  placeholder="Enter a new password"
                  disabled
                />
              </label>

              <label>
                Confirm new password
                <input
                  type="password"
                  placeholder="Repeat the new password"
                  disabled
                />
              </label>
            </div>

            <p className="admin-settings-hint">
              Password updates require a password-change endpoint from the
              backend.
            </p>

            <button className="admin-primary" disabled>
              Update password
            </button>
          </section>
        </div>

        <aside className="admin-settings-aside">
          <section className="admin-panel">
            <h2>Security</h2>

            <p className="admin-muted">
              Your admin session is protected by the API authentication token.
            </p>

            <div className="admin-security-note">
              Sessions expire after inactivity. You may need to sign in again
              when your session expires.
            </div>

            <h3>Active session</h3>

            <div className="admin-session-item">
              <Circle size={9} fill="currentColor" aria-hidden="true" />
              <div>
                <strong>This browser</strong>
                <small>Current admin session</small>
              </div>
              <em>This device</em>
            </div>

            <button
              className="admin-outline-danger"
              onClick={() => {
                logoutAdmin();
                window.location.href = '/admin/login';
              }}
            >
              <LogOut size={16} aria-hidden="true" /> Sign out
            </button>
          </section>
        </aside>
      </div>
    </>
  );
}

export default function AdminArea() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const location = useLocation();

  useEffect(() => {
    if (
      location.pathname === '/admin/login' ||
      location.pathname.startsWith('/admin/forgot-password')
    ) {
      setChecking(false);
      return;
    }

    getCurrentAdmin()
      .then(setUser)
      .catch(() => {
        logoutAdmin();
        setUser(null);
      })
      .finally(() => setChecking(false));
  }, [location.pathname]);

  if (location.pathname === '/admin/login') {
    return <AdminLogin />;
  }

  if (location.pathname === '/admin/forgot-password') {
    return (
      <div className="admin-auth">
        <div className="admin-auth-brand">
          <Link to="/" className="admin-brand">
            MIVA
            <small>ADMIN</small>
          </Link>

          <div className="admin-auth-promo">
            <h1>Manage the Miva website in minutes.</h1>
          </div>
        </div>

        <div className="admin-auth-form">
          <form onSubmit={(e) => e.preventDefault()}>
            <h2>Forgot your password?</h2>

            <p>
              Enter the email linked to your account and contact your
              administrator to request a reset link.
            </p>

            <label>
              Email address
              <input
                type="email"
                placeholder="you@mivacharity.org"
                required
              />
            </label>

            <button className="admin-primary" type="submit">
              Send reset link
            </button>

            <Link to="/admin/login">Back to sign in</Link>
          </form>
        </div>
      </div>
    );
  }

  if (checking) {
    return <div className="admin-loading">Checking admin sessionÃ¢â‚¬Â¦</div>;
  }

  if (!user) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return (
    <AdminShell user={user}>
      <Routes>
        <Route index element={<AdminDashboard />} />

        <Route path="news" element={<AdminNews />} />
        <Route path="events" element={<AdminEvents />} />
        <Route path="gallery" element={<AdminGallery />} />
        <Route path="resources" element={<AdminResources />} />

        <Route path="executives" element={<AdminExecutives />} />
        <Route path="contact" element={<AdminContactSettings />} />
        <Route path="legal" element={<AdminLegalPages />} />
        <Route path="settings" element={<AdminSettings user={user} />} />

        <Route
          path="events/new"
          element={
            <AdminEditor
              type="Event"
              back="/admin/events"
              fields={eventFields}
              save={(_, payload) => createEvent(payload)}
            />
          }
        />

        <Route
          path="events/:id/edit"
          element={
            <AdminEditor
              type="Event"
              back="/admin/events"
              fields={eventFields}
              load={async (id) =>
                (await getEvents()).find((x) => String(x.id) === id) ||
                Promise.reject(new Error('Event not found'))
              }
              save={(id, payload) => updateEvent(id, payload)}
            />
          }
        />

        <Route
          path="news/new"
          element={
            <AdminEditor
              type="News post"
              back="/admin/news"
              fields={newsFields}
              save={(_, payload) => createNews(payload)}
            />
          }
        />

        <Route
          path="news/:id/edit"
          element={
            <AdminEditor
              type="News post"
              back="/admin/news"
              fields={newsFields}
              load={async (id) =>
                (await getNews()).find((x) => String(x.id) === id) ||
                Promise.reject(new Error('Post not found'))
              }
              save={(id, payload) => updateNews(id, payload)}
            />
          }
        />

        <Route
          path="gallery/bulk"
          element={<AdminGalleryBulkUpload />}
        />

        <Route
          path="gallery/new"
          element={
            <AdminEditor
              type="Gallery photo"
              back="/admin/gallery"
              fields={galleryFields}
              save={(_, payload) =>
                createGalleryItem({
                  ...payload,
                  is_featured: payload.is_featured === 'true',
                })
              }
            />
          }
        />

        <Route
          path="gallery/:id/edit"
          element={
            <AdminEditor
              type="Gallery photo"
              back="/admin/gallery"
              fields={galleryFields}
              load={async (id) =>
                (await getGallery()).find((x) => String(x.id) === id) ||
                Promise.reject(new Error('Photo not found'))
              }
              save={(id, payload) =>
                updateGalleryItem(id, {
                  ...payload,
                  is_featured: payload.is_featured === 'true',
                })
              }
            />
          }
        />

        <Route
          path="resources/new"
          element={
            <AdminEditor
              type="Resource"
              back="/admin/resources"
              fields={resourceFields}
              save={(_, payload) => createResource(payload)}
            />
          }
        />

        <Route
          path="resources/:id/edit"
          element={
            <AdminEditor
              type="Resource"
              back="/admin/resources"
              fields={resourceFields}
              load={async (id) =>
                (await getResources()).find((x) => String(x.id) === id) ||
                Promise.reject(new Error('Resource not found'))
              }
              save={(id, payload) => updateResource(id, payload)}
            />
          }
        />

        <Route
          path="*"
          element={<Navigate to="/admin" replace />}
        />
      </Routes>
    </AdminShell>
  );
}
