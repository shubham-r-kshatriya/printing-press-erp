import { useState, useEffect } from 'react';
import { Edit2, Trash2, Save, X } from 'lucide-react';

const PaperMaster = () => {
  const [papers, setPapers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    paperSize: '',
    paperType: '',
    gsm: '',
    rate: ''
  });

  useEffect(() => {
    const saved = localStorage.getItem('shree_papers');
    if (saved) {
      setPapers(JSON.parse(saved));
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updatedPapers;
    if (formData.id) {
      updatedPapers = papers.map(p => p.id === formData.id ? formData : p);
    } else {
      const newPaper = { ...formData, id: Date.now().toString() };
      updatedPapers = [...papers, newPaper];
    }
    
    setPapers(updatedPapers);
    localStorage.setItem('shree_papers', JSON.stringify(updatedPapers));
    
    setFormData({ id: '', paperSize: '', paperType: '', gsm: '', rate: '' });
    setIsEditing(false);
  };

  const editPaper = (paper) => {
    setFormData(paper);
    setIsEditing(true);
  };

  const deletePaper = (id) => {
    if (window.confirm("Are you sure you want to delete this paper?")) {
      const updated = papers.filter(p => p.id !== id);
      setPapers(updated);
      localStorage.setItem('shree_papers', JSON.stringify(updated));
    }
  };

  const cancelEdit = () => {
    setFormData({ id: '', paperSize: '', paperType: '', gsm: '', rate: '' });
    setIsEditing(false);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Paper Master</h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>
          {isEditing ? 'Edit Paper' : 'Add New Paper'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Paper Size *</label>
              <input 
                required
                type="text" 
                name="paperSize" 
                placeholder="e.g., 23x36"
                value={formData.paperSize} 
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Paper Type *</label>
              <input 
                required
                type="text" 
                name="paperType" 
                placeholder="e.g., Art Card, Maplitho"
                value={formData.paperType} 
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>GSM *</label>
              <input 
                required
                type="number" 
                name="gsm" 
                placeholder="e.g., 300"
                value={formData.gsm} 
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Rate *</label>
              <input 
                required
                type="number" 
                name="rate" 
                step="0.01"
                placeholder="e.g., 15.50"
                value={formData.rate} 
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}
              />
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            {isEditing && (
              <button type="button" className="btn" style={{ border: '1px solid var(--border-color)' }} onClick={cancelEdit}>
                <X size={18} /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              <Save size={18} /> {isEditing ? 'Update Paper' : 'Save Paper'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Paper List</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                <th style={{ padding: '0.75rem' }}>Size</th>
                <th style={{ padding: '0.75rem' }}>Type</th>
                <th style={{ padding: '0.75rem' }}>GSM</th>
                <th style={{ padding: '0.75rem' }}>Rate</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {papers.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No papers found. Add a paper above.
                  </td>
                </tr>
              ) : (
                papers.map(p => (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 500 }}>{p.paperSize}</td>
                    <td style={{ padding: '0.75rem' }}>{p.paperType}</td>
                    <td style={{ padding: '0.75rem' }}>{p.gsm}</td>
                    <td style={{ padding: '0.75rem' }}>₹{p.rate}</td>
                    <td style={{ padding: '0.75rem', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button onClick={() => editPaper(p)} className="btn" style={{ padding: '0.25rem 0.5rem', background: 'transparent', color: 'var(--primary-color)' }}>
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => deletePaper(p.id)} className="btn" style={{ padding: '0.25rem 0.5rem', background: 'transparent', color: 'var(--status-pending)' }}>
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

export default PaperMaster;
