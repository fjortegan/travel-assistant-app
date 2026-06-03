export default function StatsBar({ stats }) {
  if (!stats) return null;

  const items = [
    { label: 'Viajes planeados', value: stats.total_trips, change: `+${stats.by_status?.planned || 0} planeados` },
    { label: 'Países visitados', value: stats.total_countries, change: `${Object.keys(stats.continents || {}).length} continentes` },
    { label: 'Días viajados', value: stats.total_days, change: `En ${new Date().getFullYear()}` },
    { label: 'Presupuesto total', value: `${(stats.total_budget / 1000).toFixed(1)}k`, change: `${stats.total_notes} notas` },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 -mt-8 relative z-10">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((item, i) => (
          <div key={i} className="stat-card">
            <p className="text-sm text-gray-500 mb-1">{item.label}</p>
            <p className="serif text-3xl font-bold text-gray-900">{item.value}</p>
            <p className="text-xs text-gray-400 mt-1">{item.change}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
