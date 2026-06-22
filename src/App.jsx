import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import Dashboard from './pages/Dashboard/Dashboard';
import CustomerMaster from './pages/Masters/CustomerMaster';
import PaperMaster from './pages/Masters/PaperMaster';
import MachineMaster from './pages/Masters/MachineMaster';
import SizeMaster from './pages/Masters/SizeMaster';
import PlateMaster from './pages/Masters/PlateMaster';
import BindingMaster from './pages/Masters/BindingMaster';
import FinishingMaster from './pages/Masters/FinishingMaster';
import LaminationMaster from './pages/Masters/LaminationMaster';
import InkMaster from './pages/Masters/InkMaster';
import JobTypesMaster from './pages/Masters/JobTypesMaster';
import DuplicateMaster from './pages/Masters/DuplicateMaster';
import EmployeeMaster from './pages/Masters/EmployeeMaster';
import EmployeePortal from './pages/Auth/EmployeePortal';
import JobEntry from './pages/JobEntry/JobEntry';
import JobTracking from './pages/Dashboard/JobTracking';
import BillingModules from './pages/Billing/BillingModules';
import ProductionReports from './pages/Production/ProductionReports';
import PaperCalculation from './pages/Operations/PaperCalculation';
import './App.css';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          
          <Route path="jobs" element={<JobEntry />} />
          <Route path="paper-calculation" element={<PaperCalculation />} />
          <Route path="tracking" element={<JobTracking />} />
          <Route path="portal" element={<EmployeePortal />} />
          <Route path="billing" element={<BillingModules />} />
          <Route path="reports" element={<ProductionReports />} />
          
          <Route path="masters/customers" element={<CustomerMaster />} />
          <Route path="masters/paper" element={<PaperMaster />} />
          <Route path="masters/machine" element={<MachineMaster />} />
          <Route path="masters/size" element={<SizeMaster />} />
          <Route path="masters/plate" element={<PlateMaster />} />
          <Route path="masters/binding" element={<BindingMaster />} />
          <Route path="masters/lamination" element={<LaminationMaster />} />
          <Route path="masters/ink" element={<InkMaster />} />
          <Route path="masters/job-types" element={<JobTypesMaster />} />
          <Route path="masters/duplicate" element={<DuplicateMaster />} />
          <Route path="masters/employees" element={<EmployeeMaster />} />
          <Route path="masters/finishing" element={<FinishingMaster />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
