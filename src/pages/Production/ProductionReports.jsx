import { useState, useEffect } from 'react';
import { BarChart, PieChart, TrendingUp, Printer, Scissors, Layers, CheckCircle } from 'lucide-react';

const ProductionReports = () => {
  const [jobs, setJobs] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [machines, setMachines] = useState([]);
  const [papers, setPapers] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setJobs(localStorage.getItem('shree_jobs') ? JSON.parse(localStorage.getItem('shree_jobs')) : []);
    setCustomers(localStorage.getItem('shree_customers') ? JSON.parse(localStorage.getItem('shree_customers')) : []);
    setMachines(localStorage.getItem('shree_machines') ? JSON.parse(localStorage.getItem('shree_machines')) : []);
    setPapers(localStorage.getItem('shree_papers') ? JSON.parse(localStorage.getItem('shree_papers')) : []);
  }, []);

  const getCustomerName = (id) => customers.find(c => c.id === id)?.name || 'Unknown';

  // 1. Daily Production
  const dailyJobs = jobs.filter(j => j.jobDate === selectedDate);
  const dailyTotalQty = dailyJobs.reduce((acc, curr) => acc + parseFloat(curr.quantity || 0), 0);
  const dailyCompletedJobs = dailyJobs.filter(j => j.status === 'Completed').length;

  // 2. Machine Wise Production
  const getMachineProduction = () => {
    const summary = {};
    // Seed machines
    machines.forEach(m => {
      summary[m.machineName] = { count: 0, totalQty: 0, totalSheets: 0 };
    });

    // Populate
    jobs.forEach(job => {
      const name = job.machineName;
      if (name) {
        if (!summary[name]) {
          summary[name] = { count: 0, totalQty: 0, totalSheets: 0 };
        }
        summary[name].count += 1;
        summary[name].totalQty += parseFloat(job.quantity || 0);
        summary[name].totalSheets += parseFloat(job.totalSheets || 0);
      }
    });

    return Object.keys(summary).map(key => ({
      name: key,
      ...summary[key]
    }));
  };

  // 3. Employee stage tracking logs
  const getEmployeeTasks = () => {
    const employeeLog = {};
    jobs.forEach(job => {
      const tracking = job.tracking || {};
      Object.keys(tracking).forEach(stage => {
        const stageData = tracking[stage];
        if (stageData) {
          if (stageData.startedBy) {
            if (!employeeLog[stageData.startedBy]) employeeLog[stageData.startedBy] = { started: 0, completed: 0 };
            employeeLog[stageData.startedBy].started += 1;
          }
          if (stageData.completedBy) {
            if (!employeeLog[stageData.completedBy]) employeeLog[stageData.completedBy] = { started: 0, completed: 0 };
            employeeLog[stageData.completedBy].completed += 1;
          }
        }
      });
    });

    return Object.keys(employeeLog).map(name => ({
      name,
      started: employeeLog[name].started,
      completed: employeeLog[name].completed
    }));
  };

  // 4. Paper Consumption Report
  const getPaperConsumption = () => {
    const summary = {};
    jobs.forEach(job => {
      // Find paper details
      const paper = papers.find(p => p.id === job.paperId);
      const paperKey = paper 
        ? `${paper.paperType} - ${paper.gsm} GSM (${paper.paperSize})` 
        : (job.paperType ? `${job.paperType} (${job.originalSheetSize || 'Parent Size'})` : 'Default Paper');

      const sheets = parseFloat(job.totalSheets || 0);
      const cost = parseFloat(job.paperCost || 0);

      if (!summary[paperKey]) {
        summary[paperKey] = { sheets: 0, cost: 0, jobCount: 0 };
      }

      summary[paperKey].sheets += sheets;
      summary[paperKey].cost += cost;
      summary[paperKey].jobCount += 1;
    });

    return Object.keys(summary).map(key => ({
      paperDetail: key,
      ...summary[key]
    }));
  };

  // Status summaries
  const pendingJobsCount = jobs.filter(j => j.status !== 'Completed').length;
  const completedJobsCount = jobs.filter(j => j.status === 'Completed').length;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Production & Consumption Reports</h1>
          <p style={{ color: 'var(--text-secondary)' }}>View production throughput, employee activity, and paper stock logs</p>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.25rem' }}>Select Statement Date</label>
          <input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)} 
            style={{ padding: '0.5rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}
          />
        </div>
      </div>

      {/* Top statistics widgets */}
      <div className="dashboard-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-info">
            <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Daily Created Jobs ({selectedDate})</h3>
            <p style={{ fontSize: '1.75rem', fontWeight: 800 }}>{dailyJobs.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Daily Print Run Qty</h3>
            <p style={{ fontSize: '1.75rem', fontWeight: 800 }}>{dailyTotalQty.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Active / Pending</h3>
            <p style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--status-pending)' }}>{pendingJobsCount}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-info">
            <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Total Completed Jobs</h3>
            <p style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--status-completed)' }}>{completedJobsCount}</p>
          </div>
        </div>
      </div>

      {/* Main grids */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Section 1: Daily list and machine production */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', flexWrap: 'wrap' }}>
          
          {/* Daily Jobs Created Card */}
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', fontWeight: 700 }}>Daily Jobs List ({selectedDate})</h3>
            <div style={{ overflowX: 'auto', maxHeight: '350px' }}>
              <table>
                <thead>
                  <tr>
                    <th>Job No</th>
                    <th>Customer</th>
                    <th>Qty</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dailyJobs.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No jobs registered for this date.</td>
                    </tr>
                  ) : (
                    dailyJobs.map(j => (
                      <tr key={j.id}>
                        <td style={{ fontWeight: 700 }}>{j.jobNo}</td>
                        <td>{getCustomerName(j.customerId)}</td>
                        <td>{j.quantity}</td>
                        <td>
                          <span style={{ 
                            fontSize: '0.75rem', 
                            padding: '0.2rem 0.5rem', 
                            borderRadius: '4px',
                            backgroundColor: j.status === 'Completed' ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)',
                            color: j.status === 'Completed' ? 'var(--status-completed)' : 'var(--status-progress)',
                            fontWeight: 700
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

          {/* Machine Wise Production Card */}
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', fontWeight: 700 }}>Machine Performance Summary</h3>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Machine Name</th>
                    <th>Jobs Run</th>
                    <th>Printed Qty</th>
                    <th>Parent Sheets</th>
                  </tr>
                </thead>
                <tbody>
                  {getMachineProduction().length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No machine production logs.</td>
                    </tr>
                  ) : (
                    getMachineProduction().map(item => (
                      <tr key={item.name}>
                        <td style={{ fontWeight: 700, color: 'var(--primary-color)' }}>{item.name}</td>
                        <td>{item.count}</td>
                        <td>{item.totalQty.toLocaleString()} Pcs</td>
                        <td>{item.totalSheets.toLocaleString()} Sheets</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Section 2: Paper consumption and employee activity */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem', flexWrap: 'wrap' }}>
          
          {/* Paper consumption card */}
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', fontWeight: 700 }}>Paper Stocks & Consumption Ledger</h3>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Paper Detail (Size/Type)</th>
                    <th>Jobs Count</th>
                    <th>Total Sheets Used</th>
                    <th>Total Paper Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {getPaperConsumption().length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No paper stock records used.</td>
                    </tr>
                  ) : (
                    getPaperConsumption().map((item, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 600 }}>{item.paperDetail}</td>
                        <td>{item.jobCount}</td>
                        <td>{item.sheets.toLocaleString()} Sheets</td>
                        <td style={{ fontWeight: 700, color: 'var(--status-completed)' }}>₹{item.cost.toFixed(2)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Employee Task logs card */}
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', marginBottom: '1.25rem', fontWeight: 700 }}>Employee Stage Completions</h3>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>Employee Name</th>
                    <th>Started Logs</th>
                    <th>Completed Logs</th>
                  </tr>
                </thead>
                <tbody>
                  {getEmployeeTasks().length === 0 ? (
                    <tr>
                      <td colSpan="3" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No worker log sheets recorded.</td>
                    </tr>
                  ) : (
                    getEmployeeTasks().map(emp => (
                      <tr key={emp.name}>
                        <td style={{ fontWeight: 700 }}>{emp.name}</td>
                        <td style={{ color: 'var(--status-progress)', fontWeight: 600 }}>{emp.started} Tasks</td>
                        <td style={{ color: 'var(--status-completed)', fontWeight: 600 }}>{emp.completed} Done</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default ProductionReports;
