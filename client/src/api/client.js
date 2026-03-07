const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
import axios from 'axios';

class ApiClient {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.token = localStorage.getItem('token');
        this.axios = axios.create({
            baseURL: API_BASE_URL,
        });
        // Attach token automatically
        this.axios.interceptors.request.use((config) => {
            if (this.token) {
                config.headers.Authorization = `Bearer ${this.token}`;
            }
            return config;
        });
    }

    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }

    async request(endpoint, options = {}) {
        const headers = {
            ...options.headers
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        if (options.body && !(options.body instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }

        const config = {
            ...options,
            headers,
        };

        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, config);

            // Handle binary downloads
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) {
                return response.blob();
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Request failed');
            }

            return data;
        } catch (error) {
            throw error;
        }
    }

    // Auth
    async register(name, email, password, agency_id, role) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, agency_id, role }),
        });
        this.setToken(data.token);
        return data;
    }

    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        this.setToken(data.token);
        return data;
    }

    async getMe() {
        return this.request('/auth/me');
    }

    logout() {
        this.setToken(null);
    }

    // Agencies
    async getAgencies() {
        return this.request('/agencies');
    }

    async getAgencyById(id) {
        return this.request(`/agencies/${id}`);
    }

    async getAgencyTree() {
        return this.request('/agencies/tree');
    }

    async createAgency(data) {
        return this.request('/agencies', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateAgency(id, data) {
        return this.request(`/agencies/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    // Schemes
    async getSchemes() {
        return this.request('/schemes');
    }

    async getSchemeById(id) {
        return this.request(`/schemes/${id}`);
    }

    async createScheme(data) {
        return this.request('/schemes', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateScheme(id, data) {
        return this.request(`/schemes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteScheme(id) {
        return this.request(`/schemes/${id}`, {
            method: 'DELETE',
        });
    }

    // Projects
    async getProjects() {
        return this.request('/projects');
    }

    async getProjectById(id) {
        return this.request(`/projects/${id}`);
    }

    async getProjectByWorkId(workId) {
        return this.request(`/projects/work-id/${workId}`);
    }

    async createProject(data) {
        return this.request('/projects', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async uploadProjects(file) {
        const formData = new FormData();
        formData.append('file', file);
        return this.request('/projects/bulk', {
            method: 'POST',
            body: formData
        });
    }

    async downloadProjectTemplate() {
        return this.request('/projects/template', {
            headers: {
                'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            }
        });
    }

    async updateProject(id, data) {
        return this.request(`/projects/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteProject(id) {
        return this.request(`/projects/${id}`, {
            method: 'DELETE'
        });
    }

    // FDs
    async getFDs(projectId) {
        const query = projectId ? `?project_id=${projectId}` : '';
        return this.request(`/fds${query}`);
    }

    async getFDById(id) {
        return this.request(`/fds/${id}`);
    }

    async createFD(data) {
        return this.request('/fds', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async uploadFDs(file) {
        const formData = new FormData();
        formData.append('file', file);
        return this.request('/fds/bulk', {
            method: 'POST',
            body: formData
        });
    }

    async downloadFDTemplate() {
        return this.request('/fds/template', {
            headers: {
                'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            }
        });
    }

    async updateFD(id, data) {
        return this.request(`/fds/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteFD(id) {
        return this.request(`/fds/${id}`, {
            method: 'DELETE'
        });
    }

    // Bills
    async getBills(projectId) {
        const query = projectId ? `?project_id=${projectId}` : '';
        return this.request(`/bills${query}`);
    }

    async getBillById(id) {
        return this.request(`/bills/${id}`);
    }

    async createBill(data) {
        return this.request('/bills', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async uploadBills(file) {
        const formData = new FormData();
        formData.append('file', file);
        return this.request('/bills/bulk', {
            method: 'POST',
            body: formData
        });
    }

    async downloadBillTemplate() {
        return this.request('/bills/template', {
            headers: {
                'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            }
        });
    }

    async updateBill(id, data) {
        return this.request(`/bills/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteBill(id) {
        return this.request(`/bills/${id}`, {
            method: 'DELETE'
        });
    }

    async generateTestingLetter(id, service) {
        const response = await this.axios.post(
            "/document/generate-Letter",
            { id, service },
            {
                responseType: "blob", // 🚀 THIS IS THE KEY
            }
        );

        return response.data; // This will be a Blob automatically
    }
}

export default new ApiClient();
