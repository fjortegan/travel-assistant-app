import { useState } from 'react';

export default function NewTripModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    title: '', destination: '', start_date: '', end_date: '',
    budget: '', description: '', companions: [{ name: '', color: '#6366f1' }],
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const companions = form.companions.filter(c => c.name.trim());
      await onCreate({
        title: form.title,
        destination: form.destination || null,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        budget: form.budget ? Number(form.budget) : 0,
        description: form.description || null,
        companions: companions.length > 0 ? companions : undefined,
      });
      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const addCompanion = () => {
    setForm(f => ({ ...f, companions: [...f.companions, { name: '', color: randomColor() }] }));
  };
  const updateCompanion = (i, field, value) => {
    const c = [...form.companions];
    c[i][field] = value;
    setForm(f => ({ ...f, companions: c }));
  };
  const removeCompanion = (i) => {
    setForm(f => ({ ...f, companions: f.companions.filter((_, idx) => idx !== i) }));
  };

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-content p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="serif text-2xl font-bold text-gray-900">Nuevo Viaje</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Destino *</label>
              <input
                type="text" value={form.title} required
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-transparent text-sm"
                placeholder="Ej: Islas Feroe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">País / Destino</label>
              <input
                type="text" value={form.destination}
                onChange={e => setForm(f => ({ ...f, destination: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-transparent text-sm"
                placeholder="Ej: Dinamarca"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Fecha inicio</label>
                <input
                  type="date" value={form.start_date}
                  onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Fecha fin</label>
                <input
                  type="date" value={form.end_date}
                  onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-transparent text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Descripción</label>
              <textarea
                rows="3" value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-transparent text-sm resize-none"
                placeholder="¿Qué planes tienes?"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Presupuesto estimado (€)</label>
              <input
                type="number" value={form.budget}
                onChange={e => setForm(f => ({ ...f, budget: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300 focus:border-transparent text-sm"
                placeholder="Ej: 2500"
              />
            </div>

            {/* Companions */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-gray-700">Compañeros</label>
                <button type="button" onClick={addCompanion} className="text-xs text-amber-600 hover:text-amber-700 font-medium">
                  + Añadir
                </button>
              </div>
              {form.companions.map((c, i) => (
                <div key={i} className="flex items-center gap-2 mb-2">
                  <input
                    type="color" value={c.color}
                    onChange={e => updateCompanion(i, 'color', e.target.value)}
                    className="w-9 h-9 rounded-lg cursor-pointer border border-gray-200"
                  />
                  <input
                    type="text" value={c.name} placeholder="Nombre"
                    onChange={e => updateCompanion(i, 'name', e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-300 text-sm"
                  />
                  {form.companions.length > 1 && (
                    <button type="button" onClick={() => removeCompanion(i)} className="text-gray-400 hover:text-red-500 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
          <button
            type="submit" disabled={saving || !form.title.trim()}
            className="w-full bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 text-white py-3.5 rounded-xl font-medium text-sm mt-6 transition-all flex items-center justify-center gap-2"
          >
            {saving && <div className="spinner" />}
            {saving ? 'Creando...' : 'Crear Viaje'}
          </button>
        </form>
      </div>
    </div>
  );
}

const colors = ['#6366f1', '#f59e0b', '#10b981', '#f43f5e', '#06b6d4', '#8b5cf6', '#ec4899', '#14b8a6'];
function randomColor() { return colors[Math.floor(Math.random() * colors.length)]; }
