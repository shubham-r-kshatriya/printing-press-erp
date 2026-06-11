import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import Dashboard from './pages/Dashboard/Dashboard';
import CustomerMaster from './pages/Masters/CustomerMaster';
import PaperMaster from './pages/Masters/PaperMaster';
import MachineMaster from './pages/Masters/MachineMaster';
import SizeMaster from './pages/Masters/SizeMaster';
import PlateMaster from './pages/Masters/PlateMaster';
import BindingMaster from './pages/Masters/BindingMaster';
import FinishingMaster from './pages/Masters/FinishingMaster';
import JobEntry from './pages/JobEntry/JobEntry';
import './App.css';

// Placeholder components for other routes
const Placeholder = ({ title }) => (
  <div>
    <div className="page-header">
      <h1 className="page-title">{title}</h1>
    </div>
    <div className="card">
      <p style={{ color: 'var(--text-secondary)' }}>This module is under construction.</p>
    </div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          
          <Route path="jobs" element={<JobEntry />} />
          
          <Route path="masters/customers" element={<CustomerMaster />} />
          <Route path="masters/paper" element={<PaperMaster />} />
          <Route path="masters/machine" element={<MachineMaster />} />
          <Route path="masters/size" element={<SizeMaster />} />
          <Route path="masters/plate" element={<PlateMaster />} />
          <Route path="masters/binding" element={<BindingMaster />} />
          <Route path="masters/finishing" element={<FinishingMaster />} />
          
          <Route path="reports" element={<Placeholder title="Production Report" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
