import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const api = {
  uploadCSV: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axios.post(`${API}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  getProducts: async (params = {}) => {
    const res = await axios.get(`${API}/products`, { params });
    return res.data;
  },

  getAnalysis: async () => {
    const res = await axios.get(`${API}/analysis`);
    return res.data;
  },

  deleteProducts: async () => {
    const res = await axios.delete(`${API}/products`);
    return res.data;
  },
};
