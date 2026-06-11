import { useState, useEffect } from 'react';
import { Edit2, Trash2, Save, X, Settings } from 'lucide-react';

const MachineMaster = () => {
  const [machines, setMachines] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    machineName: '',
    machineSize: '',
    wastage: '',
    ups: '',
    perThousandRate: '',
    nextThousandRate: ''
  });

  useEffect(() => {
    const saved = localStorage.getItem('shree_machines');
    if (saved) {
      setMachines(JSON.parse(saved));
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updatedMachines;
    if (formData.id) {
      updatedMachines = machines.map(m => m.id === formData.id ? formData : m);
    } else {
      const newMachine = { ...formData, id: Date.now().toString() };
      updatedMachines = [...machines, newMachine];
    }
    
    setMachines(updatedMachines);
    localStorage.setItem('shree_machines', JSON.stringify(updatedMachines));
    
    setFormData({ id: '', machineName: '', machineSize: '', wastage: '', ups: '', perThousandRate: '', nextThousandRate: '' });
    setIsEditing(false);
  };

  const editMachine = (machine) => {
    setFormData(machine);
    setIsEditing(true);
  };

  const deleteMachine = (id) => {
    if (window.confirm("Are you sure you want to delete this machine?")) {
      const updated = machines.filter(m => m.id !== id);
      setMachines(updated);
      localStorage.setItem('shree_machines', JSON.stringify(updated));
    }
  };

  const cancelEdit = () => {
    setFormData({ id: '', machineName: '', machineSize: '', wastage: '', ups: '', perThousandRate: '', nextThousandRate: '' });
    setIsEditing(false);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title"><Settings size={28} style={{ display: 'inline', marginRight: '10px', color: 'var(--primary-color)' }} /> Machine Master</h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-sidebar)' }}>
          {isEditing ? 'Edit Machine Details' : 'Add New Printing Machine'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Machine Name *</label>
              <input required type="text" name="machineName" value={formData.machineName} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Machine Size *</label>
              <input required type="text" name="machineSize" placeholder="e.g. 19x25" value={formData.machineSize} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Wastage (Sheets) *</label>
              <input required type="number" name="wastage" value={formData.wastage} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Ups *</label>
              <input required type="number" name="ups" value={formData.ups} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Rate (First 1000) *</label>
              <input required type="number" step="0.01" name="perThousandRate" value={formData.perThousandRate} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Rate (Next 1000) *</label>
              <input required type="number" step="0.01" name="nextThousandRate" value={formData.nextThousandRate} onChange={handleInputChange} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            {isEditing && (
              <button type="button" className="btn" onClick={cancelEdit}>
                <X size={18} /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              <Save size={18} /> {isEditing ? 'Update Machine' : 'Save Machine'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Available Machines</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Machine Name</th>
                <th>Size</th>
                <th>Wastage</th>
                <th>Ups</th>
                <th>1st 1000 Rate</th>
                <th>Next 1000 Rate</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {machines.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No machines configured. Add one above.
                  </td>
                </tr>
              ) : (
                machines.map(m => (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{m.machineName}</td>
                    <td>{m.machineSize}</td>
                    <td>{m.wastage}</td>
                    <td>{m.ups}</td>
                    <td>₹{m.perThousandRate}</td>
                    <td>₹{m.nextThousandRate}</td>
                    <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button onClick={() => editMachine(m)} className="btn" style={{ padding: '0.4rem', border: 'none', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)' }}>
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => deleteMachine(m.id)} className="btn" style={{ padding: '0.4rem', border: 'none', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--status-pending)' }}>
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

export default MachineMaster;
