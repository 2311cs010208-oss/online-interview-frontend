import api from './axiosConfig'

// ---------- Auth ----------
export const login = (data) => api.post('/auth/login', data)
export const register = (data) => api.post('/auth/register', data)

// ---------- Candidates (HR Dashboard) ----------
export const getCandidates = () => api.get('/candidates')
export const getCandidate = (id) => api.get(`/candidates/${id}`)
export const createCandidate = (data) => api.post('/candidates', data)
export const updateCandidate = (id, data) => api.put(`/candidates/${id}`, data)
export const updateCandidateStatus = (id, status) => api.patch(`/candidates/${id}/status`, { status })
export const deleteCandidate = (id) => api.delete(`/candidates/${id}`)

// ---------- Users / Interviewers ----------
export const getInterviewers = () => api.get('/users/interviewers')

// ---------- Interviews (Interview Calendar) ----------
export const getInterviews = (params) => api.get('/interviews', { params })
export const getMyInterviews = () => api.get('/interviews/my')
export const getInterview = (id) => api.get(`/interviews/${id}`)
export const scheduleInterview = (data) => api.post('/interviews', data)
export const rescheduleInterview = (id, data) => api.put(`/interviews/${id}/reschedule`, data)
export const updateInterviewStatus = (id, status) => api.patch(`/interviews/${id}/status`, { status })
export const cancelInterview = (id) => api.delete(`/interviews/${id}`)

// ---------- Feedback ----------
export const getAllFeedback = () => api.get('/feedback')
export const getFeedbackByInterview = (interviewId) => api.get(`/feedback/interview/${interviewId}`)
export const getMyFeedback = () => api.get('/feedback/my')
export const submitFeedback = (data) => api.post('/feedback', data)

// ---------- Candidate Portal ----------
export const getMyCandidateProfile = () => api.get('/candidate-portal/me')

// ---------- Reports ----------
export const getReportSummary = () => api.get('/reports/summary')
