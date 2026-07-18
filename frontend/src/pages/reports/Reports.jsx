import React, { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { getReportSummary } from '../../api/services'

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export default function Reports() {
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    getReportSummary().then((res) => setSummary(res.data))
  }, [])

  if (!summary) return <div className="page"><div className="empty-state">Loading reports...</div></div>

  const toChartData = (obj) => Object.entries(obj).map(([name, value]) => ({ name: name.replace(/_/g, ' '), value }))

  const candidatesByStatus = toChartData(summary.candidatesByStatus)
  const interviewsByStatus = toChartData(summary.interviewsByStatus)
  const feedbackByRecommendation = toChartData(summary.feedbackByRecommendation)
  const interviewsPerInterviewer = toChartData(summary.interviewsPerInterviewer)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Reports</h1>
          <p className="page-subtitle">Hiring pipeline analytics</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card"><div className="stat-value">{summary.totalCandidates}</div><div className="stat-label">Candidates</div></div>
        <div className="stat-card"><div className="stat-value">{summary.totalInterviews}</div><div className="stat-label">Interviews</div></div>
        <div className="stat-card"><div className="stat-value">{summary.totalFeedback}</div><div className="stat-label">Feedback Submitted</div></div>
        <div className="stat-card"><div className="stat-value">{summary.averageRating}</div><div className="stat-label">Avg. Rating</div></div>
      </div>

      <div className="chart-grid">
        <div className="card">
          <h3 className="section-title">Candidates by Status</h3>
          {candidatesByStatus.length === 0 ? <div className="empty-state">No data yet.</div> : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={candidatesByStatus} dataKey="value" nameKey="name" outerRadius={90} label>
                  {candidatesByStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3 className="section-title">Interviews by Status</h3>
          {interviewsByStatus.length === 0 ? <div className="empty-state">No data yet.</div> : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={interviewsByStatus}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3 className="section-title">Feedback Recommendations</h3>
          {feedbackByRecommendation.length === 0 ? <div className="empty-state">No data yet.</div> : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={feedbackByRecommendation} dataKey="value" nameKey="name" outerRadius={90} label>
                  {feedbackByRecommendation.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip /><Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3 className="section-title">Interviews per Interviewer</h3>
          {interviewsPerInterviewer.length === 0 ? <div className="empty-state">No data yet.</div> : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={interviewsPerInterviewer} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={120} />
                <Tooltip />
                <Bar dataKey="value" fill="#22c55e" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}
