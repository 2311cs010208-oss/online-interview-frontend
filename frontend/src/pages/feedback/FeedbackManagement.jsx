import React, { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getAllFeedback, getMyInterviews, submitFeedback } from '../../api/services'
import StatusBadge from '../../components/StatusBadge'
import Modal from '../../components/Modal'

export default function FeedbackManagement() {
  const { user } = useAuth()
  return user.role === 'HR' ? <HRFeedbackView /> : <InterviewerFeedbackView />
}

function HRFeedbackView() {
  const [feedback, setFeedback] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllFeedback().then((res) => { setFeedback(res.data); setLoading(false) })
  }, [])

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Feedback Management</h1>
          <p className="page-subtitle">All feedback submitted by interviewers</p>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Loading feedback...</div>
        ) : feedback.length === 0 ? (
          <div className="empty-state">No feedback submitted yet.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Interviewer</th>
                <th>Rating</th>
                <th>Recommendation</th>
                <th>Comments</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {feedback.map((f) => (
                <tr key={f.id}>
                  <td>{f.interview?.candidate?.name}</td>
                  <td>{f.interviewer?.name}</td>
                  <td><RatingStars rating={f.rating} /></td>
                  <td><StatusBadge status={f.recommendation} /></td>
                  <td className="cell-comments">{f.comments || '—'}</td>
                  <td>{new Date(f.submittedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function InterviewerFeedbackView() {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [feedbackFor, setFeedbackFor] = useState(null)

  const load = async () => {
    setLoading(true)
    const res = await getMyInterviews()
    setInterviews(res.data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const pending = interviews.filter((i) => i.status === 'SCHEDULED' || i.status === 'RESCHEDULED')
  const completed = interviews.filter((i) => i.status === 'COMPLETED')

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Feedback Management</h1>
          <p className="page-subtitle">Submit feedback for your interviews</p>
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Pending Feedback</h3>
        {loading ? (
          <div className="empty-state">Loading...</div>
        ) : pending.length === 0 ? (
          <div className="empty-state">No interviews awaiting feedback.</div>
        ) : (
          <table className="table">
            <thead><tr><th>Candidate</th><th>Round</th><th>When</th><th></th></tr></thead>
            <tbody>
              {pending.map((i) => (
                <tr key={i.id}>
                  <td>{i.candidate?.name}</td>
                  <td>{i.roundName || '—'}</td>
                  <td>{new Date(i.scheduledAt).toLocaleString()}</td>
                  <td><button className="btn btn-small btn-primary" onClick={() => setFeedbackFor(i)}>Submit Feedback</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h3 className="section-title">Completed</h3>
        {completed.length === 0 ? (
          <div className="empty-state">No completed interviews yet.</div>
        ) : (
          <table className="table">
            <thead><tr><th>Candidate</th><th>Round</th><th>When</th></tr></thead>
            <tbody>
              {completed.map((i) => (
                <tr key={i.id}>
                  <td>{i.candidate?.name}</td>
                  <td>{i.roundName || '—'}</td>
                  <td>{new Date(i.scheduledAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {feedbackFor && (
        <Modal title={`Feedback — ${feedbackFor.candidate?.name}`} onClose={() => setFeedbackFor(null)}>
          <FeedbackForm interview={feedbackFor} onSubmitted={() => { setFeedbackFor(null); load() }} />
        </Modal>
      )}
    </div>
  )
}

function FeedbackForm({ interview, onSubmitted }) {
  const [form, setForm] = useState({
    interviewId: interview.id,
    rating: 3,
    strengths: '',
    weaknesses: '',
    comments: '',
    recommendation: 'ON_HOLD',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await submitFeedback(form)
      onSubmitted()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit feedback')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert alert-error">{error}</div>}

      <label>Rating (1–5)</label>
      <input
        type="range" min="1" max="5" value={form.rating}
        onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
      />
      <div className="cell-sub">Selected: {form.rating} / 5</div>

      <label>Strengths</label>
      <textarea rows={2} value={form.strengths} onChange={(e) => setForm({ ...form, strengths: e.target.value })} />

      <label>Weaknesses</label>
      <textarea rows={2} value={form.weaknesses} onChange={(e) => setForm({ ...form, weaknesses: e.target.value })} />

      <label>Comments</label>
      <textarea rows={2} value={form.comments} onChange={(e) => setForm({ ...form, comments: e.target.value })} />

      <label>Recommendation</label>
      <select value={form.recommendation} onChange={(e) => setForm({ ...form, recommendation: e.target.value })}>
        <option value="SELECTED">Selected</option>
        <option value="ON_HOLD">On Hold</option>
        <option value="REJECTED">Rejected</option>
      </select>

      <button className="btn btn-primary" type="submit" disabled={saving}>
        {saving ? 'Submitting...' : 'Submit Feedback'}
      </button>
    </form>
  )
}

function RatingStars({ rating }) {
  return <span className="rating-stars">{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span>
}
