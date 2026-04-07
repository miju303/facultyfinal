import axios from 'axios';

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  timeout: 10000,
});

// Request Interceptor: Attach JWT Token & Log Tracking
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Global Error Handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.clear();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login?expired=true";
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
    login: (credentials) => api.post('/auth/login', credentials),
    me: () => api.get('/user/me'),
    authMe: () => api.get('/auth/me'),
    logout: () => api.post('/auth/logout'),
};

export const facultyApi = {
    getProfile: () => api.get('/faculty/my-profile'),
    updateProfile: (data) => api.post('/profile/update', data),
    uploadFile: (formData) => api.post('/faculty/upload', formData),
};

export const hodApi = {
    getDashboard: () => api.get('/hod/my/dashboard'),
    getFaculties: () => api.get('/hod/my/faculties'),
    sendReminder: (id, message) => api.post(`/hod/send-reminder`, null, { params: { id, message } }),
    getDashboardByDept: (dept) => api.get(`/hod/dashboard/${dept}`),
    getFacultiesByDept: (dept) => api.get(`/hod/faculties/${dept}`),
    getAllFaculty: () => api.get('/hod/faculty'),
    setDeadline: (data) => api.post('/hod/set-deadline', data),
};

export const adminApi = {
    getAnalytics: () => api.get('/admin/analytics'),
    getFaculties: () => api.get('/admin/faculty'),
    addFaculty: (data) => api.post('/admin/add-faculty', data),
    updateFaculty: (id, data) => api.put(`/admin/edit-faculty/${id}`, data),
    deleteFaculty: (id) => api.delete(`/admin/delete-faculty/${id}`),
    resetPassword: (id, password) => api.post(`/admin/reset-password/${id}`, { password }),
    assignDepartment: (id, department) => api.post(`/admin/assign-department/${id}`, { department }),
    getNaacReport: () => api.get('/admin/naac-report'),
    getLogs: () => api.get('/admin/logs'),
    clearLogs: () => api.post('/admin/clear-logs'),
    getAllUsers: () => api.get('/admin/all-users'),
};

export const reportApi = {
    downloadNaacPdf: () => api.get('/reports/naac-pdf', { responseType: 'blob' }),
};

export const notificationApi = {
    getNotifications: () => api.get('/notifications/my'),
    getUnreadCount: () => api.get('/notifications/my/unread-count'),
    markRead: (id) => api.post(`/notifications/${id}/read`),
    markAllRead: () => api.post('/notifications/my/read-all'),
};

export const calendarApi = {
    getEvents: () => api.get('/calendar/events'),
    createEvent: (data) => api.post('/calendar/add-event', data),
};

export const assignmentApi = {
    getMyAssignments: () => api.get('/assignments/my'),
    getFacultyAssignments: (id) => api.get(`/assignments/faculty/${id}`),
    assignTask: (data) => api.post('/assignments/assign', data),
    updateStatus: (id, status) => api.put(`/assignments/update-status/${id}`, null, { params: { status } }),
};

export const activityApi = {
    getMyActivities: () => api.get('/activities/my'),
    updateActivity: (data) => api.post('/activities/update', data),
    addActivity: (data) => api.post('/activities/add', data),
    getAllActivities: () => api.get('/activities/all'),
};

export const achievementApi = {
    getMyAchievements: () => api.get('/achievements/my'),
    uploadAchievement: (formData) => api.post('/achievements/upload', formData),
};

export const documentApi = {
    getCertifications: () => api.get('/documents/certifications'),
    uploadCertification: (formData) => api.post('/documents/certifications', formData),
    getPublications: () => api.get('/documents/publications'),
    uploadPublication: (formData) => api.post('/documents/publications', formData),
    getProjects: () => api.get('/documents/projects'),
    uploadProject: (formData) => api.post('/documents/projects', formData),
    getPatents: () => api.get('/documents/patents'),
    uploadPatent: (formData) => api.post('/documents/patents', formData),
    getWorkshops: () => api.get('/documents/workshops'),
    uploadWorkshop: (formData) => api.post('/documents/workshops', formData),
};

export const attendanceApi = {
    getMyAttendance: (start, end) => api.get('/attendance/my', { params: { startDate: start, endDate: end } }),
    getAttendance: (id, start, end) => api.get(`/attendance/faculty/${id}`, { params: { startDate: start, endDate: end } }),
    markAttendance: (data) => api.post('/attendance/add', data),
};

export const fileApi = {
    upload: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return api.post('/upload', formData);
    },
    getFileUrl: (id) => `http://localhost:8080/api/files/${id}`,
};

export default api;
