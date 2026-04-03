import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api/v1`;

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
    const res = await axios.get(`${API}/data`, { params });
    return res.data;
  },

  runAnalysis: async () => {
    const res = await axios.post(`${API}/analyze`);
    return res.data;
  },

  deleteProducts: async () => {
    const res = await axios.delete(`${API}/data`);
    return res.data;
  },
};
