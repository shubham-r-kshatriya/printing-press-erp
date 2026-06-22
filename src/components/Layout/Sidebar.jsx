import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Settings, 
  Printer, 
  Scissors,
  BookOpen,
  Briefcase,
  PieChart,
  Layers,
  Paintbrush,
  Copy,
  Truck,
  UserCheck,
  TrendingUp,
  Calculator,
  X
} from 'lucide-react';

const Sidebar = ({ isOpen, closeSidebar }) => {
  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Printer className="sidebar-logo" size={28} />
          <div className="sidebar-brand">
            <span className="sidebar-title">PressFlow ERP</span>
            <span className="sidebar-subtitle">Shree Printing Press</span>
          </div>
        </div>
        <button className="mobile-close-btn" onClick={closeSidebar}>
          <X size={24} />
        </button>
      </div>
      
      <nav className="sidebar-nav">
        {/* SECTION 1: OVERVIEW */}
        <div className="nav-section">
          <div className="nav-section-title">Overview</div>
          <NavLink to="/" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>
          <NavLink to="/tracking" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <TrendingUp size={20} />
            Job Tracking
          </NavLink>
        </div>

        {/* SECTION 2: OPERATIONS */}
        <div className="nav-section">
          <div className="nav-section-title">Operations</div>
          <NavLink to="/jobs" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Briefcase size={20} />
            Job Entry
          </NavLink>
          <NavLink to="/paper-calculation" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Calculator size={20} />
            Paper Calculation
          </NavLink>
          <NavLink to="/billing" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Truck size={20} />
            Delivery & Billing
          </NavLink>
          <NavLink to="/portal" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <UserCheck size={20} />
            Employee Portal
          </NavLink>
        </div>

        {/* SECTION 3: CONFIG MASTERS */}
        <div className="nav-section">
          <div className="nav-section-title">Masters</div>
          <NavLink to="/masters/customers" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Users size={20} />
            Customers
          </NavLink>
          <NavLink to="/masters/paper" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <FileText size={20} />
            Paper stock
          </NavLink>
          <NavLink to="/masters/size" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Layers size={20} />
            Sizes list
          </NavLink>
          <NavLink to="/masters/machine" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Settings size={20} />
            Machines
          </NavLink>
          <NavLink to="/masters/plate" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Layers size={20} />
            Plates
          </NavLink>
          <NavLink to="/masters/binding" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <BookOpen size={20} />
            Binding
          </NavLink>
          <NavLink to="/masters/lamination" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Layers size={20} />
            Lamination
          </NavLink>
          <NavLink to="/masters/ink" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Paintbrush size={20} />
            Ink color
          </NavLink>
          <NavLink to="/masters/job-types" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Briefcase size={20} />
            Job Types
          </NavLink>
          <NavLink to="/masters/duplicate" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Copy size={20} />
            Duplicate Set
          </NavLink>
          <NavLink to="/masters/employees" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Users size={20} />
            Employees
          </NavLink>
          <NavLink to="/masters/finishing" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Scissors size={20} />
            Finishing
          </NavLink>
        </div>

        {/* SECTION 4: REPORTS */}
        <div className="nav-section">
          <div className="nav-section-title">Reports</div>
          <NavLink to="/reports" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <PieChart size={20} />
            Production logs
          </NavLink>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;
