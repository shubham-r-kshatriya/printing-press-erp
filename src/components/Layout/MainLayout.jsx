import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import ThemeToggle from './ThemeToggle';
import { Bell, UserCircle } from 'lucide-react';

const MainLayout = () => {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <span style={{ fontWeight: 700, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Printing Press Management System
            </span>
          </div>
          <div className="topbar-right">
            <ThemeToggle />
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
