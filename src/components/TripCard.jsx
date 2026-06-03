import { useState } from 'react';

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

export default function TripCard({ trip, onSelect, onDelete }) {
  const [imgError, setImgError] = useState(false);

  const bgImage = trip.destination
    ? `https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80`
    : null;

  const startDate = trip.start_date
    ? new Date(trip.start_date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
    : 'Por definir';
  const endDate = trip.end_date
    ? new Date(trip.end_date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';

  const duration = trip.start_date && trip.end_date
    ? Math.ceil((new Date(trip.end_date) - new Date(trip.start_date)) / (1000 * 60 * 60 * 24)) + 1
    : '';

  return (
    <div className="trip-card rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm" onClick={() => onSelect(trip)}>
      <div className="relative h-48 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{ background: trip.cover_color || 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}
        />
        {bgImage && !imgError && (
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url(${bgImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
            onError={() => setImgError(true)}
          />
        )}
        <div className="card-gradient absolute inset-0" />
        <div className="absolute bottom-4 left-4 right-4">
          <span className={`badge ${statusClasses[trip.status] || 'badge-draft'} mb-2`}>
            {statusLabels[trip.status] || trip.status}
          </span>
          <h3 className="serif text-xl font-bold text-white">{trip.title}</h3>
          <p className="text-white/70 text-xs mt-1">
            {startDate}{endDate ? ` — ${endDate}` : ''}{duration ? ` · ${duration} días` : ''}
          </p>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
          {trip.destination && (
            <span className="flex items-center gap-1">📍 {trip.destination}</span>
          )}
          {trip.companions?.length > 0 && (
            <>
              <span>·</span>
              <span className="flex items-center gap-1">👤 {trip.companions.length} viajero{trip.companions.length > 1 ? 's' : ''}</span>
            </>
          )}
        </div>
        <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
          {trip.description || 'Sin descripción'}
        </p>
        <div className="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
          <div className="flex -space-x-2">
            {trip.companions?.slice(0, 4).map((c, i) => (
              <div
                key={i}
                className="w-7 h-7 rounded-full border-2 border-white"
                style={{ background: c.color || '#6366f1' }}
                title={c.name}
              />
            ))}
            {(trip.companions?.length || 0) > 4 && (
              <div className="w-7 h-7 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[10px] font-medium text-gray-500">
                +{trip.companions.length - 4}
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            {trip.budget > 0 && (
              <span className="text-xs text-gray-400">{trip.budget.toLocaleString()} €</span>
            )}
            <span className="text-xs font-medium text-warm">Ver itinerario →</span>
          </div>
        </div>
      </div>
    </div>
  );
}
