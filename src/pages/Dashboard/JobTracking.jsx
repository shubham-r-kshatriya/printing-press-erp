import { useState, useEffect } from 'react';
import { Eye, Clock, CheckCircle2, ChevronRight, ListFilter } from 'lucide-react';

const JobTracking = () => {
  const [jobs, setJobs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');

  // Stages of job production tracking
  const trackingStages = [
    "Designing",
    "Printing",
    "Cutting",
    "Lamination",
    "Binding",
    "Packing",
    "Ready for delivery",
    "Dispatch",
    "Completed"
  ];

  useEffect(() => {
    const savedJobs = localStorage.getItem('shree_jobs');
    if (savedJobs) setJobs(JSON.parse(savedJobs));

    const savedCustomers = localStorage.getItem('shree_customers');
    if (savedCustomers) setCustomers(JSON.parse(savedCustomers));
  }, []);

  const getCustomerName = (id) => customers.find(c => c.id === id)?.name || 'Unknown';

  const getStageStatus = (job, stage) => {
    // If the overall job is marked as Completed, all stages up to Completed are green
    if (job.status === 'Completed') return 'Completed';

    const tracking = job.tracking || {};
    const stageData = tracking[stage];
    
    if (stageData) {
      return stageData.status; // 'Pending', 'In Progress', 'Completed'
    }

    // Default status logic if not logged yet:
    // If overall status matches this stage, it's either in progress or pending
    if (job.status === stage) {
      return 'In Progress';
    }

    // Determine if stage is past or future:
    const stageIndex = trackingStages.indexOf(stage);
    const jobStatusIndex = trackingStages.indexOf(job.status);

    if (stageIndex < jobStatusIndex) {
      return 'Completed'; // Already passed this stage
    }

    return 'Pending'; // Future stage
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return { bg: '#d1fae5', text: '#065f46', border: 'var(--status-completed)' }; // Green
      case 'In Progress':
        return { bg: '#fef3c7', text: '#92400e', border: 'var(--status-progress)' }; // Yellow
      case 'Pending':
      default:
        return { bg: '#fee2e2', text: '#991b1b', border: 'var(--status-pending)' }; // Red
    }
  };

  const handleManualStatusChange = (jobId, newStatus) => {
    const updated = jobs.map(job => {
      if (job.id === jobId) {
        return { ...job, status: newStatus };
      }
      return job;
    });
    setJobs(updated);
    localStorage.setItem('shree_jobs', JSON.stringify(updated));
  };

  const filteredJobs = filterStatus === 'All' 
    ? jobs 
    : jobs.filter(j => j.status === filterStatus);

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Job Tracking Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Track live status across all stages of production</p>
        </div>
        
        {/* Status Filter */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <ListFilter size={20} style={{ color: 'var(--text-secondary)' }} />
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '0.5rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}
          >
            <option value="All">All Jobs</option>
            {trackingStages.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Legend */}
      <div className="card" style={{ padding: '1rem 2rem', marginBottom: '1.5rem', display: 'flex', gap: '2rem', flexWrap: 'wrap', border: '1px solid var(--border-color)' }}>
        <span style={{ fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Legend Status:</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--status-pending)' }}></span>
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Pending</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--status-progress)' }}></span>
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>In Progress</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--status-completed)' }}></span>
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Completed</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {filteredJobs.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            No jobs found matching selection.
          </div>
        ) : (
          filteredJobs.map(job => (
            <div key={job.id} className="card" style={{ padding: '1.75rem', hover: 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary-color)', marginBottom: '0.25rem' }}>
                    {job.jobNo} — {job.jobName}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Customer: <strong style={{ color: 'var(--text-primary)' }}>{getCustomerName(job.customerId)}</strong> | 
                    Quantity: <strong style={{ color: 'var(--text-primary)' }}>{job.quantity}</strong> | 
                    Delivery: <strong style={{ color: 'var(--text-primary)' }}>{job.deliveryDate || 'N/A'}</strong>
                  </p>
                </div>
                
                {/* Manual Status Override dropdown */}
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem', fontWeight: 600 }}>Change Overall Status</label>
                  <select 
                    value={job.status} 
                    onChange={(e) => handleManualStatusChange(job.id, e.target.value)}
                    style={{ padding: '0.4rem 0.75rem', borderRadius: '0.375rem', border: '1px solid var(--border-color)', fontSize: '0.85rem', fontWeight: 600 }}
                  >
                    {trackingStages.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              {/* Progress Stepper Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                {trackingStages.map((stage, idx) => {
                  const status = getStageStatus(job, stage);
                  const colors = getStatusColor(status);
                  const tracking = job.tracking || {};
                  const log = tracking[stage];

                  return (
                    <div 
                      key={stage} 
                      style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        position: 'relative', 
                        textAlign: 'center',
                        padding: '0.75rem 0.5rem',
                        background: '#f8fafc',
                        borderRadius: '8px',
                        border: `1px solid ${colors.border}`,
                        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)'
                      }}
                    >
                      {/* Badge indicator */}
                      <span 
                        style={{ 
                          width: '10px', 
                          height: '10px', 
                          borderRadius: '50%', 
                          background: colors.border,
                          marginBottom: '0.5rem' 
                        }}
                      />
                      
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', minHeight: '34px' }}>
                        {stage}
                      </span>
                      
                      <span 
                        style={{ 
                          fontSize: '0.7rem', 
                          padding: '0.1rem 0.4rem', 
                          borderRadius: '4px', 
                          fontWeight: 700, 
                          background: colors.bg, 
                          color: colors.text,
                          marginTop: '0.25rem' 
                        }}
                      >
                        {status}
                      </span>

                      {/* Display Start / End details if logged */}
                      {log && log.startedBy && (
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '0.5rem', borderTop: '1px solid #e2e8f0', width: '100%', paddingTop: '0.3rem' }}>
                          <div style={{ fontWeight: 600 }}>By: {log.startedBy}</div>
                          {log.endTime ? <div>Done</div> : <div>Active...</div>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default JobTracking;
