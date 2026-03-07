import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import './SchemesWorks.css';

const SchemesWorks = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSchemeDetails = async () => {
      try {
        setLoading(true);
        const schemeData = await api.getSchemeById(id);
        setScheme(schemeData);
      } catch (err) {
        console.error('Error fetching scheme details:', err);
        setError('Failed to load scheme information');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchSchemeDetails();
    }
  }, [id]);

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return '-';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) return <div className="loading-container">Loading scheme details...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!scheme) return <div className="error-message">Scheme not found</div>;

  return (
    <div className="schemes-works-page">
      <div className="page-header">
        <div>
          <button className="back-button" onClick={() => navigate('/schemes')}>
            ← Back to Schemes
          </button>
        </div>
      </div>

      {/* Scheme Details Section */}
      <div className="scheme-details-card">
        <h1 style={{ marginBottom: '1.5rem', fontSize: '1.75rem', fontWeight: '600' }}>
          {scheme.name}
        </h1>
        <div className="scheme-details-grid">
          <div className="detail-item">
            <span className="detail-label">Scheme Code</span>
            <span className="detail-value">{scheme.code}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Amount</span>
            <span className="detail-value amount">{formatCurrency(scheme.amount)}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Date</span>
            <span className="detail-value">{formatDate(scheme.date)}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Status</span>
            <span className="detail-value">{scheme.status || 'Active'}</span>
          </div>
        </div>
        {scheme.description && (
          <div style={{ marginTop: '1.5rem' }}>
            <span className="detail-label">Description</span>
            <p style={{ marginTop: '0.5rem', color: 'var(--text-primary)' }}>
              {scheme.description}
            </p>
          </div>
        )}
      </div>

      {/* Projects Table Section */}
      <div className="projects-section">
        <div className="section-header">
          <h2>Projects in this Scheme ({scheme.projects?.length || 0})</h2>
        </div>
        <div className="table-container">
          {scheme.projects && scheme.projects.length > 0 ? (
            <table className="projects-table">
              <thead>
                <tr>
                  <th>Work Name</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {scheme.projects.map((project) => (
                  <tr key={project.id}>
                    <td>
                      <div>
                        <div style={{ fontWeight: '500' }}>{project.name_english}</div>
                        {project.name_marathi && (
                          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            {project.name_marathi}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>{formatCurrency(project.estimated_cost)}</td>
                    <td>
                      <span className={`status-badge ${(project.status || 'pending').toLowerCase()}`}>
                        {project.status || 'PENDING'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              No projects found in this scheme
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SchemesWorks;
