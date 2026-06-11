import { useState, useEffect } from 'react';
import { Edit2, Trash2, Save, X, Scissors } from 'lucide-react';

const FINISHING_TYPES = [
  'Cutting',
  'Folding',
  'Numbering',
  'Perforation',
  'Lamination',
  'UV',
  'Spot UV',
];

const FinishingMaster = () => {
  const [finishings, setFinishings] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    finishingType: '',
    description: '',
    rate: '',
  });

  useEffect(() => {
    const saved = localStorage.getItem('shree_finishings');
    if (saved) setFinishings(JSON.parse(saved));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updatedFinishings;
    if (formData.id) {
      updatedFinishings = finishings.map(f => f.id === formData.id ? formData : f);
    } else {
      const newFinishing = { ...formData, id: Date.now().toString() };
      updatedFinishings = [...finishings, newFinishing];
    }
    setFinishings(updatedFinishings);
    localStorage.setItem('shree_finishings', JSON.stringify(updatedFinishings));
    setFormData({ id: '', finishingType: '', description: '', rate: '' });
    setIsEditing(false);
  };

  const editFinishing = (f) => {
    setFormData(f);
    setIsEditing(true);
  };

  const deleteFinishing = (id) => {
    if (window.confirm('Are you sure you want to delete this finishing option?')) {
      const updated = finishings.filter(f => f.id !== id);
      setFinishings(updated);
      localStorage.setItem('shree_finishings', JSON.stringify(updated));
    }
  };

  const getBadgeStyle = (type) => {
    const colors = {
      Cutting: { bg: '#fee2e2', color: '#ef4444' },
      Folding: { bg: '#fef3c7', color: '#d97706' },
      Numbering: { bg: '#e0e7ff', color: '#4f46e5' },
      Perforation: { bg: '#d1fae5', color: '#059669' },
      Lamination: { bg: '#ede9fe', color: '#7c3aed' },
      UV: { bg: '#fce7f3', color: '#db2777' },
      'Spot UV': { bg: '#ffedd5', color: '#ea580c' },
    };
    return colors[type] || { bg: '#f1f5f9', color: '#64748b' };
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Scissors size={28} style={{ color: 'var(--primary-color)' }} />
          Finishing Master
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontWeight: 500 }}>
          Configure all finishing options available for printing jobs.
        </p>
      </div>

      {/* Quick Reference Tags */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '2rem', animation: 'fadeInDown 0.5s ease both' }}>
        {FINISHING_TYPES.map(type => {
          const style = getBadgeStyle(type);
          return (
            <span
              key={type}
              onClick={() => !isEditing && setFormData(prev => ({ ...prev, finishingType: type }))}
              style={{
                padding: '0.5rem 1.25rem',
                borderRadius: '2rem',
                fontSize: '0.875rem',
                fontWeight: 700,
                background: style.bg,
                color: style.color,
                cursor: 'pointer',
                border: `2px solid ${formData.finishingType === type ? style.color : 'transparent'}`,
                transition: 'all 0.2s ease',
                userSelect: 'none',
              }}
            >
              {type}
            </span>
          );
        })}
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', alignSelf: 'center', fontStyle: 'italic' }}>
          ← Click a type to select it
        </span>
      </div>

      {/* Form Card */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>
          {isEditing ? '✏️ Edit Finishing Option' : '➕ Add New Finishing Option'}
        </h2>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Finishing Type *
              </label>
              <select
                required
                name="finishingType"
                value={formData.finishingType}
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '0.625rem' }}
              >
                <option value="">-- Select Type --</option>
                {FINISHING_TYPES.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Rate (₹) *
              </label>
              <input
                required
                type="number"
                name="rate"
                step="0.01"
                placeholder="e.g. 500"
                value={formData.rate}
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '0.625rem' }}
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Description (Optional)
              </label>
              <input
                type="text"
                name="description"
                placeholder="e.g. Per sheet, Per 1000 copies..."
                value={formData.description}
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '0.625rem' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
            {isEditing && (
              <button type="button" className="btn" onClick={() => { setIsEditing(false); setFormData({ id: '', finishingType: '', description: '', rate: '' }); }}>
                <X size={18} /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
              <Save size={18} /> {isEditing ? 'Update Finishing' : 'Save Finishing'}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 700 }}>Configured Finishing Options</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Finishing Type</th>
                <th>Description</th>
                <th>Rate</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {finishings.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✂️</div>
                    No finishing options configured yet. Add one above.
                  </td>
                </tr>
              ) : (
                finishings.map(f => {
                  const badge = getBadgeStyle(f.finishingType);
                  return (
                    <tr key={f.id}>
                      <td>
                        <span style={{
                          padding: '0.35rem 0.9rem',
                          borderRadius: '2rem',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          background: badge.bg,
                          color: badge.color,
                        }}>
                          {f.finishingType}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{f.description || '—'}</td>
                      <td style={{ fontWeight: 700, color: '#059669' }}>₹{f.rate}</td>
                      <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                        <button onClick={() => editFinishing(f)} className="btn" style={{ padding: '0.4rem', border: 'none', background: 'var(--primary-light)', color: 'var(--primary-color)' }}>
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => deleteFinishing(f.id)} className="btn" style={{ padding: '0.4rem', border: 'none', background: '#fee2e2', color: '#ef4444' }}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FinishingMaster;
