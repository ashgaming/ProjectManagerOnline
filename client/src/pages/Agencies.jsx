import React, { useState, useEffect } from 'react';
import { Edit } from 'lucide-react';
import api from '../api/client';
import Modal from '../components/Modal';
import './Agencies.css';

function Agencies() {
    const [agencies, setAgencies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingAgency, setEditingAgency] = useState(null);
    const [formData, setFormData] = useState({
        name_english: '',
        name_marathi: '',
        short_code: '',
        type: 'CENTRAL',
        parent_agency_id: '',
        address_english: '',
        address_marathi: '',
        city: '',
        state: '',
        pincode: '',
        contact_person: '',
        phone: '',
        email: '',
        license_type: '',
        registration_number: '',
        gst_number: '',
        pan_number: '',
        bank_name: '',
        bank_account_number: '',
        bank_ifsc: ''
    });
    const [error, setError] = useState('');

    useEffect(() => {
        loadAgencies();
    }, []);

    const loadAgencies = async () => {
        try {
            const data = await api.getAgencies();
            setAgencies(data);
        } catch (error) {
            console.error('Error loading agencies:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (agency = null) => {
        if (agency) {
            setEditingAgency(agency);
            setFormData({
                name_english: agency.name_english || '',
                name_marathi: agency.name_marathi || '',
                short_code: agency.short_code || '',
                type: agency.type || 'CENTRAL',
                parent_agency_id: agency.parent_agency_id || '',
                address_english: agency.address_english || '',
                address_marathi: agency.address_marathi || '',
                city: agency.city || '',
                state: agency.state || '',
                pincode: agency.pincode || '',
                contact_person: agency.contact_person || '',
                phone: agency.phone || '',
                email: agency.email || '',
                license_type: agency.license_type || '',
                registration_number: agency.registration_number || '',
                gst_number: agency.gst_number || '',
                pan_number: agency.pan_number || '',
                bank_name: agency.bank_name || '',
                bank_account_number: agency.bank_account_number || '',
                bank_ifsc: agency.bank_ifsc || ''
            });
        } else {
            setEditingAgency(null);
            setFormData({
                name_english: '',
                name_marathi: '',
                short_code: '',
                type: 'CENTRAL',
                parent_agency_id: '',
                address_english: '',
                address_marathi: '',
                city: '',
                state: '',
                pincode: '',
                contact_person: '',
                phone: '',
                email: '',
                license_type: '',
                registration_number: '',
                gst_number: '',
                pan_number: '',
                bank_name: '',
                bank_account_number: '',
                bank_ifsc: ''
            });
        }
        setError('');
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingAgency(null);
        setError('');
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            // Prepare data - remove empty strings and convert parent_agency_id to int
            const submitData = { ...formData };
            if (submitData.parent_agency_id) {
                submitData.parent_agency_id = parseInt(submitData.parent_agency_id);
            } else {
                delete submitData.parent_agency_id;
            }

            // Remove empty optional fields
            Object.keys(submitData).forEach(key => {
                if (submitData[key] === '') {
                    delete submitData[key];
                }
            });

            if (editingAgency) {
                await api.updateAgency(editingAgency.id, submitData);
            } else {
                await api.createAgency(submitData);
            }

            await loadAgencies();
            handleCloseModal();
        } catch (error) {
            setError(error.message || 'Failed to save agency');
        }
    };

    if (loading) {
        return <div className="loading">Loading agencies...</div>;
    }

    return (
        <div className="agencies-page">
            <div className="page-header">
                <div>
                    <h1>Agencies</h1>
                    <p>View and manage agency hierarchy</p>
                </div>
                <button className="btn btn-primary" onClick={() => handleOpenModal()}>
                    + Add Agency
                </button>
            </div>

            <div className="agencies-list">
                {agencies.map(agency => (
                    <div key={agency.id} className="agency-card">
                        <div className="agency-header">
                            <div>
                                <h3>{agency.name_english}</h3>
                                {agency.name_marathi && <p className="name-marathi">{agency.name_marathi}</p>}
                                {agency.short_code && <span className="agency-code">{agency.short_code}</span>}
                            </div>
                            <button
                                className="btn-icon"
                                onClick={() => handleOpenModal(agency)}
                                title="Edit agency"
                            >
                                <Edit size={18} />
                            </button>
                        </div>
                        <div className="agency-details">
                            <div className="agency-detail">
                                <span className="detail-label">Type:</span>
                                <span className="detail-value">{agency.type}</span>
                            </div>
                            {agency.parent_agency && (
                                <div className="agency-detail">
                                    <span className="detail-label">Parent:</span>
                                    <span className="detail-value">{agency.parent_agency.name_english}</span>
                                </div>
                            )}
                            {agency.city && (
                                <div className="agency-detail">
                                    <span className="detail-label">Location:</span>
                                    <span className="detail-value">{agency.city}, {agency.state}</span>
                                </div>
                            )}
                            {agency.contact_person && (
                                <div className="agency-detail">
                                    <span className="detail-label">Contact:</span>
                                    <span className="detail-value">{agency.contact_person}</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <Modal onClose={handleCloseModal} title={editingAgency ? 'Edit Agency' : 'Add Agency'}>
                    <form onSubmit={handleSubmit} className="agency-form">
                        {error && <div className="error-message">{error}</div>}

                        {/* Section 1: Basic Information */}
                        <div className="form-section">
                            <h3 className="section-title">Basic Information</h3>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Agency Name (English) *</label>
                                    <input
                                        type="text"
                                        name="name_english"
                                        value={formData.name_english}
                                        onChange={handleChange}
                                        required
                                        placeholder="Enter name in English"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Agency Name (Marathi)</label>
                                    <input
                                        type="text"
                                        name="name_marathi"
                                        value={formData.name_marathi}
                                        onChange={handleChange}
                                        placeholder="मराठीत नाव प्रविष्ट करा"
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Short Code</label>
                                    <input
                                        type="text"
                                        name="short_code"
                                        value={formData.short_code}
                                        onChange={handleChange}
                                        placeholder="e.g., PWD-MH"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Type *</label>
                                    <select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="CENTRAL">Central</option>
                                        <option value="STATE">State</option>
                                        <option value="DISTRICT">District</option>
                                        <option value="BLOCK">Block</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Parent Agency</label>
                                    <select
                                        name="parent_agency_id"
                                        value={formData.parent_agency_id}
                                        onChange={handleChange}
                                    >
                                        <option value="">None (Top Level)</option>
                                        {agencies
                                            .filter(a => !editingAgency || a.id !== editingAgency.id)
                                            .map(agency => (
                                                <option key={agency.id} value={agency.id}>
                                                    {agency.name_english}
                                                </option>
                                            ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Address Details */}
                        <div className="form-section">
                            <h3 className="section-title">Address Details</h3>

                            <div className="form-group">
                                <label>Address (English)</label>
                                <input
                                    type="text"
                                    name="address_english"
                                    value={formData.address_english}
                                    onChange={handleChange}
                                    placeholder="Enter address in English"
                                />
                            </div>

                            <div className="form-group">
                                <label>Address (Marathi)</label>
                                <input
                                    type="text"
                                    name="address_marathi"
                                    value={formData.address_marathi}
                                    onChange={handleChange}
                                    placeholder="मराठीत पत्ता प्रविष्ट करा"
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>State</label>
                                    <input
                                        type="text"
                                        name="state"
                                        value={formData.state}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Pincode</label>
                                    <input
                                        type="text"
                                        name="pincode"
                                        value={formData.pincode}
                                        onChange={handleChange}
                                        maxLength="6"
                                        pattern="[0-9]{6}"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Registration & Tax Details */}
                        <div className="form-section">
                            <h3 className="section-title">Registration & Tax Details</h3>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>License Type</label>
                                    <select
                                        name="license_type"
                                        value={formData.license_type}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select License Type</option>
                                        <option value="GOVERNMENT">Government</option>
                                        <option value="MSME">MSME</option>
                                        <option value="LLP">LLP (Limited Liability Partnership)</option>
                                        <option value="PRIVATE_LIMITED">Private Limited</option>
                                        <option value="PUBLIC_LIMITED">Public Limited</option>
                                        <option value="PARTNERSHIP">Partnership</option>
                                        <option value="PROPRIETORSHIP">Proprietorship</option>
                                        <option value="UNREGISTERED">Unregistered</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Registration Number</label>
                                    <input
                                        type="text"
                                        name="registration_number"
                                        value={formData.registration_number}
                                        onChange={handleChange}
                                        placeholder="Registration/License No."
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>GST Number</label>
                                    <input
                                        type="text"
                                        name="gst_number"
                                        value={formData.gst_number}
                                        onChange={handleChange}
                                        placeholder="22AAAAA0000A1Z5"
                                        maxLength="15"
                                        pattern="[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}"
                                        title="Enter valid GST number (15 characters)"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>PAN Number</label>
                                    <input
                                        type="text"
                                        name="pan_number"
                                        value={formData.pan_number}
                                        onChange={handleChange}
                                        placeholder="AAAAA0000A"
                                        maxLength="10"
                                        pattern="[A-Z]{5}[0-9]{4}[A-Z]{1}"
                                        title="Enter valid PAN number (10 characters)"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 4: Contact & Banking */}
                        <div className="form-section">
                            <h3 className="section-title">Contact & Banking Details</h3>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Contact Person</label>
                                    <input
                                        type="text"
                                        name="contact_person"
                                        value={formData.contact_person}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Phone</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        pattern="[0-9]{10}"
                                        maxLength="10"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Bank Name</label>
                                    <input
                                        type="text"
                                        name="bank_name"
                                        value={formData.bank_name}
                                        onChange={handleChange}
                                        placeholder="e.g., State Bank of India"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Bank Account Number</label>
                                    <input
                                        type="text"
                                        name="bank_account_number"
                                        value={formData.bank_account_number}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Bank IFSC Code</label>
                                    <input
                                        type="text"
                                        name="bank_ifsc"
                                        value={formData.bank_ifsc}
                                        onChange={handleChange}
                                        placeholder="e.g., SBIN0001234"
                                        maxLength="11"
                                        pattern="[A-Z]{4}0[A-Z0-9]{6}"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary">
                                {editingAgency ? 'Update' : 'Create'} Agency
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div >
    );
}

export default Agencies;
