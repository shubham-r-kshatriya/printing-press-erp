import { Briefcase, CheckCircle, Clock, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard Overview</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome to Shree Printing Press Management System</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon" style={{ color: 'var(--primary-color)', backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
            <Briefcase size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Active Jobs</h3>
            <p>124</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: 'var(--status-pending)', backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
            <AlertCircle size={24} />
          </div>
          <div className="stat-info">
            <h3>Pending Jobs</h3>
            <p>32</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: 'var(--status-progress)', backgroundColor: 'rgba(234, 179, 8, 0.1)' }}>
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <h3>In Progress</h3>
            <p>45</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ color: 'var(--status-completed)', backgroundColor: 'rgba(34, 197, 94, 0.1)' }}>
            <CheckCircle size={24} />
          </div>
          <div className="stat-info">
            <h3>Completed Today</h3>
            <p>18</p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem', fontWeight: 600 }}>Recent Job Tracking</h2>
        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Job Tracking Table will appear here.
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
