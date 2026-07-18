import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'

import Login from './pages/Login'
import Register from './pages/Register'
import HRDashboard from './pages/hr/HRDashboard'
import InterviewCalendar from './pages/calendar/InterviewCalendar'
import FeedbackManagement from './pages/feedback/FeedbackManagement'
import Reports from './pages/reports/Reports'
import CandidatePortal from './pages/candidate/CandidatePortal'

export default function App() {
  const { user } = useAuth()

  const homeRoute = () => {
    if (!user) return '/login'
    if (user.role === 'HR') return '/hr'
    if (user.role === 'INTERVIEWER') return '/calendar'
    return '/portal'
  }

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={user ? <Navigate to={homeRoute()} /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to={homeRoute()} /> : <Register />} />

        <Route path="/hr" element={
          <ProtectedRoute allowedRoles={['HR']}><HRDashboard /></ProtectedRoute>
        } />

        <Route path="/calendar" element={
          <ProtectedRoute allowedRoles={['HR', 'INTERVIEWER']}><InterviewCalendar /></ProtectedRoute>
        } />

        <Route path="/feedback" element={
          <ProtectedRoute allowedRoles={['HR', 'INTERVIEWER']}><FeedbackManagement /></ProtectedRoute>
        } />

        <Route path="/reports" element={
          <ProtectedRoute allowedRoles={['HR']}><Reports /></ProtectedRoute>
        } />

        <Route path="/portal" element={
          <ProtectedRoute allowedRoles={['CANDIDATE']}><CandidatePortal /></ProtectedRoute>
        } />

        <Route path="/" element={<Navigate to={homeRoute()} />} />
        <Route path="*" element={<Navigate to={homeRoute()} />} />
      </Routes>
    </>
  )
}
