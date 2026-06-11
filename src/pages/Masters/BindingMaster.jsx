import { useState, useEffect } from 'react';
import { Edit2, Trash2, Save, X, BookOpen } from 'lucide-react';

const BindingMaster = () => {
  const [bindings, setBindings] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    bindingType: '',
    bindingSize: '',
    bindingRate: ''
  });

  const bindingTypes = [
    "Perfect Binding", "Center Pin", "Spiral", "Register Binding", 
    "Full cloth", "Full canvas", "Canvas patti binding", "Other"
  ];

  useEffect(() => {
    const saved = localStorage.getItem('shree_bindings');
    if (saved) setBindings(JSON.parse(saved));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updatedBindings;
    if (formData.id) {
      updatedBindings = bindings.map(b => b.id === formData.id ? formData : b);
    } else {
      const newBinding = { ...formData, id: Date.now().toString() };
      updatedBindings = [...bindings, newBinding];
    }
    
    setBindings(updatedBindings);
    localStorage.setItem('shree_bindings', JSON.stringify(updatedBindings));
    
    setFormData({ id: '', bindingType: '', bindingSize: '', bindingRate: '' });
    setIsEditing(false);
  };

  const editBinding = (binding) => {
    setFormData(binding);
    setIsEditing(true);
  };

  const deleteBinding = (id) => {
    if (window.confirm("Are you sure you want to delete this binding config?")) {
      const updated = bindings.filter(b => b.id !== id);
      setBindings(updated);
      localStorage.setItem('shree_bindings', JSON.stringify(updated));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title"><BookOpen size={28} style={{ display: 'inline', marginRight: '10px', color: 'var(--primary-color)' }} /> Binding Master</h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-sidebar)' }}>
          {isEditing ? 'Edit Binding' : 'Add New Binding'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Binding Type *</label>
              <select required name="bindingType" value={formData.bindingType} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}>
                <option value="">Select Binding Type</option>
                {bindingTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Binding Size *</label>
              <input required type="text" name="bindingSize" placeholder="e.g. A4, 1/4" value={formData.bindingSize} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Binding Rate *</label>
              <input required type="number" step="0.01" name="bindingRate" placeholder="e.g. 15.00" value={formData.bindingRate} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            {isEditing && (
              <button type="button" className="btn" onClick={() => { setIsEditing(false); setFormData({ id: '', bindingType: '', bindingSize: '', bindingRate: '' }); }}>
                <X size={18} /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              <Save size={18} /> {isEditing ? 'Update Binding' : 'Save Binding'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Configured Bindings</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Binding Type</th>
                <th>Binding Size</th>
                <th>Binding Rate</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bindings.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No bindings found. Add one above.</td>
                </tr>
              ) : (
                bindings.map(b => (
                  <tr key={b.id}>
                    <td style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{b.bindingType}</td>
                    <td>{b.bindingSize}</td>
                    <td>₹{b.bindingRate}</td>
                    <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button onClick={() => editBinding(b)} className="btn" style={{ padding: '0.4rem', border: 'none', background: 'var(--primary-light)', color: 'var(--primary-color)' }}><Edit2 size={16} /></button>
                      <button onClick={() => deleteBinding(b.id)} className="btn" style={{ padding: '0.4rem', border: 'none', background: '#fee2e2', color: '#ef4444' }}><Trash2 size={16} /></button>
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

export default BindingMaster;
