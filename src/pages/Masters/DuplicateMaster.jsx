import { useState, useEffect } from 'react';
import { Edit2, Trash2, Save, X, Copy } from 'lucide-react';

const DuplicateMaster = () => {
  const [duplicates, setDuplicates] = useState([]);
  const [papers, setPapers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    id: '',
    configName: '',
    bookOfPages: '50',
    // Duplicate sub-master
    duplicatePaperId: '',
    duplicatePrintedOrBlank: 'Printed',
    duplicateSides: 'One Side',
    // Triplicate sub-master
    triplicatePaperId: '',
    triplicatePrintedOrBlank: 'Printed',
    triplicateSides: 'One Side'
  });

  useEffect(() => {
    const savedDuplicates = localStorage.getItem('shree_duplicates');
    if (savedDuplicates) setDuplicates(JSON.parse(savedDuplicates));

    const savedPapers = localStorage.getItem('shree_papers');
    if (savedPapers) setPapers(JSON.parse(savedPapers));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updated;
    if (formData.id) {
      updated = duplicates.map(d => d.id === formData.id ? formData : d);
    } else {
      const newConfig = { ...formData, id: Date.now().toString() };
      updated = [...duplicates, newConfig];
    }
    
    setDuplicates(updated);
    localStorage.setItem('shree_duplicates', JSON.stringify(updated));
    
    setFormData({
      id: '',
      configName: '',
      bookOfPages: '50',
      duplicatePaperId: '',
      duplicatePrintedOrBlank: 'Printed',
      duplicateSides: 'One Side',
      triplicatePaperId: '',
      triplicatePrintedOrBlank: 'Printed',
      triplicateSides: 'One Side'
    });
    setIsEditing(false);
  };

  const editConfig = (config) => {
    setFormData(config);
    setIsEditing(true);
  };

  const deleteConfig = (id) => {
    if (window.confirm("Are you sure you want to delete this configuration?")) {
      const updated = duplicates.filter(d => d.id !== id);
      setDuplicates(updated);
      localStorage.setItem('shree_duplicates', JSON.stringify(updated));
    }
  };

  const getPaperName = (id) => {
    const paper = papers.find(p => p.id === id);
    return paper ? `${paper.paperType} - ${paper.gsm} GSM (${paper.paperSize})` : 'None / Not Selected';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          <Copy size={28} style={{ display: 'inline', marginRight: '10px', color: 'var(--primary-color)' }} /> 
          Duplicate / Triplicate Master
        </h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-sidebar)' }}>
          {isEditing ? 'Edit Book Configuration' : 'Add New Book Configuration'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Configuration Name *</label>
              <input 
                required 
                type="text" 
                name="configName" 
                placeholder="e.g. standard bill book duplicate" 
                value={formData.configName} 
                onChange={handleInputChange} 
                style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} 
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Book of Pages (Sets count) *</label>
              <input 
                required 
                type="number" 
                name="bookOfPages" 
                placeholder="e.g. 50" 
                value={formData.bookOfPages} 
                onChange={handleInputChange} 
                style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} 
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            {/* Duplicate settings */}
            <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem', fontWeight: 600, color: 'var(--primary-color)' }}>Duplicate Sub Master Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Duplicate Copy Paper *</label>
                  <select 
                    required 
                    name="duplicatePaperId" 
                    value={formData.duplicatePaperId} 
                    onChange={handleInputChange} 
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option value="">Select Paper Stock</option>
                    {papers.map(p => (
                      <option key={p.id} value={p.id}>{p.paperType} - {p.gsm} GSM ({p.paperSize})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Duplicate Printed or Blank</label>
                  <select 
                    name="duplicatePrintedOrBlank" 
                    value={formData.duplicatePrintedOrBlank} 
                    onChange={handleInputChange} 
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option>Printed</option>
                    <option>Blank</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Duplicate Printing Side</label>
                  <select 
                    name="duplicateSides" 
                    value={formData.duplicateSides} 
                    onChange={handleInputChange} 
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option>One Side</option>
                    <option>Both Side</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Triplicate settings */}
            <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem', fontWeight: 600, color: 'var(--primary-color)' }}>Triplicate Sub Master Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Triplicate Copy Paper (Optional)</label>
                  <select 
                    name="triplicatePaperId" 
                    value={formData.triplicatePaperId} 
                    onChange={handleInputChange} 
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option value="">Select Paper Stock (Leave empty if none)</option>
                    {papers.map(p => (
                      <option key={p.id} value={p.id}>{p.paperType} - {p.gsm} GSM ({p.paperSize})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Triplicate Printed or Blank</label>
                  <select 
                    name="triplicatePrintedOrBlank" 
                    value={formData.triplicatePrintedOrBlank} 
                    onChange={handleInputChange} 
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option>Printed</option>
                    <option>Blank</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Triplicate Printing Side</label>
                  <select 
                    name="triplicateSides" 
                    value={formData.triplicateSides} 
                    onChange={handleInputChange} 
                    style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
                  >
                    <option>One Side</option>
                    <option>Both Side</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            {isEditing && (
              <button 
                type="button" 
                className="btn" 
                onClick={() => {
                  setIsEditing(false);
                  setFormData({
                    id: '', configName: '', bookOfPages: '50',
                    duplicatePaperId: '', duplicatePrintedOrBlank: 'Printed', duplicateSides: 'One Side',
                    triplicatePaperId: '', triplicatePrintedOrBlank: 'Printed', triplicateSides: 'One Side'
                  });
                }}
              >
                <X size={18} /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
              <Save size={18} /> {isEditing ? 'Update Config' : 'Save Config'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Configured Book Types</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Config Name</th>
                <th>Pages</th>
                <th>Duplicate Paper & Type</th>
                <th>Triplicate Paper & Type</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {duplicates.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No book configurations saved. Configure one above.
                  </td>
                </tr>
              ) : (
                duplicates.map(d => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{d.configName}</td>
                    <td>{d.bookOfPages}</td>
                    <td>
                      <div>Stock: {getPaperName(d.duplicatePaperId)}</div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        ({d.duplicatePrintedOrBlank} • {d.duplicateSides})
                      </span>
                    </td>
                    <td>
                      {d.triplicatePaperId ? (
                        <>
                          <div>Stock: {getPaperName(d.triplicatePaperId)}</div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            ({d.triplicatePrintedOrBlank} • {d.triplicateSides})
                          </span>
                        </>
                      ) : (
                        <em style={{ color: 'var(--text-secondary)' }}>None</em>
                      )}
                    </td>
                    <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button 
                        onClick={() => editConfig(d)} 
                        className="btn" 
                        style={{ padding: '0.4rem', border: 'none', background: 'var(--primary-light)', color: 'var(--primary-color)' }}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => deleteConfig(d.id)} 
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

export default DuplicateMaster;
