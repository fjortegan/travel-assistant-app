import { useState, useEffect } from 'react';
import { getTrip, createItineraryItem, deleteItineraryItem, createNote, deleteNote } from '../api/trips';

const statusLabels = {
  planned: 'Próximo viaje',
  active: 'En curso',
  draft: 'Borrador',
  completed: 'Completado',
};
const statusClasses = {
  planned: 'badge-planned',
  active: 'badge-active',
  draft: 'badge-draft',
  completed: 'badge-completed',
};

export default function TripDetail({ tripId, onClose, onUpdate }) {
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newDay, setNewDay] = useState({ day_label: '', title: '', description: '', location: '' });
  const [showNewDay, setShowNewDay] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!tripId) return;
    setLoading(true);
    getTrip(tripId)
      .then(setTrip)
      .catch(err => alert(err.message))
      .finally(() => setLoading(false));
  }, [tripId]);

  if (!tripId) return null;

  const startDate = trip?.start_date
    ? new Date(trip.start_date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;
  const endDate = trip?.end_date
    ? new Date(trip.end_date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;
  const duration = trip?.start_date && trip?.end_date
    ? Math.ceil((new Date(trip.end_date) - new Date(trip.start_date)) / (1000 * 60 * 60 * 24)) + 1
    : null;

  const handleAddDay = async () => {
    if (!newDay.day_label || !newDay.title) return;
    setSaving(true);
    try {
      const item = await createItineraryItem(tripId, {
        ...newDay,
        sort_order: (trip.itinerary?.length || 0) + 1,
      });
      setTrip(t => ({ ...t, itinerary: [...(t.itinerary || []), item] }));
      setNewDay({ day_label: '', title: '', description: '', location: '' });
      setShowNewDay(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDay = async (itemId) => {
    if (!confirm('¿Eliminar este día del itinerario?')) return;
    try {
      await deleteItineraryItem(tripId, itemId);
      setTrip(t => ({ ...t, itinerary: t.itinerary.filter(i => i.id !== itemId) }));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    setSaving(true);
    try {
      const note = await createNote(tripId, { content: newNote, category: 'general' });
      setTrip(t => ({ ...t, notes: [note, ...(t.notes || [])] }));
      setNewNote('');
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!confirm('¿Eliminar esta nota?')) return;
    try {
      await deleteNote(tripId, noteId);
      setTrip(t => ({ ...t, notes: t.notes.filter(n => n.id !== noteId) }));
    } catch (err) {
      alert(err.message);
    }
  };

  const bgGradient = trip?.cover_color
    ? `linear-gradient(135deg, ${trip.cover_color}, ${trip.cover_color}dd)`
    : `linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)`;

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-content p-0 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <div className="spinner" />
          </div>
        ) : !trip ? (
          <div className="p-8 text-center text-gray-500">Viaje no encontrado</div>
        ) : (
          <>
            {/* Header */}
            <div className="relative h-56" style={{ background: bgGradient }}>
              <button onClick={onClose} className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/20 backdrop-blur flex items-center justify-center text-white hover:bg-black/40 transition-colors z-10">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div className="absolute bottom-6 left-6 right-6">
                <span className={`badge ${statusClasses[trip.status] || 'badge-draft'} mb-2`}>
                  {statusLabels[trip.status] || trip.status}
                </span>
                <h2 className="serif text-2xl font-bold text-white">{trip.title}</h2>
                <p className="text-white/60 text-sm mt-1">
                  {trip.destination && `📍 ${trip.destination} · `}
                  {startDate && `${startDate}`}{endDate && ` — ${endDate}`}
                  {duration && ` · ${duration} días`}
                  {trip.companions?.length > 0 && ` · ${trip.companions.length} viajero${trip.companions.length > 1 ? 's' : ''}`}
                </p>
              </div>
            </div>

            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {/* Description */}
              {trip.description && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Descripción</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{trip.description}</p>
                </div>
              )}

              {/* Budget */}
              {trip.budget > 0 && (
                <div className="mb-6 p-4 bg-amber-50/50 rounded-xl border border-amber-100">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">Presupuesto total</span>
                    <span className="serif text-2xl font-bold text-warm">{trip.budget.toLocaleString()} €</span>
                  </div>
                </div>
              )}

              {/* Itinerary */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Itinerario</h3>
                  <button
                    onClick={() => setShowNewDay(!showNewDay)}
                    className="text-xs font-medium text-amber-600 hover:text-amber-700 transition-colors"
                  >
                    {showNewDay ? 'Cancelar' : '+ Añadir día'}
                  </button>
                </div>

                {showNewDay && (
                  <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                    <input
                      type="text" placeholder="Ej: DÍA 1 — 15 JUN"
                      value={newDay.day_label}
                      onChange={e => setNewDay(n => ({ ...n, day_label: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                    <input
                      type="text" placeholder="Título del día"
                      value={newDay.title}
                      onChange={e => setNewDay(n => ({ ...n, title: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                    <input
                      type="text" placeholder="Descripción"
                      value={newDay.description}
                      onChange={e => setNewDay(n => ({ ...n, description: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text" placeholder="Ubicación"
                        value={newDay.location}
                        onChange={e => setNewDay(n => ({ ...n, location: e.target.value }))}
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm"
                      />
                      <button
                        onClick={handleAddDay}
                        disabled={saving || !newDay.day_label || !newDay.title}
                        className="bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                      >
                        {saving ? '...' : 'Añadir'}
                      </button>
                    </div>
                  </div>
                )}

                <div className="relative itinerary-timeline ml-1 space-y-6 pl-8">
                  {(trip.itinerary || []).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)).map((item) => (
                    <div key={item.id} className="relative group">
                      <div className="absolute left-1 w-5 h-5 rounded-full bg-warm border-4 border-white shadow-sm -translate-x-1.5" />
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-xs text-warm font-medium">{item.day_label}</p>
                          <p className="text-sm font-medium text-gray-900 mt-1">{item.title}</p>
                          {item.description && (
                            <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
                          )}
                          {item.location && (
                            <p className="text-xs text-gray-400 mt-0.5">📍 {item.location}</p>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeleteDay(item.id)}
                          className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1"
                          title="Eliminar"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                  {(trip.itinerary || []).length === 0 && (
                    <p className="text-sm text-gray-400 italic pl-4">No hay días en el itinerario todavía</p>
                  )}
                </div>
              </div>

              {/* Notes */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-4">Notas</h3>
                <div className="flex gap-2 mb-4">
                  <input
                    type="text" placeholder="Añadir una nota..."
                    value={newNote}
                    onChange={e => setNewNote(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300 text-sm"
                  />
                  <button
                    onClick={handleAddNote}
                    disabled={saving || !newNote.trim()}
                    className="bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
                  >
                    {saving ? '...' : 'Añadir'}
                  </button>
                </div>
                <div className="space-y-2">
                  {(trip.notes || []).map((note) => (
                    <div key={note.id} className="group flex items-start gap-3 p-3 rounded-xl bg-amber-50/50 border border-amber-100">
                      <svg className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <div className="flex-1">
                        <p className="text-sm text-gray-700">{note.content}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(note.created_at).toLocaleDateString('es-ES')}
                          {note.category !== 'general' && ` · ${note.category}`}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                  {(trip.notes || []).length === 0 && (
                    <p className="text-sm text-gray-400 italic">No hay notas todavía</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
