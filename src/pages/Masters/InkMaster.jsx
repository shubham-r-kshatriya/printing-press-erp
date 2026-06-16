import { useState, useEffect } from 'react';
import { Edit2, Trash2, Save, X, Paintbrush } from 'lucide-react';

const InkMaster = () => {
  const [inks, setInks] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    colorName: ''
  });

  useEffect(() => {
    const saved = localStorage.getItem('shree_inks');
    if (saved) setInks(JSON.parse(saved));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updatedInks;
    if (formData.id) {
      updatedInks = inks.map(i => i.id === formData.id ? formData : i);
    } else {
      const newInk = { ...formData, id: Date.now().toString() };
      updatedInks = [...inks, newInk];
    }
    
    setInks(updatedInks);
    localStorage.setItem('shree_inks', JSON.stringify(updatedInks));
    
    setFormData({ id: '', colorName: '' });
    setIsEditing(false);
  };

  const editInk = (ink) => {
    setFormData(ink);
    setIsEditing(true);
  };

  const deleteInk = (id) => {
    if (window.confirm("Are you sure you want to delete this ink color?")) {
      const updated = inks.filter(i => i.id !== id);
      setInks(updated);
      localStorage.setItem('shree_inks', JSON.stringify(updated));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          <Paintbrush size={28} style={{ display: 'inline', marginRight: '10px', color: 'var(--primary-color)' }} /> 
          Ink Master
        </h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-sidebar)' }}>
          {isEditing ? 'Edit Ink Color' : 'Add New Ink Color'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Colour Name *</label>
              <input 
                required 
                type="text" 
                name="colorName" 
                placeholder="e.g. Cyan, Black, Special Gold" 
                value={formData.colorName} 
                onChange={handleInputChange} 
                style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} 
              />
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            {isEditing && (
              <button 
                type="button" 
                className="btn" 
                onClick={() => { setIsEditing(false); setFormData({ id: '', colorName: '' }); }}
              >
                <X size={18} /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              <Save size={18} /> {isEditing ? 'Update Ink' : 'Save Ink'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Configured Inks</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Colour Name</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inks.length === 0 ? (
                <tr>
                  <td colSpan="2" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No inks configured. Add one above.
                  </td>
                </tr>
              ) : (
                inks.map(i => (
                  <tr key={i.id}>
                    <td style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{i.colorName}</td>
                    <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button 
                        onClick={() => editInk(i)} 
                        className="btn" 
                        style={{ padding: '0.4rem', border: 'none', background: 'var(--primary-light)', color: 'var(--primary-color)' }}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => deleteInk(i.id)} 
                        className="btn" 
                        style={{ padding: '0.4rem', border: 'none', background: '#fee2e2', color: '#ef4444' }}
                      >
                        <Trash2 size={16} />
                      </button>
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

export default InkMaster;
