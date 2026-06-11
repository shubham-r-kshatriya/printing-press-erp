import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';

const CustomerMaster = () => {
  const [customers, setCustomers] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    contactPerson: '',
    mobile: '',
    address: '',
    email: '',
    birthDate: ''
  });

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('shree_customers');
    if (saved) {
      setCustomers(JSON.parse(saved));
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let updatedCustomers;
    if (formData.id) {
      // Update existing
      updatedCustomers = customers.map(c => c.id === formData.id ? formData : c);
    } else {
      // Add new
      const newCustomer = { ...formData, id: Date.now().toString() };
      updatedCustomers = [...customers, newCustomer];
    }
    
    setCustomers(updatedCustomers);
    localStorage.setItem('shree_customers', JSON.stringify(updatedCustomers));
    
    // Reset form
    setFormData({ id: '', name: '', contactPerson: '', mobile: '', address: '', email: '', birthDate: '' });
    setIsEditing(false);
  };

  const editCustomer = (customer) => {
    setFormData(customer);
    setIsEditing(true);
  };

  const deleteCustomer = (id) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      const updated = customers.filter(c => c.id !== id);
      setCustomers(updated);
      localStorage.setItem('shree_customers', JSON.stringify(updated));
    }
  };

  const cancelEdit = () => {
    setFormData({ id: '', name: '', contactPerson: '', mobile: '', address: '', email: '', birthDate: '' });
    setIsEditing(false);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Customer Master</h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>
          {isEditing ? 'Edit Customer' : 'Add New Customer'}
        </h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Customer Name *</label>
              <input 
                required
                type="text" 
                name="name" 
                value={formData.name} 
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Contact Person</label>
              <input 
                type="text" 
                name="contactPerson" 
                value={formData.contactPerson} 
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Mobile Number *</label>
              <input 
                required
                type="text" 
                name="mobile" 
                value={formData.mobile} 
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Email</label>
              <input 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Birth Date</label>
              <input 
                type="date" 
                name="birthDate" 
                value={formData.birthDate} 
                onChange={handleInputChange}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Address</label>
              <textarea 
                name="address" 
                value={formData.address} 
                onChange={handleInputChange}
                rows="2"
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
              <Save size={18} /> {isEditing ? 'Update Customer' : 'Save Customer'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Customer List</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                <th style={{ padding: '0.75rem' }}>Name</th>
                <th style={{ padding: '0.75rem' }}>Contact Person</th>
                <th style={{ padding: '0.75rem' }}>Mobile</th>
                <th style={{ padding: '0.75rem' }}>Email</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No customers found. Add a customer above.
                  </td>
                </tr>
              ) : (
                customers.map(c => (
                  <tr key={c.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 500 }}>{c.name}</td>
                    <td style={{ padding: '0.75rem' }}>{c.contactPerson}</td>
                    <td style={{ padding: '0.75rem' }}>{c.mobile}</td>
                    <td style={{ padding: '0.75rem' }}>{c.email}</td>
                    <td style={{ padding: '0.75rem', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button onClick={() => editCustomer(c)} className="btn" style={{ padding: '0.25rem 0.5rem', background: 'transparent', color: 'var(--primary-color)' }}>
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => deleteCustomer(c.id)} className="btn" style={{ padding: '0.25rem 0.5rem', background: 'transparent', color: 'var(--status-pending)' }}>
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

export default CustomerMaster;
