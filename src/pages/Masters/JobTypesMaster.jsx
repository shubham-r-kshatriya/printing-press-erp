import { useState, useEffect } from 'react';
import { Edit2, Trash2, Save, X, Briefcase } from 'lucide-react';

const JobTypesMaster = () => {
  const [jobTypes, setJobTypes] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    typeName: ''
  });

  useEffect(() => {
    const saved = localStorage.getItem('shree_job_types');
    if (saved) setJobTypes(JSON.parse(saved));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updatedTypes;
    if (formData.id) {
      updatedTypes = jobTypes.map(t => t.id === formData.id ? formData : t);
    } else {
      const newType = { ...formData, id: Date.now().toString() };
      updatedTypes = [...jobTypes, newType];
    }
    
    setJobTypes(updatedTypes);
    localStorage.setItem('shree_job_types', JSON.stringify(updatedTypes));
    
    setFormData({ id: '', typeName: '' });
    setIsEditing(false);
  };

  const editType = (type) => {
    setFormData(type);
    setIsEditing(true);
  };

  const deleteType = (id) => {
    if (window.confirm("Are you sure you want to delete this job type?")) {
      const updated = jobTypes.filter(t => t.id !== id);
      setJobTypes(updated);
      localStorage.setItem('shree_job_types', JSON.stringify(updated));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          <Briefcase size={28} style={{ display: 'inline', marginRight: '10px', color: 'var(--primary-color)' }} /> 
          Job Types Master
        </h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-sidebar)' }}>
          {isEditing ? 'Edit Job Type' : 'Add New Job Type'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Job Type Name *</label>
              <input 
                required 
                type="text" 
                name="typeName" 
                placeholder="e.g. Bill Book, Letterhead, Pamphlet" 
                value={formData.typeName} 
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
                onClick={() => { setIsEditing(false); setFormData({ id: '', typeName: '' }); }}
              >
                <X size={18} /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              <Save size={18} /> {isEditing ? 'Update Type' : 'Save Type'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Configured Job Types</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Job Type Name</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobTypes.length === 0 ? (
                <tr>
                  <td colSpan="2" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No job types configured. Add one above.
                  </td>
                </tr>
              ) : (
                jobTypes.map(t => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{t.typeName}</td>
                    <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button 
                        onClick={() => editType(t)} 
                        className="btn" 
                        style={{ padding: '0.4rem', border: 'none', background: 'var(--primary-light)', color: 'var(--primary-color)' }}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => deleteType(t.id)} 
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

export default JobTypesMaster;
