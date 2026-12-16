
import { apiRequest } from './client.js';

// ============================================
// EVENTS
// ============================================

export const getEvents = () => apiRequest('/api/events/');
export const getEvent = (id) => apiRequest(`/api/events/${id}`);

export const createEvent = (payload) =>
  apiRequest('/api/events/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateEvent = (id, payload) =>
  apiRequest(`/api/events/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const deleteEvent = (id) =>
  apiRequest(`/api/events/${id}`, {
    method: 'DELETE',
  });

// ============================================
// NEWS
// ============================================

export const getNews = () => apiRequest('/api/news/');
export const getNewsArticle = (id) =>
  apiRequest(`/api/news/${id}`);

export const createNews = (payload) =>
  apiRequest('/api/news/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateNews = (id, payload) =>
  apiRequest(`/api/news/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const deleteNews = (id) =>
  apiRequest(`/api/news/${id}`, {
    method: 'DELETE',
  });

// ============================================
// GALLERY
// ============================================

export const getGallery = (params = {}) => {
  const query = new URLSearchParams();

  if (params.album) {
    query.set('album', params.album);
  }

  if (typeof params.featured === 'boolean') {
    query.set('featured', String(params.featured));
  }

  const suffix = query.toString() ? `?${query}` : '';

  return apiRequest(`/api/gallery/${suffix}`);
};

export const createGalleryItem = (payload) =>
  apiRequest('/api/gallery/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateGalleryItem = (id, payload) =>
  apiRequest(`/api/gallery/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const deleteGalleryItem = (id) =>
  apiRequest(`/api/gallery/${id}`, {
    method: 'DELETE',
  });

// ============================================
// RESOURCES
// ============================================

export const getResources = (category) =>
  apiRequest(
    `/api/resources/${
      category
        ? `?category=${encodeURIComponent(category)}`
        : ''
    }`
  );

export const createResource = (payload) =>
  apiRequest('/api/resources/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateResource = (id, payload) =>
  apiRequest(`/api/resources/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const deleteResource = (id) =>
  apiRequest(`/api/resources/${id}`, {
    method: 'DELETE',
  });

// ============================================
// EXECUTIVES
// ============================================

// Public: executives in the current academic session.
export const getExecutives = () =>
  apiRequest('/api/executives/current');

// Admin: all executives, including inactive and historical records.
export const getAllExecutives = () =>
  apiRequest('/api/executives/admin/all');

// Retrieve one executive.
export const getExecutive = (id) =>
  apiRequest(`/api/executives/${id}`);

// Create an executive.
export const createExecutive = (payload) =>
  apiRequest('/api/executives/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

// Update an executive.
export const updateExecutive = (id, payload) =>
  apiRequest(`/api/executives/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

// Delete an executive.
export const deleteExecutive = (id) =>
  apiRequest(`/api/executives/${id}`, {
    method: 'DELETE',
  });

// ============================================
// EXECUTIVE SESSIONS
// ============================================

export const getExecutiveSessions = () =>
  apiRequest('/api/executive-sessions/');

export const getExecutiveSession = (id) =>
  apiRequest(`/api/executive-sessions/${id}`);

export const createExecutiveSession = (payload) =>
  apiRequest('/api/executive-sessions/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateExecutiveSession = (id, payload) =>
  apiRequest(`/api/executive-sessions/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const deleteExecutiveSession = (id) =>
  apiRequest(`/api/executive-sessions/${id}`, {
    method: 'DELETE',
  });

// ============================================
// SITE CONTENT
// ============================================

export const getSiteContent = () =>
  apiRequest('/api/site-content/');

export const createSiteContent = (payload) =>
  apiRequest('/api/site-content/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateSiteContent = (id, payload) =>
  apiRequest(`/api/site-content/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

// ============================================
// IMAGE AND RESOURCE UPLOADS
// ============================================

export const uploadImage = (file) =>
  uploadFile('/api/uploads/image', file);

export const uploadResourceFile = (file) =>
  uploadFile('/api/uploads/resource', file);

async function uploadFile(endpoint, file) {
  const form = new FormData();
  form.append('file', file);

  return apiRequest(endpoint, {
    method: 'POST',
    body: form,
  });
}

// ============================================
// ADMIN AUTHENTICATION
// ============================================

export async function loginAdmin(email, password) {
  const form = new URLSearchParams();

  form.set('username', email);
  form.set('password', password);

  const result = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: form,
  });

  sessionStorage.setItem(
    'miva_access_token',
    result.access_token
  );

  return result;
}

export const getCurrentAdmin = () =>
  apiRequest('/api/auth/me');

export const logoutAdmin = () =>
  sessionStorage.removeItem('miva_access_token');
