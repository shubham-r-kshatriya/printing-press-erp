import { useState, useEffect } from 'react';
import { Briefcase, Users, IndianRupee, Clock, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    const savedJobs = localStorage.getItem('shree_jobs') ? JSON.parse(localStorage.getItem('shree_jobs')) : [];
    setJobs(savedJobs);

    const savedCustomers = localStorage.getItem('shree_customers') ? JSON.parse(localStorage.getItem('shree_customers')) : [];
    setCustomers(savedCustomers);
  }, []);

  const getCustomerName = (id) => customers.find(c => c.id === id)?.name || 'Unknown';

  // Calculate statistics
  const activeJobs = jobs.filter(j => j.status !== 'Completed').length;
  const completedJobs = jobs.filter(j => j.status === 'Completed').length;
  const customerCount = customers.length;
  
  const totalRevenue = jobs.reduce((acc, j) => acc + parseFloat(j.jobRate || 0), 0);
  const outstandingAmount = jobs.reduce((acc, j) => acc + parseFloat(j.balance || 0), 0);

  const recentJobs = jobs.slice().reverse().slice(0, 5); // Latest 5 jobs

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard Overview</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome to PressFlow ERP — Shree Printing Press Management System</p>
      </div>

      {/* Stats Widgets */}
      <div className="dashboard-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        
        <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div className="stat-icon" style={{ color: 'var(--primary-color)', backgroundColor: 'rgba(79, 70, 229, 0.1)', padding: '1rem', borderRadius: '12px' }}>
            <Briefcase size={24} />
          </div>
          <div className="stat-info">
            <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>ACTIVE JOBS</h3>
            <p style={{ fontSize: '1.75rem', fontWeight: 800 }}>{activeJobs}</p>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>→ {completedJobs} completed</span>
          </div>
        </div>

        <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div className="stat-icon" style={{ color: 'var(--accent-color)', backgroundColor: 'rgba(56, 189, 248, 0.1)', padding: '1rem', borderRadius: '12px' }}>
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>CUSTOMERS</h3>
            <p style={{ fontSize: '1.75rem', fontWeight: 800 }}>{customerCount}</p>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>total directories</span>
          </div>
        </div>

        <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div className="stat-icon" style={{ color: 'var(--status-completed)', backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: '12px' }}>
            <IndianRupee size={24} />
          </div>
          <div className="stat-info">
            <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>REVENUE</h3>
            <p style={{ fontSize: '1.75rem', fontWeight: 800 }}>₹{totalRevenue.toLocaleString()}</p>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>billed job values</span>
          </div>
        </div>

        <div className="stat-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1.5rem' }}>
          <div className="stat-icon" style={{ color: 'var(--status-pending)', backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '12px' }}>
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>PENDING AMOUNT</h3>
            <p style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--status-pending)' }}>₹{outstandingAmount.toLocaleString()}</p>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>outstanding collections</span>
          </div>
        </div>

      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', flexWrap: 'wrap' }}>
        
        {/* Recent Jobs Table */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Recent Jobs</h2>
            <Link to="/jobs" className="btn" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              Create Job Ticket <ArrowUpRight size={14} />
            </Link>
          </div>
          
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Customer</th>
                  <th>Quantity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentJobs.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                      No recent jobs found. Go to Job Entry to generate a ticket.
                    </td>
                  </tr>
                ) : (
                  recentJobs.map(job => (
                    <tr key={job.id}>
                      <td style={{ fontWeight: 800, color: 'var(--primary-color)' }}>{job.jobNo}</td>
                      <td>{getCustomerName(job.customerId)}</td>
                      <td>{parseInt(job.quantity).toLocaleString()}</td>
                      <td>
                        <span style={{ 
                          padding: '0.25rem 0.5rem', 
                          borderRadius: '4px', 
                          fontSize: '0.75rem', 
                          fontWeight: 700,
                          backgroundColor: job.status === 'Completed' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                          color: job.status === 'Completed' ? 'var(--status-completed)' : 'var(--status-progress)'
                        }}>
                          {job.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Help Card */}
        <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary-color), var(--primary-hover))', color: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.75rem' }}>Quick Actions</h2>
            <p style={{ opacity: 0.9, fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Welcome to the PrintPress central control dashboard. Use the sidebar to log configurations in Masters before starting a new job sheet!
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link to="/portal" className="btn" style={{ width: '100%', border: 'none', background: 'rgba(255,255,255,0.2)', color: '#fff', justifyContent: 'center' }}>
              Open Employee Portal
            </Link>
            <Link to="/billing" className="btn animate-pulse" style={{ width: '100%', border: 'none', background: '#ffffff', color: 'var(--primary-color)', justifyContent: 'center' }}>
              Generate Bill Invoice
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
