import { useState, useEffect } from 'react';
import { Play, CheckCircle2, ShieldAlert, LogOut, Clock, UserCheck } from 'lucide-react';

const EmployeePortal = () => {
  const [employees, setEmployees] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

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
    const savedEmployees = localStorage.getItem('shree_employees');
    if (savedEmployees) setEmployees(JSON.parse(savedEmployees));

    const savedJobs = localStorage.getItem('shree_jobs');
    if (savedJobs) setJobs(JSON.parse(savedJobs));
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (selectedDept && selectedEmpId) {
      setIsLoggedIn(true);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setSelectedEmpId('');
  };

  const activeEmployeeName = employees.find(e => e.id === selectedEmpId)?.name || 'Unknown';
  const filteredEmployees = employees.filter(e => e.department === selectedDept);

  // Start task handler
  const handleStartTask = (jobId) => {
    const updatedJobs = jobs.map(job => {
      if (job.id === jobId) {
        const stage = selectedDept;
        const tracking = job.tracking || {};
        const currentStageData = tracking[stage] || { status: 'Pending' };

        const updatedTracking = {
          ...tracking,
          [stage]: {
            ...currentStageData,
            status: 'In Progress',
            startedBy: activeEmployeeName,
            startTime: new Date().toLocaleString()
          }
        };

        return {
          ...job,
          status: stage, // Set overall job status to current department in progress
          tracking: updatedTracking
        };
      }
      return job;
    });

    setJobs(updatedJobs);
    localStorage.setItem('shree_jobs', JSON.stringify(updatedJobs));
  };

  // Complete task handler
  const handleCompleteTask = (jobId) => {
    const updatedJobs = jobs.map(job => {
      if (job.id === jobId) {
        const stage = selectedDept;
        const tracking = job.tracking || {};
        const currentStageData = tracking[stage] || {};

        const updatedTracking = {
          ...tracking,
          [stage]: {
            ...currentStageData,
            status: 'Completed',
            completedBy: activeEmployeeName,
            endTime: new Date().toLocaleString()
          }
        };

        // Determine next stage
        let nextOverallStatus = stage;
        if (stage === 'Designing') nextOverallStatus = 'Printing';
        else if (stage === 'Printing') nextOverallStatus = 'Cutting';
        else if (stage === 'Cutting') nextOverallStatus = 'Lamination';
        else if (stage === 'Lamination') nextOverallStatus = 'Binding';
        else if (stage === 'Binding') nextOverallStatus = 'Packing';
        else if (stage === 'Packing') nextOverallStatus = 'Ready for delivery';
        else if (stage === 'Numbering') nextOverallStatus = 'Ready for delivery'; // Secondary/optional stage
        else if (stage === 'Ready for delivery') nextOverallStatus = 'Dispatch';
        else if (stage === 'Dispatch') nextOverallStatus = 'Completed';

        return {
          ...job,
          status: nextOverallStatus,
          tracking: updatedTracking
        };
      }
      return job;
    });

    setJobs(updatedJobs);
    localStorage.setItem('shree_jobs', JSON.stringify(updatedJobs));
  };

  // Get active jobs for this department
  const getDeptJobs = () => {
    return jobs.filter(job => {
      const tracking = job.tracking || {};
      const stageInfo = tracking[selectedDept] || { status: 'Pending' };
      // Show jobs that are not completed yet in this department
      return stageInfo.status !== 'Completed';
    });
  };

  if (!isLoggedIn) {
    return (
      <div style={{ maxWidth: '500px', margin: '4rem auto', animation: 'scaleIn 0.5s ease both' }}>
        <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
          <UserCheck size={48} style={{ color: 'var(--primary-color)', marginBottom: '1.5rem' }} />
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem', fontWeight: 800 }}>Employee Portal</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Choose your department and identity to begin work logs.</p>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Select Department *</label>
              <select
                required
                value={selectedDept}
                onChange={(e) => { setSelectedDept(e.target.value); setSelectedEmpId(''); }}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem' }}
              >
                <option value="">-- Choose Department --</option>
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}>Your Identity Name *</label>
              <select
                required
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                disabled={!selectedDept}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '0.5rem' }}
              >
                <option value="">-- Select Employee --</option>
                {filteredEmployees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
              </select>
              {selectedDept && filteredEmployees.length === 0 && (
                <p style={{ color: 'var(--status-pending)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                  ⚠️ No employees registered for {selectedDept} master. Please add one in Employee Master first.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.8rem', marginTop: '1rem', fontSize: '1rem' }}
              disabled={!selectedEmpId}
            >
              Access Log Sheet
            </button>
          </form>
        </div>
      </div>
    );
  }

  const deptJobs = getDeptJobs();

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">
            <Clock size={28} style={{ display: 'inline', marginRight: '10px', color: 'var(--primary-color)' }} />
            {selectedDept} Log Sheet
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Logged in as: <strong style={{ color: 'var(--text-primary)' }}>{activeEmployeeName}</strong>
          </p>
        </div>
        <button className="btn" onClick={handleLogout} style={{ background: '#fee2e2', color: '#ef4444', border: 'none' }}>
          <LogOut size={16} /> Logout Portal
        </button>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 700 }}>
          Queue of Jobs for {selectedDept}
        </h2>

        {deptJobs.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <CheckCircle2 size={48} style={{ color: 'var(--status-completed)', marginBottom: '1rem', display: 'block', margin: '0 auto 1rem' }} />
            No pending tasks. Everything completed in {selectedDept} department!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {deptJobs.map(job => {
              const tracking = job.tracking || {};
              const stageInfo = tracking[selectedDept] || { status: 'Pending' };
              const inProgress = stageInfo.status === 'In Progress';

              return (
                <div
                  key={job.id}
                  style={{
                    padding: '1.5rem',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    background: inProgress ? 'rgba(245, 158, 11, 0.03)' : 'var(--bg-card)',
                    borderColor: inProgress ? 'var(--status-progress)' : 'var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    transition: 'all 0.3s'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 800, color: 'var(--primary-color)', fontSize: '1.1rem' }}>{job.jobNo}</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>• Date: {job.jobDate}</span>
                      <span style={{
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        backgroundColor: inProgress ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: inProgress ? 'var(--status-progress)' : 'var(--status-pending)'
                      }}>
                        {stageInfo.status}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>{job.jobName}</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      Quantity: <strong>{job.quantity}</strong> | Job Size: <strong>{job.jobSizeName || job.jobSize}</strong> | Machine: <strong>{job.machineName}</strong>
                    </p>

                    {/* Log status context */}
                    {stageInfo.startedBy && (
                      <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        🚀 Started by <strong style={{ color: 'var(--text-primary)' }}>{stageInfo.startedBy}</strong> at {stageInfo.startTime}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    {!inProgress ? (
                      <button
                        onClick={() => handleStartTask(job.id)}
                        className="btn btn-primary"
                        style={{ backgroundColor: 'var(--status-progress)', hoverColor: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                      >
                        <Play size={16} /> Start Production Stage
                      </button>
                    ) : (
                      <button
                        onClick={() => handleCompleteTask(job.id)}
                        className="btn btn-primary"
                        style={{ backgroundColor: 'var(--status-completed)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                      >
                        <CheckCircle2 size={16} /> Complete Task
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeePortal;
