import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './MainLayout.css';

function MainLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="main-layout">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2>Tender Manager</h2>
                    <p className="user-agency">{user?.agency?.name}</p>
                </div>

                <nav className="sidebar-nav">
                    <Link to="/dashboard" className="nav-item">
                        <span className="nav-icon">📊</span>
                        <span>Dashboard</span>
                    </Link>

                    <Link to="/agencies" className="nav-item">
                        <span className="nav-icon">🏢</span>
                        <span>Agencies</span>
                    </Link>

                    <Link to="/schemes" className="nav-item">
                        <span className="nav-icon">📋</span>
                        <span>Schemes</span>
                    </Link>

                    <Link to="/projects" className="nav-item">
                        <span className="nav-icon">🏗️</span>
                        <span>Projects</span>
                    </Link>

                    <Link to="/fds" className="nav-item">
                        <span className="nav-icon">💰</span>
                        <span>Fixed Deposits</span>
                    </Link>

                    <Link to="/bills" className="nav-item">
                        <span className="nav-icon">🧾</span>
                        <span>Bills</span>
                    </Link>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-info">
                        <div className="user-name">{user?.name}</div>
                        <div className="user-role">{user?.role}</div>
                    </div>
                    <button onClick={handleLogout} className="btn-logout">
                        Logout
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}

export default MainLayout;
