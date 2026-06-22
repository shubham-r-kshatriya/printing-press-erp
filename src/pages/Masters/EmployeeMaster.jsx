import { useState, useEffect } from 'react';
import { Edit2, Trash2, Save, X, Users } from 'lucide-react';

const EmployeeMaster = () => {
  const [employees, setEmployees] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    mobile: '',
    department: 'Designing'
  });

  const departments = [
    "Designing",
    "Printing",
    "Cutting",
    "Lamination",
    "Binding",
    "Packing",
    "Numbering",
    "Ready for delivery",
    "Dispatch"
  ];

  useEffect(() => {
    const saved = localStorage.getItem('shree_employees');
    if (saved) setEmployees(JSON.parse(saved));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updated;
    if (formData.id) {
      updated = employees.map(emp => emp.id === formData.id ? formData : emp);
    } else {
      const newEmp = { ...formData, id: Date.now().toString() };
      updated = [...employees, newEmp];
    }
    
    setEmployees(updated);
    localStorage.setItem('shree_employees', JSON.stringify(updated));
    
    setFormData({ id: '', name: '', mobile: '', department: 'Designing' });
    setIsEditing(false);
  };

  const editEmployee = (emp) => {
    setFormData(emp);
    setIsEditing(true);
  };

  const deleteEmployee = (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      const updated = employees.filter(emp => emp.id !== id);
      setEmployees(updated);
      localStorage.setItem('shree_employees', JSON.stringify(updated));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          <Users size={28} style={{ display: 'inline', marginRight: '10px', color: 'var(--primary-color)' }} /> 
          Employee Master
        </h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-sidebar)' }}>
          {isEditing ? 'Edit Employee Details' : 'Add New Employee'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Employee Name *</label>
              <input 
                required 
                type="text" 
                name="name" 
                placeholder="e.g. Ramesh Patil" 
                value={formData.name} 
                onChange={handleInputChange} 
                style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} 
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Mobile Number *</label>
              <input 
                required 
                type="text" 
                name="mobile" 
                placeholder="e.g. 9876543210" 
                value={formData.mobile} 
                onChange={handleInputChange} 
                style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} 
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Department *</label>
              <select 
                required 
                name="department" 
                value={formData.department} 
                onChange={handleInputChange} 
                style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }}
              >
                {departments.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            {isEditing && (
              <button 
                type="button" 
                className="btn" 
                onClick={() => { setIsEditing(false); setFormData({ id: '', name: '', mobile: '', department: 'Designing' }); }}
              >
                <X size={18} /> Cancel
              </button>
            )}
            <button type="submit" className="btn btn-primary">
              <Save size={18} /> {isEditing ? 'Update Employee' : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Employee Directory</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Mobile Number</th>
                <th>Assigned Department</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No employees registered. Add one above.
                  </td>
                </tr>
              ) : (
                employees.map(emp => (
                  <tr key={emp.id}>
                    <td style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{emp.name}</td>
                    <td>{emp.mobile}</td>
                    <td>
                      <span style={{ 
                        padding: '0.25rem 0.75rem', 
                        borderRadius: '1rem', 
                        fontSize: '0.8rem', 
                        fontWeight: 600,
                        backgroundColor: 'var(--primary-light)',
                        color: 'var(--primary-color)'
                      }}>
                        {emp.department}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button 
                        onClick={() => editEmployee(emp)} 
                        className="btn" 
                        style={{ padding: '0.4rem', border: 'none', background: 'var(--primary-light)', color: 'var(--primary-color)' }}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => deleteEmployee(emp.id)} 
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

export default EmployeeMaster;
