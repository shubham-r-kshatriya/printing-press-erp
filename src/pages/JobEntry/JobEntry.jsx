import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';

const JobEntry = () => {
  const [customers, setCustomers] = useState([]);
  const [papers, setPapers] = useState([]);
  const [jobs, setJobs] = useState([]);
  
  const [formData, setFormData] = useState({
    jobNo: '',
    jobDate: new Date().toISOString().split('T')[0],
    customerId: '',
    jobType: '',
    jobName: '',
    quantity: '',
    deliveryDate: '',
    paperId: '',
    oneSideOrBoth: 'One Side',
    printingType: 'Original Printing',
    status: 'Pending'
  });

  useEffect(() => {
    const savedCustomers = localStorage.getItem('shree_customers');
    if (savedCustomers) setCustomers(JSON.parse(savedCustomers));

    const savedPapers = localStorage.getItem('shree_papers');
    if (savedPapers) setPapers(JSON.parse(savedPapers));

    const savedJobs = localStorage.getItem('shree_jobs');
    if (savedJobs) {
      const parsed = JSON.parse(savedJobs);
      setJobs(parsed);
      // Auto generate next Job No based on highest existing
      setFormData(prev => ({ ...prev, jobNo: `JOB-${parsed.length + 1001}` }));
    } else {
      setFormData(prev => ({ ...prev, jobNo: `JOB-1001` }));
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newJob = { ...formData, id: Date.now().toString() };
    const updatedJobs = [...jobs, newJob];
    
    setJobs(updatedJobs);
    localStorage.setItem('shree_jobs', JSON.stringify(updatedJobs));
    
    // Reset form but keep auto Job No incrementing
    setFormData({
      jobNo: `JOB-${updatedJobs.length + 1001}`,
      jobDate: new Date().toISOString().split('T')[0],
      customerId: '',
      jobType: '',
      jobName: '',
      quantity: '',
      deliveryDate: '',
      paperId: '',
      oneSideOrBoth: 'One Side',
      printingType: 'Original Printing',
      status: 'Pending'
    });
    alert("Job created successfully!");
  };

  const getCustomerName = (id) => customers.find(c => c.id === id)?.name || 'Unknown';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Job Entry</h1>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Create New Job</h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Job No. (Auto)</label>
              <input type="text" disabled value={formData.jobNo} style={{ width: '100%', padding: '0.6rem', borderRadius: '0.5rem' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Job Date</label>
              <input type="date" name="jobDate" value={formData.jobDate} onChange={handleInputChange} style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Customer Name *</label>
              <select required name="customerId" value={formData.customerId} onChange={handleInputChange} style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}>
                <option value="">Select Customer</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Job Name *</label>
              <input required type="text" name="jobName" value={formData.jobName} onChange={handleInputChange} style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Quantity *</label>
              <input required type="number" name="quantity" value={formData.quantity} onChange={handleInputChange} style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Delivery Date</label>
              <input type="date" name="deliveryDate" value={formData.deliveryDate} onChange={handleInputChange} style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }} />
            </div>
            
            <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--primary-color)' }}>Paper & Printing Details</h3>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Paper Selection *</label>
              <select required name="paperId" value={formData.paperId} onChange={handleInputChange} style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}>
                <option value="">Select Paper</option>
                {papers.map(p => <option key={p.id} value={p.id}>{p.paperType} - {p.gsm} GSM ({p.paperSize})</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Sides</label>
              <select name="oneSideOrBoth" value={formData.oneSideOrBoth} onChange={handleInputChange} style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}>
                <option>One Side</option>
                <option>Both Side</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Printing Type</label>
              <select name="printingType" value={formData.printingType} onChange={handleInputChange} style={{ width: '100%', padding: '0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border-color)' }}>
                <option>Original Printing</option>
                <option>Duplicate Printing</option>
                <option>Triplicate Printing</option>
              </select>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
              <Save size={18} /> Create Job
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Recent Jobs</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                <th style={{ padding: '0.75rem' }}>Job No</th>
                <th style={{ padding: '0.75rem' }}>Customer</th>
                <th style={{ padding: '0.75rem' }}>Job Name</th>
                <th style={{ padding: '0.75rem' }}>Qty</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {jobs.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No jobs found. Create a job above.
                  </td>
                </tr>
              ) : (
                jobs.slice().reverse().map(j => (
                  <tr key={j.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 500, color: 'var(--primary-color)' }}>{j.jobNo}</td>
                    <td style={{ padding: '0.75rem' }}>{getCustomerName(j.customerId)}</td>
                    <td style={{ padding: '0.75rem' }}>{j.jobName}</td>
                    <td style={{ padding: '0.75rem' }}>{j.quantity}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '1rem', 
                        fontSize: '0.75rem', 
                        fontWeight: 600,
                        backgroundColor: j.status === 'Pending' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                        color: j.status === 'Pending' ? 'var(--status-pending)' : 'var(--status-completed)'
                      }}>
                        {j.status}
                      </span>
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

export default JobEntry;
