import React, { useEffect, useState } from 'react'
import { getMyCandidateProfile } from '../../api/services'
import StatusBadge from '../../components/StatusBadge'

export default function CandidatePortal() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMyCandidateProfile().then((res) => { setData(res.data); setLoading(false) })
  }, [])

  if (loading) return <div className="page"><div className="empty-state">Loading your portal...</div></div>

  const { candidate, interviews } = data
  const upcoming = interviews
    .filter((i) => i.status === 'SCHEDULED' || i.status === 'RESCHEDULED')
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
  const past = interviews.filter((i) => i.status === 'COMPLETED' || i.status === 'CANCELLED')

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Welcome, {candidate.name}</h1>
          <p className="page-subtitle">Applying for {candidate.positionApplied || 'a role with us'}</p>
        </div>
        <StatusBadge status={candidate.status} />
      </div>

      <div className="card">
        <h3 className="section-title">Upcoming Interviews</h3>
        {upcoming.length === 0 ? (
          <div className="empty-state">No upcoming interviews scheduled yet. We'll notify you by email.</div>
        ) : (
          <div className="interview-cards">
            {upcoming.map((i) => (
              <div key={i.id} className="interview-card">
                <div className="interview-card-header">
                  <strong>{i.roundName || 'Interview'}</strong>
                  <StatusBadge status={i.status} />
                </div>
                <div className="detail-row"><span>When</span><strong>{new Date(i.scheduledAt).toLocaleString()}</strong></div>
                <div className="detail-row"><span>Duration</span><strong>{i.durationMinutes} min</strong></div>
                <div className="detail-row"><span>Mode</span><strong>{i.mode}</strong></div>
                {i.mode === 'ONLINE' ? (
                  <div className="detail-row"><span>Join Link</span>
                    <a href={i.meetingLink} target="_blank" rel="noreferrer">{i.meetingLink || 'Link will be shared soon'}</a>
                  </div>
                ) : (
                  <div className="detail-row"><span>Location</span><strong>{i.location || 'TBD'}</strong></div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="section-title">Interview History</h3>
        {past.length === 0 ? (
          <div className="empty-state">No past interviews yet.</div>
        ) : (
          <table className="table">
            <thead><tr><th>Round</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {past.map((i) => (
                <tr key={i.id}>
                  <td>{i.roundName || '—'}</td>
                  <td>{new Date(i.scheduledAt).toLocaleString()}</td>
                  <td><StatusBadge status={i.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
