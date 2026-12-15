
import { useCallback, useEffect, useState } from 'react';
import {
  getAllExecutives,
  getExecutiveSessions,
  createExecutive,
  updateExecutive,
  deleteExecutive,
  createExecutiveSession,
  updateExecutiveSession,
  deleteExecutiveSession,
  uploadImage,
} from '../api/services.js';

const emptyMember = {
  name: '',
  title: '',
  department: '',
  level: '',
  bio: '',
  photo_url: '',
  display_order: 0,
  is_active: true,
};

const emptySession = {
  name: '',
  academic_year: '',
  is_current: false,
};

export default function ExecutiveManagement() {
  const [sessions, setSessions] = useState([]);
  const [members, setMembers] = useState([]);
  const [sessionId, setSessionId] = useState('');
  const [form, setForm] = useState(emptyMember);
  const [editingId, setEditingId] = useState(null);
  const [newSession, setNewSession] = useState(emptySession);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const refresh = useCallback(async (preferredSession = '') => {
    setLoading(true);
    setError('');

    try {
      const [sessionData, executiveData] = await Promise.all([
        getExecutiveSessions(),
        getAllExecutives(),
      ]);

      const sessionList = Array.isArray(sessionData) ? sessionData : [];
      const executiveList = Array.isArray(executiveData)
        ? executiveData
        : [];

      setSessions(sessionList);
      setMembers(executiveList);

      const preferred = preferredSession || sessionId;

      const selected = sessionList.find(
        (item) => String(item.id) === String(preferred)
      );

      const current = sessionList.find((item) => item.is_current);

      const nextId =
        selected?.id ||
        current?.id ||
        sessionList[0]?.id ||
        '';

      setSessionId(String(nextId));
    } catch (err) {
      setError(err.message || 'Unable to load executive records.');
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const selectedSession = sessions.find(
    (item) => String(item.id) === String(sessionId)
  );

  const visibleMembers = members
    .filter((item) => String(item.session_id) === String(sessionId))
    .sort(
      (a, b) =>
        Number(a.display_order || 0) -
        Number(b.display_order || 0)
    );

  function updateForm(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function startNewMember() {
    setEditingId(null);

    setForm({
      ...emptyMember,
      display_order: visibleMembers.length + 1,
    });

    setShowMemberForm(true);
    setError('');
    setMessage('');
  }

  function startEditMember(member) {
    setEditingId(member.id);

    setForm({
      ...emptyMember,
      ...member,
    });

    setShowMemberForm(true);
    setError('');
    setMessage('');
  }

  function cancelMemberForm() {
    setShowMemberForm(false);
    setEditingId(null);
    setForm({ ...emptyMember });
  }

  async function handlePhotoUpload(file) {
    if (!file) return;

    setUploading(true);
    setError('');
    setMessage('');

    try {
      const result = await uploadImage(file);
      const imageUrl = result?.secure_url || result?.url;

      if (!imageUrl) {
        throw new Error(
          'The upload did not return a valid image URL.'
        );
      }

      updateForm('photo_url', imageUrl);
      setMessage('Portrait uploaded successfully.');
    } catch (err) {
      setError(err.message || 'Unable to upload portrait.');
    } finally {
      setUploading(false);
    }
  }

  async function saveMember(event) {
    event.preventDefault();

    if (busy || uploading) return;

    if (!sessionId) {
      setError('Please create or select an academic session first.');
      return;
    }

    setBusy(true);
    setError('');
    setMessage('');

    const wasEditing = Boolean(editingId);

    try {
      const payload = {
        ...form,
        session_id: Number(sessionId),
        display_order: Math.max(
          0,
          Number(form.display_order) || 0
        ),
        is_active: Boolean(form.is_active),
      };

      if (!payload.name.trim()) {
        throw new Error('Please enter the executive name.');
      }

      if (!payload.title.trim()) {
        throw new Error('Please enter the executive position.');
      }

      if (wasEditing) {
        await updateExecutive(editingId, payload);
      } else {
        await createExecutive(payload);
      }

      cancelMemberForm();
      await refresh(sessionId);

      setMessage(
        wasEditing
          ? 'Executive details updated successfully.'
          : 'Executive added successfully.'
      );
    } catch (err) {
      setError(err.message || 'Unable to save executive.');
    } finally {
      setBusy(false);
    }
  }

  async function removeMember(member) {
    if (busy) return;

    const confirmed = window.confirm(
      `Delete ${member.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    setBusy(true);
    setError('');
    setMessage('');

    try {
      await deleteExecutive(member.id);
      await refresh(sessionId);

      setMessage(`${member.name} has been deleted.`);
    } catch (err) {
      setError(err.message || 'Unable to delete executive.');
    } finally {
      setBusy(false);
    }
  }

  async function saveSession(event) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setError('');
    setMessage('');

    try {
      const created = await createExecutiveSession({
        name: newSession.name.trim(),
        academic_year: newSession.academic_year.trim(),
        is_current: Boolean(newSession.is_current),
      });

      setNewSession({ ...emptySession });

      // Refresh and select the newly created session when its ID is returned.
      await refresh(created?.id || '');

      setMessage('Academic session created successfully.');
    } catch (err) {
      setError(err.message || 'Unable to create session.');
    } finally {
      setBusy(false);
    }
  }

  async function makeCurrentSession() {
    if (!selectedSession || busy) return;

    setBusy(true);
    setError('');
    setMessage('');

    try {
      await updateExecutiveSession(selectedSession.id, {
        is_current: true,
      });

      await refresh(selectedSession.id);

      setMessage(
        `${selectedSession.academic_year} is now the current session.`
      );
    } catch (err) {
      setError(err.message || 'Unable to change current session.');
    } finally {
      setBusy(false);
    }
  }

  async function removeSession() {
    if (!selectedSession || busy) return;

    const hasMembers = members.some(
      (item) => String(item.session_id) === String(selectedSession.id)
    );

    if (hasMembers) {
      setError(
        'This session still has executives. Delete or move them first.'
      );
      return;
    }

    if (selectedSession.is_current) {
      setError(
        'You cannot delete the current session. Select another session first.'
      );
      return;
    }

    const confirmed = window.confirm(
      `Delete ${selectedSession.academic_year}?`
    );

    if (!confirmed) return;

    setBusy(true);
    setError('');
    setMessage('');

    try {
      await deleteExecutiveSession(selectedSession.id);
      await refresh('');

      setMessage('Academic session deleted successfully.');
    } catch (err) {
      setError(err.message || 'Unable to delete session.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="executive-management">
      <div className="admin-page-head">
        <div>
          <div className="admin-crumb">
            Admin <span>/</span> Executives
          </div>

          <h1>Executive Management</h1>

          <p>
            Manage academic sessions and the club leadership team.
          </p>
        </div>
      </div>

      {error && (
        <div className="executive-message error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="executive-message success" role="status">
          {message}
        </div>
      )}

      {loading ? (
        <section className="admin-panel">
          <p className="admin-muted">
            Loading executive management...
          </p>
        </section>
      ) : (
        <>
          <section className="admin-panel executive-session-panel">
            <div className="admin-panel-head">
              <div>
                <h2>Academic Sessions</h2>
                <p>
                  Choose which academic session you want to manage.
                </p>
              </div>
            </div>

            <div className="executive-session-controls">
              <label>
                Select session

                <select
                  value={sessionId}
                  onChange={(event) => {
                    setSessionId(event.target.value);
                    cancelMemberForm();
                    setError('');
                    setMessage('');
                  }}
                  disabled={!sessions.length || busy}
                >
                  {sessions.map((session) => (
                    <option key={session.id} value={session.id}>
                      {session.name} ({session.academic_year})
                      {session.is_current ? ' \u2014 Current' : ''}
                    </option>
                  ))}
                </select>
              </label>

              {selectedSession && (
                <div className="executive-session-actions">
                  {selectedSession.is_current ? (
                    <span className="executive-current-label">
                      Current session
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="admin-primary"
                      disabled={busy}
                      onClick={makeCurrentSession}
                    >
                      Make Current
                    </button>
                  )}

                  <button
                    type="button"
                    className="admin-danger"
                    disabled={busy}
                    onClick={removeSession}
                  >
                    Delete Session
                  </button>
                </div>
              )}
            </div>

            {!sessions.length && (
              <p className="admin-muted">
                No academic sessions exist yet. Create your first
                session below.
              </p>
            )}

            <form
              className="executive-new-session"
              onSubmit={saveSession}
            >
              <h3>Create Academic Session</h3>

              <label>
                Session name

                <input
                  value={newSession.name}
                  onChange={(event) =>
                    setNewSession((previous) => ({
                      ...previous,
                      name: event.target.value,
                    }))
                  }
                  placeholder="e.g. 2026/2027 Executive Council"
                  required
                />
              </label>

              <label>
                Academic year

                <input
                  value={newSession.academic_year}
                  onChange={(event) =>
                    setNewSession((previous) => ({
                      ...previous,
                      academic_year: event.target.value,
                    }))
                  }
                  placeholder="e.g. 2026/2027"
                  required
                />
              </label>

              <label className="executive-checkbox">
                <input
                  type="checkbox"
                  checked={newSession.is_current}
                  onChange={(event) =>
                    setNewSession((previous) => ({
                      ...previous,
                      is_current: event.target.checked,
                    }))
                  }
                />

                Set as current session
              </label>

              <button
                type="submit"
                className="admin-primary"
                disabled={busy}
              >
                {busy ? 'Please wait...' : 'Create Session'}
              </button>
            </form>
          </section>

          {selectedSession && (
            <section className="admin-panel">
              <div className="admin-panel-head">
                <div>
                  <h2>Executive Roster</h2>

                  <p>
                    {selectedSession.academic_year}{' '}
                    {'\u00B7'} {visibleMembers.length} executives
                  </p>
                </div>

                <button
                  type="button"
                  className="admin-primary"
                  onClick={startNewMember}
                  disabled={busy}
                >
                  + Add Executive
                </button>
              </div>

              {showMemberForm && (
                <form
                  className="executive-member-form"
                  onSubmit={saveMember}
                >
                  <h3>
                    {editingId ? 'Edit Executive' : 'Add New Executive'}
                  </h3>

                  <div className="executive-form-grid">
                    <label>
                      Full name *

                      <input
                        value={form.name}
                        onChange={(event) =>
                          updateForm('name', event.target.value)
                        }
                        required
                      />
                    </label>

                    <label>
                      Position / Title *

                      <input
                        value={form.title}
                        onChange={(event) =>
                          updateForm('title', event.target.value)
                        }
                        placeholder="e.g. President"
                        required
                      />
                    </label>

                    <label>
                      Department

                      <input
                        value={form.department || ''}
                        onChange={(event) =>
                          updateForm('department', event.target.value)
                        }
                      />
                    </label>

                    <label>
                      Academic level

                      <input
                        value={form.level || ''}
                        onChange={(event) =>
                          updateForm('level', event.target.value)
                        }
                        placeholder="e.g. 300 Level"
                      />
                    </label>

                    <label>
                      Display order

                      <input
                        type="number"
                        min="0"
                        value={form.display_order}
                        onChange={(event) =>
                          updateForm('display_order', event.target.value)
                        }
                      />
                    </label>

                    <label className="executive-photo-field">
                      Portrait

                      <input
                        type="file"
                        accept="image/*"
                        onChange={(event) => {
                          handlePhotoUpload(event.target.files?.[0]);
                          event.target.value = '';
                        }}
                        disabled={uploading}
                      />

                      {uploading && (
                        <small>Uploading portrait...</small>
                      )}

                      {form.photo_url && (
                        <img
                          src={form.photo_url}
                          alt="Executive portrait preview"
                        />
                      )}
                    </label>

                    <label className="executive-bio-field">
                      Biography

                      <textarea
                        rows="4"
                        value={form.bio || ''}
                        onChange={(event) =>
                          updateForm('bio', event.target.value)
                        }
                        placeholder="Write a short biography..."
                      />
                    </label>
                  </div>

                  <label className="executive-checkbox">
                    <input
                      type="checkbox"
                      checked={Boolean(form.is_active)}
                      onChange={(event) =>
                        updateForm('is_active', event.target.checked)
                      }
                    />

                    {'Active \u2014 show this executive on the public website'}
                  </label>

                  <div className="admin-editor-actions">
                    <button
                      type="button"
                      className="admin-secondary"
                      onClick={cancelMemberForm}
                      disabled={busy}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="admin-primary"
                      disabled={busy || uploading}
                    >
                      {busy
                        ? 'Saving...'
                        : editingId
                          ? 'Save Changes'
                          : 'Add Executive'}
                    </button>
                  </div>
                </form>
              )}

              {!visibleMembers.length ? (
                <div className="admin-empty">
                  <strong>
                    No executives in this session yet.
                  </strong>

                  <p>
                    Use Add Executive to create the first leadership
                    record.
                  </p>
                </div>
              ) : (
                <div className="admin-executive-list">
                  {visibleMembers.map((member) => (
                    <div key={member.id}>
                      <span className="admin-order">
                        {member.display_order}
                      </span>

                      {member.photo_url ? (
                        <img
                          src={member.photo_url}
                          alt={member.name}
                        />
                      ) : (
                        <span className="admin-avatar">
                          {(member.name || 'M')
                            .split(' ')
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join('')}
                        </span>
                      )}

                      <div className="executive-member-details">
                        <strong>{member.name}</strong>
                        <small>{member.title}</small>

                        {member.department && (
                          <small>{member.department}</small>
                        )}

                        {member.level && (
                          <small>{member.level}</small>
                        )}
                      </div>

                      <span
                        className={`admin-status ${
                          member.is_active ? 'published' : 'draft'
                        }`}
                      >
                        {member.is_active ? 'Active' : 'Inactive'}
                      </span>

                      <div className="executive-row-actions">
                        <button
                          type="button"
                          onClick={() => startEditMember(member)}
                          disabled={busy}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => removeMember(member)}
                          disabled={busy}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
