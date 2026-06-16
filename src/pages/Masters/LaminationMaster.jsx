import { useState, useEffect } from 'react';
import { Edit2, Trash2, Save, X, Layers } from 'lucide-react';

const LaminationMaster = () => {
  const [laminations, setLaminations] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    laminationType: '',
    laminationSize: '',
    laminationRate: ''
  });

  const laminationTypes = ["Glossy", "Matt", "Velvet", "Thermal Glossy", "Thermal Matt", "Other"];

  useEffect(() => {
    const saved = localStorage.getItem('shree_laminations');
    if (saved) setLaminations(JSON.parse(saved));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updatedLaminations;
    if (formData.id) {
      updatedLaminations = laminations.map(l => l.id === formData.id ? formData : l);
    } else {
      const newLamination = { ...formData, id: Date.now().toString() };
      updatedLaminations = [...laminations, newLamination];
    }
    
    setLaminations(updatedLaminations);
    localStorage.setItem('shree_laminations', JSON.stringify(updatedLaminations));
    
    setFormData({ id: '', laminationType: '', laminationSize: '', laminationRate: '' });
    setIsEditing(false);
  };

  const editLamination = (lamination) => {
    setFormData(lamination);
    setIsEditing(true);
  };

  const deleteLamination = (id) => {
    if (window.confirm("Are you sure you want to delete this lamination config?")) {
      const updated = laminations.filter(l => l.id !== id);
      setLaminations(updated);
      localStorage.setItem('shree_laminations', JSON.stringify(updated));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          <Layers size={28} style={{ display: 'inline', marginRight: '10px', color: 'var(--primary-color)' }} /> 
          Lamination Master
        </h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-sidebar)' }}>
          {isEditing ? 'Edit Lamination' : 'Add New Lamination Config'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Lamination Type *</label>
              <select 
                required 
                name="laminationType" 
                value={formData.laminationType} 
                onChange={handleInputChange} 
                style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
              >
                <option value="">Select Type</option>
                {laminationTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Size Name/Dimensions *</label>
              <input 
                required 
                type="text" 
                name="laminationSize" 
                placeholder="e.g. 12x18, A4" 
                value={formData.laminationSize} 
                onChange={handleInputChange} 
                style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} 
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Lamination Rate (₹) *</label>
              <input 
                required 
                type="number" 
                step="0.01" 
                name="laminationRate" 
                placeholder="e.g. 2.50" 
                value={formData.laminationRate} 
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
                onClick={() => { setIsEditing(false); setFormData({ id: '', laminationType: '', laminationSize: '', laminationRate: '' }); }}
              >
                <X size={18} /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              <Save size={18} /> {isEditing ? 'Update Lamination' : 'Save Lamination'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Configured Laminations</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Lamination Type</th>
                <th>Size</th>
                <th>Lamination Rate</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {laminations.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No laminations configured. Add one above.
                  </td>
                </tr>
              ) : (
                laminations.map(l => (
                  <tr key={l.id}>
                    <td style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{l.laminationType}</td>
                    <td>{l.laminationSize}</td>
                    <td>₹{l.laminationRate}</td>
                    <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button 
                        onClick={() => editLamination(l)} 
                        className="btn" 
                        style={{ padding: '0.4rem', border: 'none', background: 'var(--primary-light)', color: 'var(--primary-color)' }}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => deleteLamination(l.id)} 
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

export default LaminationMaster;
