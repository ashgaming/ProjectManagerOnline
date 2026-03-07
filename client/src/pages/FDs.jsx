import React, { useState, useEffect } from 'react';
import { Edit, Trash2 } from 'lucide-react';
import api from '../api/client';
import Modal from '../components/Modal';
import './FDs.css';

function FDs() {
    const [fds, setFDs] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const [editingFD, setEditingFD] = useState(null);
    const [formData, setFormData] = useState({
        work_id: '',
        project_id: '',
        fd_number: '',
        fd_account_number: '',
        bank_name: '',
        branch: '',
        ifsc_code: '',
        principal_amount: '',
        interest_rate: '',
        start_date: '',
        maturity_date: '',
        maturity_amount: '',
        status: 'ACTIVE',
        remarks: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [fdsData, projectsData] = await Promise.all([
                api.getFDs(),
                api.getProjects()
            ]);
            setFDs(fdsData);
            setProjects(projectsData);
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

    const handleWorkIdChange = async (e) => {
        const workId = e.target.value;
        setFormData(prev => ({ ...prev, work_id: workId }));

        if (workId.trim()) {
            try {
                const project = await api.getProjectByWorkId(workId);
                setFormData(prev => ({ ...prev, project_id: project.id }));
            } catch (error) {
                console.error('Error fetching project:', error);
                // Reset project_id if not found
                setFormData(prev => ({ ...prev, project_id: '' }));
            }
        } else {
            setFormData(prev => ({ ...prev, project_id: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const submitData = {
                ...formData,
                project_id: parseInt(formData.project_id),
                principal_amount: formData.principal_amount || '0',
                interest_rate: formData.interest_rate || null,
                maturity_amount: formData.maturity_amount || null,
                start_date: formData.start_date || null,
                maturity_date: formData.maturity_date || null
            };

            if (editingFD) {
                await api.updateFD(editingFD.id, submitData);
            } else {
                await api.createFD(submitData);
            }

            setShowModal(false);
            setEditingFD(null);
            setFormData({
                work_id: '',
                project_id: '',
                fd_number: '',
                fd_account_number: '',
                bank_name: '',
                branch: '',
                ifsc_code: '',
                principal_amount: '',
                interest_rate: '',
                start_date: '',
                maturity_date: '',
                maturity_amount: '',
                status: 'ACTIVE',
                remarks: ''
            });
            loadData();
        } catch (error) {
            console.error('Error saving FD:', error);
            alert('Failed to save FD: ' + error.message);
        }
    };

    const handleEdit = (fd) => {
        setEditingFD(fd);
        setFormData({
            work_id: fd.project?.work_id || '',
            project_id: fd.project_id || '',
            fd_number: fd.fd_number || '',
            fd_account_number: fd.fd_account_number || '',
            bank_name: fd.bank_name || '',
            branch: fd.branch || '',
            ifsc_code: fd.ifsc_code || '',
            principal_amount: fd.principal_amount || '',
            interest_rate: fd.interest_rate || '',
            start_date: fd.start_date ? new Date(fd.start_date).toISOString().split('T')[0] : '',
            maturity_date: fd.maturity_date ? new Date(fd.maturity_date).toISOString().split('T')[0] : '',
            maturity_amount: fd.maturity_amount || '',
            status: fd.status || 'ACTIVE',
            remarks: fd.remarks || ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this FD?')) {
            try {
                await api.deleteFD(id);
                loadData();
            } catch (error) {
                console.error('Error deleting FD:', error);
                alert('Failed to delete FD: ' + error.message);
            }
        }
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!uploadFile) return;

        try {
            const response = await api.uploadFDs(uploadFile);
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
            const blob = await api.downloadFDTemplate();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'FD_Upload_Template.xlsx';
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

    const formatDate = (date) => {
        if (!date) return 'N/A';
        return new Date(date).toLocaleDateString('en-IN');
    };

    if (loading) {
        return <div className="loading">Loading FDs...</div>;
    }

    return (
        <div className="fds-page">
            <div className="page-header">
                <div>
                    <h1>Fixed Deposits</h1>
                    <p>View and manage all fixed deposits</p>
                </div>
                <div className="header-actions" style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-secondary" onClick={() => setShowUploadModal(true)}>
                        Import Excel
                    </button>
                    <button className="btn btn-primary" onClick={() => {
                        setEditingFD(null);
                        setFormData({
                            work_id: '',
                            project_id: '',
                            fd_number: '',
                            fd_account_number: '',
                            bank_name: '',
                            branch: '',
                            ifsc_code: '',
                            principal_amount: '',
                            interest_rate: '',
                            start_date: '',
                            maturity_date: '',
                            maturity_amount: '',
                            status: 'ACTIVE',
                            remarks: ''
                        });
                        setShowModal(true);
                    }}>
                        + Add FD
                    </button>
                </div>
            </div>

            <div className="table-container">
                {fds.length > 0 ? (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>FD Number</th>
                                <th>Project</th>
                                <th>Account Number</th>
                                <th>Bank</th>
                                <th>Branch</th>
                                <th>Principal</th>
                                <th>Interest Rate</th>
                                <th>Start Date</th>
                                <th>Maturity Date</th>
                                <th>Maturity Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fds.map(fd => (
                                <tr key={fd.id}>
                                    <td className="fd-number">{fd.fd_number}</td>
                                    <td>{fd.project?.name_english || '-'}</td>
                                    <td>{fd.fd_account_number || '-'}</td>
                                    <td>{fd.bank_name || '-'}</td>
                                    <td>{fd.branch || '-'}</td>
                                    <td>{formatCurrency(fd.principal_amount)}</td>
                                    <td className="text-center">{fd.interest_rate ? `${fd.interest_rate}%` : '-'}</td>
                                    <td>{formatDate(fd.start_date)}</td>
                                    <td>{formatDate(fd.maturity_date)}</td>
                                    <td>{fd.maturity_amount ? formatCurrency(fd.maturity_amount) : '-'}</td>
                                    <td>
                                        {fd.status && (
                                            <span className={`status-badge status-${fd.status.toLowerCase()}`}>
                                                {fd.status}
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="action-buttons flex gap-2">
                                            <button
                                                className="btn btn-sm btn-icon btn-secondary"
                                                onClick={() => handleEdit(fd)}
                                                title="Edit FD"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                className="btn btn-sm btn-icon btn-danger"
                                                onClick={() => handleDelete(fd.id)}
                                                title="Delete FD"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="empty-state">
                        <p>No fixed deposits found</p>
                        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                            Create Your First FD
                        </button>
                    </div>
                )}
            </div>

            {showModal && (
                <Modal onClose={() => setShowModal(false)} title={editingFD ? "Edit Fixed Deposit" : "Add New Fixed Deposit"}>
                    <form onSubmit={handleSubmit} className="fd-form">
                        <div className="form-group">
                            <label htmlFor="work_id">Work ID</label>
                            <input
                                id="work_id"
                                name="work_id"
                                type="text"
                                value={formData.work_id}
                                onChange={handleWorkIdChange}
                                placeholder="Enter Work ID to auto-select project"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="project_id">Project *</label>
                            <select
                                id="project_id"
                                name="project_id"
                                value={formData.project_id}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="">Select Project</option>
                                {projects.map(project => (
                                    <option key={project.id} value={project.id}>
                                        {project.name_english}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="fd_number">FD Number *</label>
                                <input
                                    id="fd_number"
                                    name="fd_number"
                                    type="text"
                                    value={formData.fd_number}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="FD2024001"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="fd_account_number">Account Number</label>
                                <input
                                    id="fd_account_number"
                                    name="fd_account_number"
                                    type="text"
                                    value={formData.fd_account_number}
                                    onChange={handleInputChange}
                                    placeholder="1234567890"
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="bank_name">Bank Name</label>
                                <input
                                    id="bank_name"
                                    name="bank_name"
                                    type="text"
                                    value={formData.bank_name}
                                    onChange={handleInputChange}
                                    placeholder="State Bank of India"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="branch">Branch</label>
                                <input
                                    id="branch"
                                    name="branch"
                                    type="text"
                                    value={formData.branch}
                                    onChange={handleInputChange}
                                    placeholder="Mumbai Main"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="ifsc_code">IFSC Code</label>
                            <input
                                id="ifsc_code"
                                name="ifsc_code"
                                type="text"
                                value={formData.ifsc_code}
                                onChange={handleInputChange}
                                placeholder="SBIN0001234"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="principal_amount">Principal Amount (₹) *</label>
                                <input
                                    id="principal_amount"
                                    name="principal_amount"
                                    type="number"
                                    value={formData.principal_amount}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="5000000"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="interest_rate">Interest Rate (%)</label>
                                <input
                                    id="interest_rate"
                                    name="interest_rate"
                                    type="number"
                                    step="0.01"
                                    value={formData.interest_rate}
                                    onChange={handleInputChange}
                                    placeholder="6.5"
                                />
                            </div>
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
                                <label htmlFor="maturity_date">Maturity Date</label>
                                <input
                                    id="maturity_date"
                                    name="maturity_date"
                                    type="date"
                                    value={formData.maturity_date}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="maturity_amount">Maturity Amount (₹)</label>
                                <input
                                    id="maturity_amount"
                                    name="maturity_amount"
                                    type="number"
                                    value={formData.maturity_amount}
                                    onChange={handleInputChange}
                                    placeholder="5325000"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="status">Status</label>
                                <select
                                    id="status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleInputChange}
                                >
                                    <option value="ACTIVE">Active</option>
                                    <option value="MATURED">Matured</option>
                                    <option value="CLOSED">Closed</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="remarks">Remarks</label>
                            <textarea
                                id="remarks"
                                name="remarks"
                                value={formData.remarks}
                                onChange={handleInputChange}
                                rows="3"
                                placeholder="Additional notes..."
                            />
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary">
                                {editingFD ? 'Update FD' : 'Create FD'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}


            {showUploadModal && (
                <Modal onClose={() => setShowUploadModal(false)} title="Import FDs">
                    <form onSubmit={handleFileUpload} className="fd-form">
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
                                Expected columns: Project Work ID, FD Number, Bank Name, Branch, Principal Amount, Interest Rate, Start Date, Maturity Date, Maturity Amount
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
        </div >
    );
}

export default FDs;
