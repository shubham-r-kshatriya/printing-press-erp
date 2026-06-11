import { useState, useEffect } from 'react';
import { Edit2, Trash2, Save, X, Maximize } from 'lucide-react';

const SizeMaster = () => {
  const [sizes, setSizes] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    sizeName: '',
    cutInPerPaper: ''
  });

  useEffect(() => {
    const saved = localStorage.getItem('shree_sizes');
    if (saved) setSizes(JSON.parse(saved));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updatedSizes;
    if (formData.id) {
      updatedSizes = sizes.map(s => s.id === formData.id ? formData : s);
    } else {
      const newSize = { ...formData, id: Date.now().toString() };
      updatedSizes = [...sizes, newSize];
    }
    
    setSizes(updatedSizes);
    localStorage.setItem('shree_sizes', JSON.stringify(updatedSizes));
    
    setFormData({ id: '', sizeName: '', cutInPerPaper: '' });
    setIsEditing(false);
  };

  const editSize = (size) => {
    setFormData(size);
    setIsEditing(true);
  };

  const deleteSize = (id) => {
    if (window.confirm("Are you sure you want to delete this size?")) {
      const updated = sizes.filter(s => s.id !== id);
      setSizes(updated);
      localStorage.setItem('shree_sizes', JSON.stringify(updated));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title"><Maximize size={28} style={{ display: 'inline', marginRight: '10px', color: 'var(--primary-color)' }} /> Size Master</h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-sidebar)' }}>
          {isEditing ? 'Edit Size' : 'Add New Size'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Size Name *</label>
              <input required type="text" name="sizeName" placeholder="e.g. 1/4 Size, A4" value={formData.sizeName} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Cut in per paper *</label>
              <input required type="number" name="cutInPerPaper" placeholder="e.g. 4" value={formData.cutInPerPaper} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            {isEditing && (
              <button type="button" className="btn" onClick={() => { setIsEditing(false); setFormData({ id: '', sizeName: '', cutInPerPaper: '' }); }}>
                <X size={18} /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              <Save size={18} /> {isEditing ? 'Update Size' : 'Save Size'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Configured Sizes</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Size Name</th>
                <th>Cut in Per Paper</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sizes.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No sizes found. Add one above.</td>
                </tr>
              ) : (
                sizes.map(s => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{s.sizeName}</td>
                    <td>{s.cutInPerPaper}</td>
                    <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button onClick={() => editSize(s)} className="btn" style={{ padding: '0.4rem', border: 'none', background: 'var(--primary-light)', color: 'var(--primary-color)' }}><Edit2 size={16} /></button>
                      <button onClick={() => deleteSize(s.id)} className="btn" style={{ padding: '0.4rem', border: 'none', background: '#fee2e2', color: '#ef4444' }}><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SizeMaster;
