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
  PieChart
} from 'lucide-react';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <Printer className="sidebar-logo" size={28} />
        <span className="sidebar-title">SHREE</span>
      </div>
      
      <nav className="sidebar-nav">
        <div className="nav-section">
          <div className="nav-section-title">Main</div>
          <NavLink to="/" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>
          <NavLink to="/jobs" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Briefcase size={20} />
            Job Entry
          </NavLink>
        </div>

        <div className="nav-section">
          <div className="nav-section-title">Masters</div>
          <NavLink to="/masters/customers" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Users size={20} />
            Customers
          </NavLink>
          <NavLink to="/masters/paper" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <FileText size={20} />
            Paper
          </NavLink>
          <NavLink to="/masters/machine" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Settings size={20} />
            Machine
          </NavLink>
          <NavLink to="/masters/size" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Users size={20} /> {/* Placeholder icon */}
            Size
          </NavLink>
          <NavLink to="/masters/plate" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Users size={20} /> {/* Placeholder icon */}
            Plate
          </NavLink>
          <NavLink to="/masters/binding" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <BookOpen size={20} />
            Binding
          </NavLink>
          <NavLink to="/masters/finishing" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <Scissors size={20} />
            Finishing
          </NavLink>
        </div>

        <div className="nav-section">
          <div className="nav-section-title">Reports & Billing</div>
          <NavLink to="/reports" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
            <PieChart size={20} />
            Production
          </NavLink>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;
