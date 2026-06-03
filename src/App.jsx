import { useState, useEffect, useCallback } from 'react';
import { getTrips, getStats, createTrip, deleteTrip } from './api/trips';
import StatsBar from './components/StatsBar';
import TripCard from './components/TripCard';
import TripDetail from './components/TripDetail';
import NewTripModal from './components/NewTripModal';

export default function App() {
  const [trips, setTrips] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [showNewTrip, setShowNewTrip] = useState(false);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('');

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const loadData = useCallback(async () => {
    try {
      const params = filter ? { status: filter } : {};
      const [tripsData, statsData] = await Promise.all([
        getTrips(params),
        getStats(),
      ]);
      setTrips(tripsData);
      setStats(statsData);
    } catch (err) {
      console.error(err);
      showToast('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  }, [filter, showToast]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCreate = async (data) => {
    const trip = await createTrip(data);
    showToast(`Viaje "${trip.title}" creado`);
    loadData();
  };

  const handleDelete = async (trip) => {
    if (!confirm(`¿Eliminar "${trip.title}"?`)) return;
    try {
      await deleteTrip(trip.id);
      showToast(`"${trip.title}" eliminado`);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const filters = [
    { value: '', label: 'Todos' },
    { value: 'planned', label: 'Próximos' },
    { value: 'active', label: 'Activos' },
    { value: 'completed', label: 'Completados' },
    { value: 'draft', label: 'Borradores' },
  ];

  if (loading) {
    return (
      <div className="hero-gradient text-white" style={{ minHeight: '100vh' }}>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="spinner mx-auto mb-4" style={{ width: 32, height: 32, borderWidth: 3 }} />
            <p className="text-white/60">Cargando viajes...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <header className="hero-gradient text-white">
        <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-warm flex items-center justify-center text-white font-bold text-sm">V</div>
            <span className="serif text-xl font-semibold tracking-wide">Viajero</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-white/70">
            <a href="#" className="hover:text-white transition-colors" onClick={(e) => { e.preventDefault(); setFilter(''); }}>Mis Viajes</a>
          </nav>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowNewTrip(true)}
              className="bg-warm hover:bg-amber-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-all inline-flex items-center gap-2 shadow-lg shadow-amber-900/20"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Nuevo Viaje
            </button>
          </div>
        </div>

        {/* Hero */}
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-20">
          <div className="max-w-2xl">
            <span className="badge bg-white/10 text-white/80 mb-4 border border-white/10">
              ✦ {stats?.total_trips || 0} viajes planificados
            </span>
            <h1 className="serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4">
              Tus viajes,<br />en un solo lugar
            </h1>
            <p className="text-white/60 text-lg max-w-lg mb-8 leading-relaxed">
              Organiza itinerarios, guarda recuerdos y mantén el control de cada destino. Diseñado para viajeros que aman los detalles.
            </p>
            <button
              onClick={() => setShowNewTrip(true)}
              className="bg-warm hover:bg-amber-600 text-white px-8 py-3.5 rounded-xl font-medium text-sm transition-all inline-flex items-center gap-2 shadow-lg shadow-amber-900/20"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Planificar nuevo viaje
            </button>
          </div>
        </div>
      </header>

      {/* Stats */}
      <StatsBar stats={stats} />

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Filter bar */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="serif text-2xl font-bold text-gray-900">Mis Viajes</h2>
            <p className="text-sm text-gray-500 mt-1">
              {trips.length} viaje{trips.length !== 1 ? 's' : ''}
              {filter && ` (${filters.find(f => f.value === filter)?.label?.toLowerCase() || filter})`}
            </p>
          </div>
          <div className="flex gap-2">
            {filters.map(f => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  filter === f.value
                    ? 'bg-gray-900 text-white'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Trip grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips.map((trip, i) => (
            <div key={trip.id} className="animate-in" style={{ animationDelay: `${i * 0.05}s` }}>
              <TripCard
                trip={trip}
                onSelect={(t) => setSelectedTripId(t.id)}
                onDelete={handleDelete}
              />
            </div>
          ))}
          {trips.length === 0 && (
            <div className="col-span-full text-center py-16 text-gray-400">
              <p className="text-lg mb-2">No hay viajes {filter ? 'con este filtro' : ''}</p>
              <button
                onClick={() => setShowNewTrip(true)}
                className="text-warm hover:text-amber-700 font-medium text-sm"
              >
                Crea tu primer viaje →
              </button>
            </div>
          )}
        </div>

        {/* Completed section */}
        {!filter && stats?.by_status?.completed > 0 && (
          <div className="mt-16">
            <h2 className="serif text-xl font-bold text-gray-900 mb-6">
              Completados · {stats.by_status.completed}
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {trips.filter(t => t.status === 'completed').map(trip => (
                <div
                  key={trip.id}
                  onClick={() => setSelectedTripId(trip.id)}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white border border-gray-100 hover:border-gray-200 transition-colors cursor-pointer"
                >
                  <div
                    className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center text-white text-lg font-bold serif"
                    style={{ background: trip.cover_color || '#667eea' }}
                  >
                    {trip.title?.charAt(0) || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">{trip.title}</h4>
                    <p className="text-xs text-gray-500">
                      {trip.destination && `${trip.destination}`}
                      {trip.start_date && ` · ${new Date(trip.start_date).toLocaleDateString('es-ES', { month: 'short', year: 'numeric' })}`}
                    </p>
                  </div>
                  <span className="badge badge-completed text-xs">Completado</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Trip Detail Modal */}
      {selectedTripId && (
        <TripDetail
          tripId={selectedTripId}
          onClose={() => { setSelectedTripId(null); loadData(); }}
          onUpdate={loadData}
        />
      )}

      {/* New Trip Modal */}
      {showNewTrip && (
        <NewTripModal
          onClose={() => setShowNewTrip(false)}
          onCreate={handleCreate}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[100] toast">
          <div className="bg-gray-900 text-white px-5 py-3 rounded-xl shadow-lg text-sm">
            {toast}
          </div>
        </div>
      )}
    </>
  );
}
