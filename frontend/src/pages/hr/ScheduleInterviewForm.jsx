import React, { useState } from 'react'
import { scheduleInterview } from '../../api/services'

export default function ScheduleInterviewForm({ candidate, interviewers, defaultDateTime, onScheduled }) {
  const [form, setForm] = useState({
    candidateId: candidate.id,
    interviewerId: interviewers[0]?.id || '',
    scheduledAt: defaultDateTime || '',
    durationMinutes: 45,
    mode: 'ONLINE',
    meetingLink: '',
    location: '',
    roundName: '',
    notes: '',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await scheduleInterview({ ...form, interviewerId: Number(form.interviewerId) })
      onScheduled()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not schedule interview')
    } finally {
      setSaving(false)
    }
  }

  if (interviewers.length === 0) {
    return <div className="alert alert-error">No interviewers registered yet. Ask an interviewer to sign up first.</div>
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert alert-error">{error}</div>}

      <label>Interviewer</label>
      <select value={form.interviewerId} onChange={(e) => setForm({ ...form, interviewerId: e.target.value })}>
        {interviewers.map((i) => (
          <option key={i.id} value={i.id}>{i.name} {i.department ? `(${i.department})` : ''}</option>
        ))}
      </select>

      <label>Round Name</label>
      <input
        value={form.roundName}
        onChange={(e) => setForm({ ...form, roundName: e.target.value })}
        placeholder="e.g. Technical Round 1"
      />

      <label>Date &amp; Time</label>
      <input
        type="datetime-local"
        required
        value={form.scheduledAt}
        onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
      />

      <label>Duration (minutes)</label>
      <input
        type="number"
        min="15"
        step="15"
        value={form.durationMinutes}
        onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
      />

      <label>Mode</label>
      <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
        <option value="ONLINE">Online</option>
        <option value="OFFLINE">Offline</option>
      </select>

      {form.mode === 'ONLINE' ? (
        <>
          <label>Meeting Link</label>
          <input
            value={form.meetingLink}
            onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
            placeholder="https://meet.google.com/..."
          />
        </>
      ) : (
        <>
          <label>Location</label>
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="Office address / room"
          />
        </>
      )}

      <label>Notes</label>
      <textarea
        rows={3}
        value={form.notes}
        onChange={(e) => setForm({ ...form, notes: e.target.value })}
        placeholder="Anything the interviewer should know..."
      />

      <button className="btn btn-primary" type="submit" disabled={saving}>
        {saving ? 'Scheduling...' : 'Schedule Interview'}
      </button>
    </form>
  )
}
