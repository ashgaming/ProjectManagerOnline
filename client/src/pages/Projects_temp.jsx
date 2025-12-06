import React, { useState, useEffect } from 'react';
import api from '../api/client';
import Modal from '../components/Modal';
import './Projects.css';

function Projects() {
    const [projects, setProjects] = useState([]);
    const [schemes, setSchemes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const [editingProject, setEditingProject] = useState(null);
    const [formData, setFormData] = useState({
        scheme_id: '',
        name_english: '',
        name_marathi: '',
        work_id: '',
        tender_number: '',
        estimated_cost: '',
        status: 'PENDING',
        start_date: '',
        end_date: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [projectsData, schemesData] = await Promise.all([
                api.getProjects(),
                api.getSchemes()
            ]);
            setProjects(projectsData);
            setSchemes(schemesData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const submitData = {
                ...formData,
                scheme_id: formData.scheme_id ? parseInt(formData.scheme_id) : null,
                estimated_cost: formData.estimated_cost || null,
                start_date: formData.start_date || null,
                end_date: formData.end_date || null
            };

            if (editingProject) {
                await api.updateProject(editingProject.id, submitData);
            } else {
                await api.createProject(submitData);
            }

            setShowModal(false);
            setEditingProject(null);
            setFormData({
                scheme_id: '',
                name_english: '',
                name_marathi: '',
                work_id: '',
                tender_number: '',
                estimated_cost: '',
                status: 'PENDING',
                start_date: '',
                end_date: ''
            });
            loadData();
        } catch (error) {
            console.error('Error saving project:', error);
            alert('Failed to save project: ' + error.message);
        }
    };

    const handleEdit = (project) => {
        setEditingProject(project);
        setFormData({
            scheme_id: project.scheme_id || '',
            name_english: project.name_english || '',
            name_marathi: project.name_marathi || '',
            work_id: project.work_id || '',
            tender_number: project.tender_number || '',
            estimated_cost: project.estimated_cost || '',
            status: project.status || 'PENDING',
            start_date: project.start_date ? new Date(project.start_date).toISOString().split('T')[0] : '',
            end_date: project.end_date ? new Date(project.end_date).toISOString().split('T')[0] : ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this project?')) {
            try {
                await api.deleteProject(id);
                loadData();
            } catch (error) {
                console.error('Error deleting project:', error);
                alert('Failed to delete project: ' + error.message);
            }
        }
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!uploadFile) return;

        try {
            const response = await api.uploadProjects(uploadFile);
            alert(response.message || 'Upload successful');
            setShowUploadModal(false);
            setUploadFile(null);
            loadData();
        } catch (error) {
            console.error('Upload error:', error);
            alert('Upload failed: ' + error.message);
        }
    };

    const handleDownloadTemplate = async () => {
        try {
            const blob = await api.downloadProjectTemplate();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'Project_Upload_Template.xlsx';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Download template error:', error);
            alert('Failed to download template');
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
        return <div className="loading">Loading projects...</div>;
    }

    return (
        <div className="projects-page">
            <div className="page-header">
                <div>
                    <h1>Projects</h1>
                    <p>Manage all your projects</p>
                </div>
                <div className="header-actions" style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-secondary" onClick={() => setShowUploadModal(true)}>
                        Import Excel
                    </button>
                    <button className="btn btn-primary" onClick={() => {
                        setEditingProject(null);
                        setFormData({
                            scheme_id: '',
                            name_english: '',
                            name_marathi: '',
                            work_id: '',
                            tender_number: '',
                            estimated_cost: '',
                            status: 'PENDING',
                            start_date: '',
                            end_date: ''
                        });
                        setShowModal(true);
                    }}>
                        + Add Project
                    </button>
                </div>
            </div>

            <div className="projects-grid">
                {projects.length > 0 ? (
                    projects.map(project => (
                        <div key={project.id} className="project-card">
                            <div className="project-header">
                                <h3>{project.name_english}</h3>
                                {project.status && (
                                    <span className={`project-status status-${project.status.toLowerCase()}`}>
                                        {project.status}
                                    </span>
                                )}
                            </div>

                            {project.name_marathi && (
                                <p className="project-marathi">{project.name_marathi}</p>
                            )}

                            <div className="project-details">
                                {project.work_id && (
                                    <div className="project-detail">
                                        <span className="detail-label">Work ID:</span>
                                        <span className="detail-value">{project.work_id}</span>
                                    </div>
                                )}

                                {project.tender_number && (
                                    <div className="project-detail">
                                        <span className="detail-label">Tender:</span>
                                        <span className="detail-value">{project.tender_number}</span>
                                    </div>
                                )}

                                {project.estimated_cost && (
                                    <div className="project-detail">
                                        <span className="detail-label">Cost:</span>
                                        <span className="detail-value">{formatCurrency(project.estimated_cost)}</span>
                                    </div>
                                )}

                                {project.scheme && (
                                    <div className="project-detail">
                                        <span className="detail-label">Scheme:</span>
                                        <span className="detail-value">{project.scheme.name}</span>
                                    </div>
                                )}
                            </div>

                            <div className="project-stats">
                                <div className="stat">
                                    <span className="stat-value">{project._count?.fds || 0}</span>
                                    <span className="stat-label">FDs</span>
                                </div>
                                <div className="stat">
                                    <span className="stat-value">{project._count?.bills || 0}</span>
                                    <span className="stat-label">Bills</span>
                                </div>
                            </div>

                            <div className="project-actions" style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                                <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(project)} style={{ flex: 1 }}>Edit</button>
                                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(project.id)} style={{ flex: 1, backgroundColor: '#fee2e2', color: '#dc2626', border: 'none' }}>Delete</button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-state">
                        <p>No projects found</p>
                        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                            Create Your First Project
                        </button>
                    </div>
                )}
            </div>

            {showModal && (
                <Modal onClose={() => setShowModal(false)} title={editingProject ? "Edit Project" : "Add New Project"}>
                    <form onSubmit={handleSubmit} className="project-form">
                        <div className="form-group">
                            <label htmlFor="name_english">Project Name (English) *</label>
                            <input
                                id="name_english"
                                name="name_english"
                                type="text"
                                value={formData.name_english}
                                onChange={handleInputChange}
                                required
                                placeholder="Enter project name"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="name_marathi">Project Name (Marathi)</label>
                            <input
                                id="name_marathi"
                                name="name_marathi"
                                type="text"
                                value={formData.name_marathi}
                                onChange={handleInputChange}
                                placeholder="प्रकल्पाचे नाव"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="work_id">Work ID</label>
                                <input
                                    id="work_id"
                                    name="work_id"
                                    type="text"
                                    value={formData.work_id}
                                    onChange={handleInputChange}
                                    placeholder="WORK-001"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="tender_number">Tender Number</label>
                                <input
                                    id="tender_number"
                                    name="tender_number"
                                    type="text"
                                    value={formData.tender_number}
                                    onChange={handleInputChange}
                                    placeholder="TN-2024-001"
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="scheme_id">Scheme</label>
                                <select
                                    id="scheme_id"
                                    name="scheme_id"
                                    value={formData.scheme_id}
                                    onChange={handleInputChange}
                                >
                                    <option value="">Select Scheme</option>
                                    {schemes.map(scheme => (
                                        <option key={scheme.id} value={scheme.id}>
                                            {scheme.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="status">Status</label>
                                <select
                                    id="status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleInputChange}
                                >
                                    <option value="PENDING">Pending</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="ACTIVE">Active</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="estimated_cost">Estimated Cost (₹)</label>
                            <input
                                id="estimated_cost"
                                name="estimated_cost"
                                type="number"
                                value={formData.estimated_cost}
                                onChange={handleInputChange}
                                placeholder="5000000"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="start_date">Start Date</label>
                                <input
                                    id="start_date"
                                    name="start_date"
                                    type="date"
                                    value={formData.start_date}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="end_date">End Date</label>
                                <input
                                    id="end_date"
                                    name="end_date"
                                    type="date"
                                    value={formData.end_date}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary">
                                {editingProject ? 'Update Project' : 'Create Project'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {showUploadModal && (
                <Modal onClose={() => setShowUploadModal(false)} title="Import Projects">
                    <form onSubmit={handleFileUpload} className="project-form">
                        <div className="form-group">
                            <label htmlFor="file">Select Excel File</label>
                            <input
                                id="file"
                                type="file"
                                accept=".xlsx, .xls"
                                onChange={(e) => setUploadFile(e.target.files[0])}
                                required
                            />
                            <p className="help-text" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                Expected columns: Name English, Name Marathi, Work ID, Tender Number, Estimated Cost, Scheme Code, Status
                            </p>
                            <button
                                type="button"
                                className="btn btn-text"
                                onClick={handleDownloadTemplate}
                                style={{ marginTop: '0.5rem', padding: '0', color: 'var(--primary-color)', textDecoration: 'underline' }}
                            >
                                Download Sample Template
                            </button>
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowUploadModal(false)}>
                                Cancel
                            </button>
                                )}
                        </div>

                        <div className="project-stats">
                            <div className="stat">
                                <span className="stat-value">{project._count?.fds || 0}</span>
                                <span className="stat-label">FDs</span>
                            </div>
                            <div className="stat">
                                <span className="stat-value">{project._count?.bills || 0}</span>
                                <span className="stat-label">Bills</span>
                            </div>
                        </div>

                        <div className="project-actions" style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                            <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(project)} style={{ flex: 1 }}>Edit</button>
                            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(project.id)} style={{ flex: 1, backgroundColor: '#fee2e2', color: '#dc2626', border: 'none' }}>Delete</button>
                        </div>
                    </div>
                    ))
                    ) : (
                    <div className="empty-state">
                        <p>No projects found</p>
                        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                            Create Your First Project
                        </button>
                    </div>
                )}
                </div>

            {showModal && (
                <Modal onClose={() => setShowModal(false)} title={editingProject ? "Edit Project" : "Add New Project"}>
                    <form onSubmit={handleSubmit} className="project-form">
                        <div className="form-group">
                            <label htmlFor="name_english">Project Name (English) *</label>
                            <input
                                id="name_english"
                                name="name_english"
                                type="text"
                                value={formData.name_english}
                                onChange={handleInputChange}
                                required
                                placeholder="Enter project name"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="name_marathi">Project Name (Marathi)</label>
                            <input
                                id="name_marathi"
                                name="name_marathi"
                                type="text"
                                value={formData.name_marathi}
                                onChange={handleInputChange}
                                placeholder="प्रकल्पाचे नाव"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="work_id">Work ID</label>
                                <input
                                    id="work_id"
                                    name="work_id"
                                    type="text"
                                    value={formData.work_id}
                                    onChange={handleInputChange}
                                    placeholder="WORK-001"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="tender_number">Tender Number</label>
                                <input
                                    id="tender_number"
                                    name="tender_number"
                                    type="text"
                                    value={formData.tender_number}
                                    onChange={handleInputChange}
                                    placeholder="TN-2024-001"
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="scheme_id">Scheme</label>
                                <select
                                    id="scheme_id"
                                    name="scheme_id"
                                    value={formData.scheme_id}
                                    onChange={handleInputChange}
                                >
                                    <option value="">Select Scheme</option>
                                    {schemes.map(scheme => (
                                        <option key={scheme.id} value={scheme.id}>
                                            {scheme.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="status">Status</label>
                                <select
                                    id="status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleInputChange}
                                >
                                    <option value="PENDING">Pending</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="ACTIVE">Active</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="estimated_cost">Estimated Cost (₹)</label>
                            <input
                                id="estimated_cost"
                                name="estimated_cost"
                                type="number"
                                value={formData.estimated_cost}
                                onChange={handleInputChange}
                                placeholder="5000000"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="start_date">Start Date</label>
                                <input
                                    id="start_date"
                                    name="start_date"
                                    type="date"
                                    value={formData.start_date}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="end_date">End Date</label>
                                <input
                                    id="end_date"
                                    name="end_date"
                                    type="date"
                                    value={formData.end_date}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary">
                                {editingProject ? 'Update Project' : 'Create Project'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {showUploadModal && (
                <Modal onClose={() => setShowUploadModal(false)} title="Import Projects">
                    <form onSubmit={handleFileUpload} className="project-form">
                        <div className="form-group">
                            <label htmlFor="file">Select Excel File</label>
                            <input
                                id="file"
                                type="file"
                                accept=".xlsx, .xls"
                                onChange={(e) => setUploadFile(e.target.files[0])}
                                required
                            />
                            <p className="help-text" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                                Expected columns: Name English, Name Marathi, Work ID, Tender Number, Estimated Cost, Scheme Code, Status
                            </p>
                            <button
                                type="button"
                                className="btn btn-text"
                                onClick={handleDownloadTemplate}
                                style={{ marginTop: '0.5rem', padding: '0', color: 'var(--primary-color)', textDecoration: 'underline' }}
                            >
                                Download Sample Template
                            </button>
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowUploadModal(false)}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary">
                                Upload
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
}

export default Projects;

