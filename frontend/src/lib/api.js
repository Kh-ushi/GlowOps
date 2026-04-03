import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api/v1`;

function getAuthHeaders() {
  const token = localStorage.getItem('glowops_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  uploadCSV: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axios.post(`${API}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data', ...getAuthHeaders() },
    });
    return res.data;
  },

  validateCSV: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axios.post(`${API}/upload/validate`, formData, {
      headers: { 'Content-Type': 'multipart/form-data', ...getAuthHeaders() },
    });
    return res.data;
  },

  getProducts: async (params = {}) => {
    const res = await axios.get(`${API}/data`, { params, headers: getAuthHeaders() });
    return res.data;
  },

  runAnalysis: async () => {
    const res = await axios.post(`${API}/analyze`, {}, { headers: getAuthHeaders() });
    return res.data;
  },

  deleteProducts: async () => {
    const res = await axios.delete(`${API}/data`, { headers: getAuthHeaders() });
    return res.data;
  },

  exportData: async (type = 'data') => {
    const res = await axios.get(`${API}/export`, {
      params: { type },
      headers: getAuthHeaders(),
      responseType: 'blob',
    });
    return res;
  },
};
