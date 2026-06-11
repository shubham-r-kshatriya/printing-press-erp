import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Bell, UserCircle } from 'lucide-react';

const MainLayout = () => {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            {/* Breadcrumbs or Title could go here */}
          </div>
          <div className="topbar-right">
            <button className="btn" style={{ background: 'transparent', color: 'var(--text-secondary)'}}>
              <Bell size={20} />
            </button>
            <div className="user-profile">
              <UserCircle size={28} style={{ color: 'var(--primary-color)'}} />
              <span>Admin</span>
            </div>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
