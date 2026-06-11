import { useState, useEffect } from 'react';
import { Edit2, Trash2, Save, X, LayoutTemplate } from 'lucide-react';

const PlateMaster = () => {
  const [plates, setPlates] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    plateName: '',
    plateSize: '',
    plateRate: ''
  });

  useEffect(() => {
    const saved = localStorage.getItem('shree_plates');
    if (saved) setPlates(JSON.parse(saved));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updatedPlates;
    if (formData.id) {
      updatedPlates = plates.map(p => p.id === formData.id ? formData : p);
    } else {
      const newPlate = { ...formData, id: Date.now().toString() };
      updatedPlates = [...plates, newPlate];
    }
    
    setPlates(updatedPlates);
    localStorage.setItem('shree_plates', JSON.stringify(updatedPlates));
    
    setFormData({ id: '', plateName: '', plateSize: '', plateRate: '' });
    setIsEditing(false);
  };

  const editPlate = (plate) => {
    setFormData(plate);
    setIsEditing(true);
  };

  const deletePlate = (id) => {
    if (window.confirm("Are you sure you want to delete this plate?")) {
      const updated = plates.filter(p => p.id !== id);
      setPlates(updated);
      localStorage.setItem('shree_plates', JSON.stringify(updated));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title"><LayoutTemplate size={28} style={{ display: 'inline', marginRight: '10px', color: 'var(--primary-color)' }} /> Plate Master</h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-sidebar)' }}>
          {isEditing ? 'Edit Plate' : 'Add New Plate'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Plate Name *</label>
              <input required type="text" name="plateName" placeholder="e.g. CTP, PS Plate" value={formData.plateName} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Plate Size *</label>
              <input required type="text" name="plateSize" placeholder="e.g. 20x30" value={formData.plateSize} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Plate Rate *</label>
              <input required type="number" step="0.01" name="plateRate" placeholder="e.g. 250" value={formData.plateRate} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            {isEditing && (
              <button type="button" className="btn" onClick={() => { setIsEditing(false); setFormData({ id: '', plateName: '', plateSize: '', plateRate: '' }); }}>
                <X size={18} /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              <Save size={18} /> {isEditing ? 'Update Plate' : 'Save Plate'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Configured Plates</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Plate Name</th>
                <th>Plate Size</th>
                <th>Plate Rate</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {plates.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No plates found. Add one above.</td>
                </tr>
              ) : (
                plates.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{p.plateName}</td>
                    <td>{p.plateSize}</td>
                    <td>₹{p.plateRate}</td>
                    <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button onClick={() => editPlate(p)} className="btn" style={{ padding: '0.4rem', border: 'none', background: 'var(--primary-light)', color: 'var(--primary-color)' }}><Edit2 size={16} /></button>
                      <button onClick={() => deletePlate(p.id)} className="btn" style={{ padding: '0.4rem', border: 'none', background: '#fee2e2', color: '#ef4444' }}><Trash2 size={16} /></button>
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

export default PlateMaster;
