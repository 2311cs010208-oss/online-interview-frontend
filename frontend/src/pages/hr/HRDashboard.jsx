import React, { useEffect, useState } from 'react'
import {
  getCandidates, createCandidate, updateCandidateStatus, deleteCandidate, getInterviewers,
} from '../../api/services'
import StatusBadge from '../../components/StatusBadge'
import Modal from '../../components/Modal'
import ScheduleInterviewForm from './ScheduleInterviewForm'

const STATUS_OPTIONS = ['APPLIED', 'INTERVIEW_SCHEDULED', 'INTERVIEWED', 'SELECTED', 'REJECTED', 'ON_HOLD']

export default function HRDashboard() {
  const [candidates, setCandidates] = useState([])
  const [interviewers, setInterviewers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [scheduleFor, setScheduleFor] = useState(null)
  const [newCandidateResult, setNewCandidateResult] = useState(null)
  const [search, setSearch] = useState('')

  const loadData = async () => {
    setLoading(true)
    const [cRes, iRes] = await Promise.all([getCandidates(), getInterviewers()])
    setCandidates(cRes.data)
    setInterviewers(iRes.data)
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  const handleStatusChange = async (id, status) => {
    await updateCandidateStatus(id, status)
    loadData()
  }

  const handleDelete = async (id) => {
    if (!confirm('Remove this candidate?')) return
    await deleteCandidate(id)
    loadData()
  }

  const filtered = candidates.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.positionApplied || '').toLowerCase().includes(search.toLowerCase())
  )

  const summary = {
    total: candidates.length,
    scheduled: candidates.filter((c) => c.status === 'INTERVIEW_SCHEDULED').length,
    selected: candidates.filter((c) => c.status === 'SELECTED').length,
    onHold: candidates.filter((c) => c.status === 'ON_HOLD').length,
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>HR Dashboard</h1>
          <p className="page-subtitle">Manage candidates and schedule interviews</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>+ Add Candidate</button>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value">{summary.total}</div>
          <div className="stat-label">Total Candidates</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{summary.scheduled}</div>
          <div className="stat-label">Interviews Scheduled</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{summary.selected}</div>
          <div className="stat-label">Selected</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{summary.onHold}</div>
          <div className="stat-label">On Hold</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Candidates</h3>
          <input
            className="search-input"
            placeholder="Search by name or position..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="empty-state">Loading candidates...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">No candidates found. Add your first candidate to get started.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Position</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="cell-title">{c.name}</div>
                    {c.resumeLink && <a href={c.resumeLink} target="_blank" rel="noreferrer" className="cell-link">Resume</a>}
                  </td>
                  <td>{c.positionApplied || '—'}</td>
                  <td>
                    <div>{c.email}</div>
                    <div className="cell-sub">{c.phone}</div>
                  </td>
                  <td>
                    <select
                      className="status-select"
                      value={c.status}
                      onChange={(e) => handleStatusChange(c.id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                    </select>
                  </td>
                  <td>
                    <div className="action-group">
                      <button className="btn btn-small" onClick={() => setScheduleFor(c)}>Schedule</button>
                      <button className="btn btn-small btn-danger" onClick={() => handleDelete(c.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showAddModal && (
        <Modal title="Add Candidate" onClose={() => { setShowAddModal(false); setNewCandidateResult(null) }}>
          <AddCandidateForm
            onCreated={(result) => {
              setNewCandidateResult(result)
              loadData()
            }}
          />
          {newCandidateResult && (
            <div className="alert alert-success" style={{ marginTop: 16 }}>
              Candidate created. Temporary portal password: <strong>{newCandidateResult.temporaryPassword}</strong>
              <div className="cell-sub">Share this with the candidate so they can log into the Candidate Portal.</div>
            </div>
          )}
        </Modal>
      )}

      {scheduleFor && (
        <Modal title={`Schedule Interview — ${scheduleFor.name}`} onClose={() => setScheduleFor(null)} width={560}>
          <ScheduleInterviewForm
            candidate={scheduleFor}
            interviewers={interviewers}
            onScheduled={() => { setScheduleFor(null); loadData() }}
          />
        </Modal>
      )}
    </div>
  )
}

function AddCandidateForm({ onCreated }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', positionApplied: '', resumeLink: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const res = await createCandidate(form)
      onCreated(res.data)
      setForm({ name: '', email: '', phone: '', positionApplied: '', resumeLink: '' })
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create candidate')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert alert-error">{error}</div>}
      <label>Full name</label>
      <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />

      <label>Email</label>
      <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />

      <label>Phone</label>
      <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />

      <label>Position Applied</label>
      <input value={form.positionApplied} onChange={(e) => setForm({ ...form, positionApplied: e.target.value })} />

      <label>Resume Link</label>
      <input value={form.resumeLink} onChange={(e) => setForm({ ...form, resumeLink: e.target.value })} placeholder="https://..." />

      <button className="btn btn-primary" type="submit" disabled={saving}>
        {saving ? 'Saving...' : 'Add Candidate'}
      </button>
    </form>
  )
}
