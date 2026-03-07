import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import './ProjectInfo.css';

const ProjectInfo = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('fds');
  const [stats, setStats] = useState({
    totalFDs: 0,
    totalBills: 0,
    totalFdAmount: 0,
    totalBillAmount: 0
  });

  // --- Checklist State ---
  const [checklistItems, setChecklistItems] = useState([
    { id: 0, label: 'Estimate', stages: { prepared: true, checked: true, approved: false, complete: false } },
    { id: 1, label: 'Technical Sanction', stages: { prepared: true, checked: true, approved: false, complete: true } },
    { id: 2, label: 'Work Order', stages: { prepared: true, checked: false, approved: false, complete: false } },
    { id: 3, label: 'Site Inspection', stages: { prepared: false, checked: false, approved: false, complete: false } },
    { id: 4, label: 'Measurement Book', stages: { prepared: false, checked: false, approved: false, complete: false } },
    { id: 5, label: 'Bill Generation', stages: { prepared: false, checked: false, approved: false, complete: false } },
  ]);

  const stages = [
    { key: 'prepared', label: 'Prepared' },
    { key: 'checked', label: 'Checked' },
    { key: 'approved', label: 'Approved' },
    { key: 'completed', label: 'completed' },
  ];

  const toggleChecklist = (itemId, stageKey) => {
    setChecklistItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          stages: { ...item.stages, [stageKey]: !item.stages[stageKey] }
        };
      }
      return item;
    }));
  };

  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        setLoading(true);
        // Fetch project details
        const projectData = await api.getProjectById(id);

        // Fetch related FDs and Bills for stats
        // Note: The API might return these counts/totals within the project object
        // but if not, we can fetch them separately or calculate them
        // Assuming api.getProjectById returns basic info + counts if available

        setProject(projectData);

        // If the API doesn't return counts, we might need to fetch them
        // Let's assume for now projectData contains what we need or we fetch separately
        // For this implementation, I'll fetch lists to calculate totals if needed
        // but to keep it simple and efficient, I'll rely on what's available or mocked

        // Mock stats calculation for demonstration if not in response
        if (projectData) {
          // Check if FDs and Bills are included or count is available
          const fdCount = projectData._count?.fds || 0;
          const billCount = projectData._count?.bills || 0;

          setStats({
            totalFDs: fdCount,
            totalBills: billCount,
            // Amounts would ideally come from the backend aggregation
            totalFdAmount: 0, // Placeholder
            totalBillAmount: 0 // Placeholder
          });
        }

      } catch (err) {
        console.error('Error fetching project details:', err);
        setError('Failed to load project information');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProjectDetails();
    }
  }, [id]);

  const handleDownload = async (docType) => {
    // This is where you would call the API to download specific documents
    // api.downloadDocument(project.id, docType)
    const response = await api.generateTestingLetter(id, docType);


    const url = window.URL.createObjectURL(response);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${docType}-${project.id}.pdf`;

    document.body.appendChild(link);
    link.click();

    link.remove();
    window.URL.revokeObjectURL(url);

  };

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

  if (loading) return <div className="loading">Loading project details...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!project) return <div className="error-message">Project not found</div>;

  return (
    <div className="project-info-page">
      <div className="page-header">
        <div>
          <button className="back-button" onClick={() => navigate('/projects')}>
            ← Back to Projects
          </button>
          <div style={{ marginTop: '1rem' }}>
            <h1>{project.name_english}</h1>
            {project.name_marathi && (
              <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>
                {project.name_marathi}
              </p>
            )}
          </div>
        </div>
        <span className={`status-badge status-${(project.status || 'pending').toLowerCase()}`}>
          {project.status || 'PENDING'}
        </span>
      </div>

      <div className="stats-section">
        <div className="stat-card">
          <div className="stat-value">{formatCurrency(project.estimated_cost)}</div>
          <div className="stat-label">Estimated Cost</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalFDs}</div>
          <div className="stat-label">Total FDs</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalBills}</div>
          <div className="stat-label">Total Bills</div>
        </div>
      </div>

      <div className="content-container">
        <div className="info-section">
          <div className="info-card">
            <h2>Project Details</h2>
            <div className="info-grid">
              <table className="detail-table">
                <tbody>
                  <tr>
                    <th>Work ID</th>
                    <td>{project.work_id || '-'}</td>
                  </tr>
                  <tr>
                    <th>Tender Number</th>
                    <td>{project.tender_number || '-'}</td>
                  </tr>
                  <tr>
                    <th>Scheme</th>
                    <td>{project.scheme?.name || '-'}</td>
                  </tr>
                  <tr>
                    <th>Agency</th>
                    <td>{project.agency?.name_english || '-'}</td>
                  </tr>
                  <tr>
                    <th>Start Date</th>
                    <td>{formatDate(project.start_date)}</td>
                  </tr>
                  <tr>
                    <th>End Date</th>
                    <td>{formatDate(project.end_date)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="documents-section">
          <div className="documents-card">
            <h2>Project Documents</h2>
            <div className="simple-docs-list">
              {/* Prama - Administrative Approval */}
              <div className="simple-doc-item">
                <span className="doc-name">Prama (Administrative Approval)</span>
                <div className="doc-action">
                  {/* Mock availability: Always available for demo */}
                  <button
                    className="btn-download"
                    onClick={() => handleDownload('Prama')}
                  >
                    Download
                  </button>
                </div>
              </div>

              {/* Completion Certificate */}
              <div className="simple-doc-item">
                <span className="doc-name">NOC</span>
                <div className="doc-action">
                  {project.status === 'COMPLETED' ? (
                    <button
                      className="btn-download"
                      onClick={() => handleDownload('NOC')}
                    >
                      Download
                    </button>
                  ) : (
                    <span className="status-text pending">Pending</span>
                  )}
                </div>
              </div>

              {/* Bill Copy */}
              <div className="simple-doc-item">
                <span className="doc-name">Bill Copy</span>
                <div className="doc-action">
                  {stats.totalBills > 0 ? (
                    <button
                      className="btn-download"
                      onClick={() => handleDownload('Bill Copy')}
                    >
                      Download
                    </button>
                  ) : (
                    <span className="status-text pending">Pending</span>
                  )}
                </div>
              </div>

              {/* Other Documents */}
              <div className="simple-doc-item">
                <span className="doc-name">Other Documents</span>
                <div className="doc-action">
                  <span className="status-text pending">Pending</span>
                </div>
              </div>
            </div>
          </div>
        </div>


        <div className="Generate-documents-section">
          <div className="documents-card">
            <h2>Generate Documents</h2>
            <div className="simple-docs-list">
              {/* Testing Letter */}
              <div className="simple-doc-item">
                <span className="doc-name">Testing Letter</span>
                <div className="doc-action">
                  {/* Mock availability: Always available for demo */}
                  <button
                    className="btn-download"
                    onClick={() => handleDownload('Testing Letter')}
                  >
                    Download
                  </button>
                </div>
              </div>

              {/* Kunn Chithi */}
              <div className="simple-doc-item">
                <span className="doc-name">Kunn Chithi</span>
                <div className="doc-action">
                  {project.status === 'COMPLETED' ? (
                    <button
                      className="btn-download"
                      onClick={() => handleDownload('Kunn Chithi')}
                    >
                      Download
                    </button>
                  ) : (
                    <span className="status-text pending">Pending</span>
                  )}
                </div>
              </div>

              {/* Completion Certificate */}
              <div className="simple-doc-item">
                <span className="doc-name">Completion Certificate</span>
                <div className="doc-action">
                  {stats.totalBills > 0 ? (
                    <button
                      className="btn-download"
                      onClick={() => handleDownload('Completion Certificate')}
                    >
                      Download
                    </button>
                  ) : (
                    <span className="status-text pending">Pending</span>
                  )}
                </div>
              </div>

              {/* Sub Division Letter */}
              <div className="simple-doc-item">
                <span className="doc-name">Sub Division Letter</span>
                <div className="doc-action">
                  {stats.totalBills > 0 ? (
                    <button
                      className="btn-download"
                      onClick={() => handleDownload('Sub Division Letter')}
                    >
                      Download
                    </button>
                  ) : (
                    <span className="status-text pending">Pending</span>
                  )}
                </div>
              </div>

              {/* FDR Letter */}
              <div className="simple-doc-item">
                <span className="doc-name">FDR Letter</span>
                <div className="doc-action">
                  {stats.totalBills > 0 ? (
                    <button
                      className="btn-download"
                      onClick={() => handleDownload('FDR Letter')}
                    >
                      Download
                    </button>
                  ) : (
                    <span className="status-text pending">Pending</span>
                  )}
                </div>
              </div>

              {/* Other Documents */}
              <div className="simple-doc-item">
                <span className="doc-name">Other Documents</span>
                <div className="doc-action">
                  <span className="status-text pending">Pending</span>
                </div>
              </div>
            </div>
          </div>
        </div>


        {/* Checklist Matrix Section */}
        <div className="checklist-section">
          <div className="info-card">
            <h2>Process Checklist</h2>

            <div style={{ overflowX: 'auto' }}>
              <table className="detail-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th style={{ width: '40%' }}>Task / Stage</th>
                    {stages.map(stage => (
                      <th key={stage.key} style={{ textAlign: 'center', width: '20%' }}>
                        {stage.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {checklistItems.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: '500' }}>{item.label}</td>
                      {stages.map((stage) => (
                        <td key={`${item.id}-${stage.key}`} style={{ textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={item.stages[stage.key]}
                            onChange={() => toggleChecklist(item.id, stage.key)}
                            style={{
                              width: '18px',
                              height: '18px',
                              cursor: 'pointer',
                              accentColor: 'var(--primary-color)'
                            }}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectInfo;
