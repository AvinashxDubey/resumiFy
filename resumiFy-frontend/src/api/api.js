import axios from 'axios';

export const SESSION_EXPIRED = 'resumify:session-expired';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

API.interceptors.request.use((request) => {
  const token = localStorage.getItem('token');
  if (token) request.headers.Authorization = 'Bearer ' + token;
  return request;
});

API.interceptors.response.use(undefined, (error) => {
  const token = localStorage.getItem('token');
  if (token && error.response?.status === 401 && error.config?.headers?.Authorization === 'Bearer ' + token) {
    window.dispatchEvent(new Event(SESSION_EXPIRED));
  }
  return Promise.reject(error);
});

export const signupUser = (userData) => API.post('/signup', userData);
export const loginUser = (credentials) => API.post('/login', credentials);
export const createResume = (resumeData) => API.post('/resumes', resumeData);
export const getResumesByEmail = (email, options) => API.get('/resumes/' + encodeURIComponent(email), options);
export const getResumeById = (id, options) => API.get('/resume/' + encodeURIComponent(id), options);
export const updateResume = (id, data) => API.put('/resume/' + encodeURIComponent(id), data);
export const deleteResume = (id) => API.delete('/resume/' + encodeURIComponent(id));
export const submitContactMessage = (contactData) => API.post('/contact-us', contactData);
