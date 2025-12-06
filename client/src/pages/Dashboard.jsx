import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import './Dashboard.css';

function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        projects: 0,
        fds: 0,
        bills: 0,
        totalFDAmount: 0,
        totalBillAmount: 0
    });
    const [recentProjects, setRecentProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const [projects, fds, bills] = await Promise.all([
                api.getProjects(),
                api.getFDs(),
                api.getBills()
            ]);

            const totalFDAmount = fds.reduce((sum, fd) => sum + parseFloat(fd.principal_amount || 0), 0);
            const totalBillAmount = bills.reduce((sum, bill) => sum + parseFloat(bill.amount || 0), 0);

            setStats({
                projects: projects.length,
                fds: fds.length,
                bills: bills.length,
                totalFDAmount,
                totalBillAmount
            });

            setRecentProjects(projects.slice(0, 5));
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    if (loading) {
        return <div className="dashboard-loading">Loading dashboard...</div>;
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <h1>Dashboard</h1>
                <p>Welcome back, {user?.name}!</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">🏗️</div>
                    <div className="stat-content">
                        <div className="stat-label">Total Projects</div>
                        <div className="stat-value">{stats.projects}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">💰</div>
                    <div className="stat-content">
                        <div className="stat-label">Fixed Deposits</div>
                        <div className="stat-value">{stats.fds}</div>
                        <div className="stat-detail">{formatCurrency(stats.totalFDAmount)}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">🧾</div>
                    <div className="stat-content">
                        <div className="stat-label">Bills</div>
                        <div className="stat-value">{stats.bills}</div>
                        <div className="stat-detail">{formatCurrency(stats.totalBillAmount)}</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">🏢</div>
                    <div className="stat-content">
                        <div className="stat-label">Your Agency</div>
                        <div className="stat-value">{user?.agency?.name}</div>
                        <div className="stat-detail">{user?.role}</div>
                    </div>
                </div>
            </div>

            <div className="dashboard-section">
                <h2>Recent Projects</h2>
                <div className="projects-list">
                    {recentProjects.length > 0 ? (
                        recentProjects.map(project => (
                            <div key={project.id} className="project-item">
                                <div className="project-info">
                                    <h3>{project.name_english}</h3>
                                    {project.name_marathi && <p className="project-marathi">{project.name_marathi}</p>}
                                    <div className="project-meta">
                                        <span className="project-status">{project.status || 'N/A'}</span>
                                        {project.estimated_cost && (
                                            <span className="project-cost">{formatCurrency(project.estimated_cost)}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="empty-state">No projects found</div>
                    )}
                </div>
            </div>

            <div className="quick-links">
                <h2>Quick Actions</h2>
                <div className="quick-links-grid">
                    <a href="/projects" className="quick-link-card">
                        <span className="quick-link-icon">➕</span>
                        <span>Add Project</span>
                    </a>
                    <a href="/fds" className="quick-link-card">
                        <span className="quick-link-icon">💵</span>
                        <span>Add FD</span>
                    </a>
                    <a href="/bills" className="quick-link-card">
                        <span className="quick-link-icon">📄</span>
                        <span>Add Bill</span>
                    </a>
                    <a href="/agencies" className="quick-link-card">
                        <span className="quick-link-icon">🏛️</span>
                        <span>View Agencies</span>
                    </a>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
