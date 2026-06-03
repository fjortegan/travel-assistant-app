const BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Error ${res.status}`);
  }
  return res.json();
}

export function getTrips(filters = {}) {
  const params = new URLSearchParams(filters).toString();
  return request(`/trips${params ? '?' + params : ''}`);
}

export function getTrip(id) {
  return request(`/trips/${id}`);
}

export function createTrip(data) {
  return request('/trips', { method: 'POST', body: JSON.stringify(data) });
}

export function updateTrip(id, data) {
  return request(`/trips/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}

export function deleteTrip(id) {
  return request(`/trips/${id}`, { method: 'DELETE' });
}

export function getStats() {
  return request('/stats');
}

export function getItinerary(tripId) {
  return request(`/trips/${tripId}/itinerary`);
}

export function createItineraryItem(tripId, data) {
  return request(`/trips/${tripId}/itinerary`, { method: 'POST', body: JSON.stringify(data) });
}

export function deleteItineraryItem(tripId, itemId) {
  return request(`/trips/${tripId}/itinerary/${itemId}`, { method: 'DELETE' });
}

export function getNotes(tripId) {
  return request(`/trips/${tripId}/notes`);
}

export function createNote(tripId, data) {
  return request(`/trips/${tripId}/notes`, { method: 'POST', body: JSON.stringify(data) });
}

export function deleteNote(tripId, noteId) {
  return request(`/trips/${tripId}/notes/${noteId}`, { method: 'DELETE' });
}
