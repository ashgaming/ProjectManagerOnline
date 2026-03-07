import React, { useState, useEffect } from 'react';
import { Edit, Trash2 } from 'lucide-react';
import api from '../api/client';
import Modal from '../components/Modal';
import './Bills.css';

function Bills() {
    const [bills, setBills] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploadFile, setUploadFile] = useState(null);
    const [editingBill, setEditingBill] = useState(null);
    const [formData, setFormData] = useState({
        work_id: '',
        project_id: '',
        bill_number: '',
        amount: '',
        bill_date: '',
        is_bill_done: false,
        remarks: '',
        HO_number: '',
        CashBook_number: '',
        Page_Number: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [billsData, projectsData] = await Promise.all([
                api.getBills(),
                api.getProjects()
            ]);
            setBills(billsData);
            setProjects(projectsData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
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
                amount: formData.amount || '0',
                bill_date: formData.bill_date || null
            };

            if (editingBill) {
                await api.updateBill(editingBill.id, submitData);
            } else {
                await api.createBill(submitData);
            }

            setShowModal(false);
            setEditingBill(null);
            setFormData({
                work_id: '',
                project_id: '',
                bill_number: '',
                amount: '',
                bill_date: '',
                remarks: '',
                HO_number: '',
                CashBook_number: '',
                Page_Number: ''
            });
            loadData();
        } catch (error) {
            console.error('Error saving bill:', error);
            alert('Failed to save bill: ' + error.message);
        }
    };

    const handleEdit = (bill) => {
        setEditingBill(bill);
        setFormData({
            work_id: bill.project?.work_id || '',
            project_id: bill.project_id || '',
            bill_number: bill.bill_number || '',
            amount: bill.amount || '',
            bill_date: bill.bill_date ? new Date(bill.bill_date).toISOString().split('T')[0] : '',
            remarks: bill.remarks || '',
            HO_number: bill.HO_number || '',
            CashBook_number: bill.CashBook_number || '',
            Page_Number: bill.Page_Number || ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this bill?')) {
            try {
                await api.deleteBill(id);
                loadData();
            } catch (error) {
                console.error('Error deleting bill:', error);
                alert('Failed to delete bill: ' + error.message);
            }
        }
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!uploadFile) return;

        try {
            const response = await api.uploadBills(uploadFile);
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
            const blob = await api.downloadBillTemplate();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'Bill_Upload_Template.xlsx';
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
        return <div className="loading">Loading bills...</div>;
    }

    return (
        <div className="bills-page">
            <div className="page-header">
                <div>
                    <h1>Bills</h1>
                    <p>View and manage all bills</p>
                </div>
                <div className="header-actions" style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-secondary" onClick={() => setShowUploadModal(true)}>
                        Import Excel
                    </button>
                    <button className="btn btn-primary" onClick={() => {
                        setEditingBill(null);
                        setFormData({
                            work_id: '',
                            project_id: '',
                            bill_number: '',
                            amount: '',
                            bill_date: '',
                            remarks: '',
                            HO_number: '',
                            CashBook_number: '',
                            Page_Number: ''
                        });
                        setShowModal(true);
                    }}>
                        + Add Bill
                    </button>
                </div>
            </div>

            <div className="table-container">
                {bills.length > 0 ? (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Bill Number</th>
                                <th>Project</th>
                                <th>Amount</th>
                                <th>Bill Date</th>
                                <th>HO Number</th>
                                <th>CashBook Number</th>
                                <th>Page Number</th>
                                <th>Status</th>
                                <th>Remarks</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bills.map(bill => (
                                <tr key={bill.id}>
                                    <td className="bill-number">{bill.bill_number}</td>
                                    <td>{bill.project?.name_english || '-'}</td>
                                    <td className="amount-cell">{formatCurrency(bill.amount)}</td>
                                    <td>{formatDate(bill.bill_date)}</td>
                                    <td>{bill.HO_number || '-'}</td>
                                    <td>{bill.CashBook_number || '-'}</td>
                                    <td>{bill.Page_Number || '-'}</td>
                                    <td>
                                        <span className={`status-badge ${bill.is_bill_done ? 'status-done' : 'status-pending'}`}>
                                            {bill.is_bill_done ? 'Completed' : 'Pending'}
                                        </span>
                                    </td>
                                    <td className="remarks-cell">{bill.remarks || '-'}</td>
                                    <td>
                                        <div className="action-buttons flex gap-2">
                                            <button
                                                className="btn btn-sm btn-icon btn-secondary"
                                                onClick={() => handleEdit(bill)}
                                                title="Edit Bill"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                className="btn btn-sm btn-icon btn-danger"
                                                onClick={() => handleDelete(bill.id)}
                                                title="Delete Bill"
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
                        <p>No bills found</p>
                        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                            Create Your First Bill
                        </button>
                    </div>
                )}
            </div>


            {showModal && (
                <Modal onClose={() => setShowModal(false)} title={editingBill ? "Edit Bill" : "Add New Bill"}>
                    <form onSubmit={handleSubmit} className="bill-form">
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
                                <label htmlFor="bill_number">Bill Number *</label>
                                <input
                                    id="bill_number"
                                    name="bill_number"
                                    type="text"
                                    value={formData.bill_number}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="BILL2024001"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="bill_date">Bill Date</label>
                                <input
                                    id="bill_date"
                                    name="bill_date"
                                    type="date"
                                    value={formData.bill_date}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="amount">Amount (₹) *</label>
                            <input
                                id="amount"
                                name="amount"
                                type="number"
                                value={formData.amount}
                                onChange={handleInputChange}
                                required
                                placeholder="2500000"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="HO_number">HO Number</label>
                                <input
                                    id="HO_number"
                                    name="HO_number"
                                    type="text"
                                    value={formData.HO_number}
                                    onChange={handleInputChange}
                                    placeholder="HO-001"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="CashBook_number">CashBook Number</label>
                                <input
                                    id="CashBook_number"
                                    name="CashBook_number"
                                    type="text"
                                    value={formData.CashBook_number}
                                    onChange={handleInputChange}
                                    placeholder="CB-001"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="Page_Number">Page Number</label>
                            <input
                                id="Page_Number"
                                name="Page_Number"
                                type="text"
                                value={formData.Page_Number}
                                onChange={handleInputChange}
                                placeholder="Page-1"
                            />
                        </div>

                        <div className="form-group">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    name="is_bill_done"
                                    checked={formData.is_bill_done}
                                    onChange={handleInputChange}
                                />
                                <span>Mark as Completed</span>
                            </label>
                        </div>

                        <div className="form-group">
                            <label htmlFor="remarks">Remarks</label>
                            <textarea
                                id="remarks"
                                name="remarks"
                                value={formData.remarks}
                                onChange={handleInputChange}
                                rows="3"
                                placeholder="Additional notes about this bill..."
                            />
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary">
                                {editingBill ? 'Update Bill' : 'Create Bill'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {showUploadModal && (
                <Modal onClose={() => setShowUploadModal(false)} title="Import Bills">
                    <form onSubmit={handleFileUpload} className="bill-form">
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
                                Expected columns: Project Work ID, Bill Number, Amount, Bill Date, Remarks, HO Number, CashBook Number, Page Number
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

export default Bills;
