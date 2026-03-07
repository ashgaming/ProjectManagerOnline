import React, { useState, useEffect } from 'react';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import Modal from '../components/Modal';
import './Schemes.css';

function Schemes() {
    const navigate = useNavigate();
    const [schemes, setSchemes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingScheme, setEditingScheme] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        description: '',
        amount: '',
        date: '',
        status: 'ACTIVE'
    });

    useEffect(() => {
        loadSchemes();
    }, []);

    const loadSchemes = async () => {
        try {
            const data = await api.getSchemes();
            setSchemes(data);
        } catch (error) {
            console.error('Error loading schemes:', error);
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
                amount: formData.amount || null,
                date: formData.date || null
            };

            if (editingScheme) {
                await api.updateScheme(editingScheme.id, submitData);
            } else {
                await api.createScheme(submitData);
            }

            setShowModal(false);
            setEditingScheme(null);
            setFormData({
                name: '',
                code: '',
                description: '',
                amount: '',
                date: '',
                status: 'ACTIVE'
            });
            loadSchemes();
        } catch (error) {
            console.error('Error saving scheme:', error);
            alert('Failed to save scheme: ' + error.message);
        }
    };

    const handleEdit = (scheme) => {
        setEditingScheme(scheme);
        setFormData({
            name: scheme.name || '',
            code: scheme.code || '',
            description: scheme.description || '',
            amount: scheme.amount || '',
            date: scheme.date ? new Date(scheme.date).toISOString().split('T')[0] : '',
            status: scheme.status || 'ACTIVE'
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this scheme?')) {
            try {
                await api.deleteScheme(id);
                loadSchemes();
            } catch (error) {
                console.error('Error deleting scheme:', error);
                alert('Failed to delete scheme: ' + error.message);
            }
        }
    };

    const formatCurrency = (amount) => {
        if (!amount) return 'N/A';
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
        return <div className="loading">Loading schemes...</div>;
    }

    return (
        <div className="schemes-page">
            <div className="page-header">
                <div>
                    <h1>Schemes</h1>
                    <p>View and manage government schemes</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setEditingScheme(null);
                    setFormData({
                        name: '',
                        code: '',
                        description: '',
                        amount: '',
                        date: '',
                        status: 'ACTIVE'
                    });
                    setShowModal(true);
                }}>
                    + Add Scheme
                </button>
            </div>

            <div className="schemes-table-wrapper">
                {schemes.length > 0 ? (
                    <table className="schemes-table">
                        <thead>
                            <tr>
                                <th>Scheme</th>
                                <th>Code</th>
                                <th>Status</th>
                                <th>Budget</th>
                                <th>Date</th>
                                <th>Projects</th>
                                <th style={{ width: '140px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {schemes.map((scheme) => (
                                <tr key={scheme.id}>
                                    <td>
                                        <div className="scheme-name-cell">
                                            <span className="scheme-name">{scheme.name}</span>
                                            {scheme.description && (
                                                <span className="scheme-description-small">{scheme.description}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <span className="scheme-code">{scheme.code}</span>
                                    </td>
                                    <td>
                                        {scheme.status ? (
                                            <span className={`scheme-status status-${scheme.status.toLowerCase()}`}>
                                                {scheme.status}
                                            </span>
                                        ) : (
                                            <span className="scheme-status">N/A</span>
                                        )}
                                    </td>
                                    <td>{scheme.amount ? formatCurrency(scheme.amount) : 'N/A'}</td>
                                    <td>{scheme.date ? formatDate(scheme.date) : 'N/A'}</td>
                                    <td>{scheme._count?.projects || 0}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                className="btn btn-sm btn-icon btn-primary"
                                                onClick={() => navigate(`/schemes/${scheme.id}`)}
                                                title="View Scheme"
                                            >
                                                <Eye size={16} />
                                            </button>
                                            <button
                                                className="btn btn-sm btn-icon btn-secondary"
                                                onClick={() => handleEdit(scheme)}
                                                title="Edit Scheme"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                className="btn btn-sm btn-icon btn-danger"
                                                onClick={() => handleDelete(scheme.id)}
                                                style={{ backgroundColor: '#fee2e2', color: '#dc2626', border: 'none' }}
                                                title="Delete Scheme"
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
                        <p>No schemes found</p>
                        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                            Create Your First Scheme
                        </button>
                    </div>
                )}
            </div>

            {showModal && (
                <Modal onClose={() => setShowModal(false)} title={editingScheme ? "Edit Scheme" : "Add New Scheme"}>
                    <form onSubmit={handleSubmit} className="scheme-form">
                        <div className="form-group">
                            <label htmlFor="name">Scheme Name *</label>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                value={formData.name}
                                onChange={handleInputChange}
                                required
                                placeholder="Enter scheme name"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="code">Scheme Code *</label>
                            <input
                                id="code"
                                name="code"
                                type="text"
                                value={formData.code}
                                onChange={handleInputChange}
                                required
                                placeholder="SCH-001"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows="3"
                                placeholder="Scheme description..."
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="amount">Budget Amount (₹)</label>
                                <input
                                    id="amount"
                                    name="amount"
                                    type="number"
                                    value={formData.amount}
                                    onChange={handleInputChange}
                                    placeholder="10000000"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="date">Date</label>
                                <input
                                    id="date"
                                    name="date"
                                    type="date"
                                    value={formData.date}
                                    onChange={handleInputChange}
                                />
                            </div>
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
                                <option value="INACTIVE">Inactive</option>
                                <option value="COMPLETED">Completed</option>
                            </select>
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary">
                                {editingScheme ? 'Update Scheme' : 'Create Scheme'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
}

export default Schemes;
