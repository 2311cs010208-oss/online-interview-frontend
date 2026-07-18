import React, { useEffect, useMemo, useState } from 'react'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import format from 'date-fns/format'
import parse from 'date-fns/parse'
import startOfWeek from 'date-fns/startOfWeek'
import getDay from 'date-fns/getDay'
import enUS from 'date-fns/locale/en-US'
import 'react-big-calendar/lib/css/react-big-calendar.css'

import { useAuth } from '../../context/AuthContext'
import {
  getInterviews, getMyInterviews, getInterviewers, getCandidates,
  cancelInterview, updateInterviewStatus, rescheduleInterview,
} from '../../api/services'
import Modal from '../../components/Modal'
import StatusBadge from '../../components/StatusBadge'
import ScheduleInterviewForm from '../hr/ScheduleInterviewForm'

const locales = { 'en-US': enUS }
const localizer = dateFnsLocalizer({
  format, parse, startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 1 }), getDay, locales,
})

export default function InterviewCalendar() {
  const { user } = useAuth()
  const [interviews, setInterviews] = useState([])
  const [candidates, setCandidates] = useState([])
  const [interviewers, setInterviewers] = useState([])
  const [selected, setSelected] = useState(null)
  const [showSchedule, setShowSchedule] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    const interviewReq = user.role === 'HR' ? getInterviews() : getMyInterviews()
    const results = await Promise.all([
      interviewReq,
      user.role === 'HR' ? getCandidates() : Promise.resolve({ data: [] }),
      user.role === 'HR' ? getInterviewers() : Promise.resolve({ data: [] }),
    ])
    setInterviews(results[0].data)
    setCandidates(results[1].data)
    setInterviewers(results[2].data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const events = useMemo(() => interviews.map((i) => ({
    id: i.id,
    title: `${i.candidate?.name || 'Candidate'} — ${i.roundName || 'Interview'}`,
    start: new Date(i.scheduledAt),
    end: new Date(new Date(i.scheduledAt).getTime() + i.durationMinutes * 60000),
    resource: i,
  })), [interviews])

  const handleCancel = async (id) => {
    if (!confirm('Cancel this interview?')) return
    await cancelInterview(id)
    setSelected(null)
    load()
  }

  const handleComplete = async (id) => {
    await updateInterviewStatus(id, 'COMPLETED')
    setSelected(null)
    load()
  }

  const eventStyleGetter = (event) => {
    const colors = {
      SCHEDULED: '#3b82f6',
      RESCHEDULED: '#f59e0b',
      COMPLETED: '#22c55e',
      CANCELLED: '#ef4444',
    }
    return {
      style: {
        backgroundColor: colors[event.resource.status] || '#6b7280',
        borderRadius: 6,
        border: 'none',
        color: 'white',
        fontSize: 12,
      },
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Interview Calendar</h1>
          <p className="page-subtitle">
            {user.role === 'HR' ? 'All scheduled interviews across the team' : 'Your upcoming interviews'}
          </p>
        </div>
        {user.role === 'HR' && (
          <button className="btn btn-primary" onClick={() => setShowSchedule(true)}>+ Schedule Interview</button>
        )}
      </div>

      <div className="card calendar-card">
        {loading ? (
          <div className="empty-state">Loading calendar...</div>
        ) : (
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 650 }}
            eventPropGetter={eventStyleGetter}
            onSelectEvent={(event) => setSelected(event.resource)}
            views={['month', 'week', 'day', 'agenda']}
          />
        )}
      </div>

      {selected && (
        <Modal title="Interview Details" onClose={() => setSelected(null)}>
          <div className="detail-row"><span>Candidate</span><strong>{selected.candidate?.name}</strong></div>
          <div className="detail-row"><span>Round</span><strong>{selected.roundName || '—'}</strong></div>
          <div className="detail-row"><span>Interviewer</span><strong>{selected.interviewer?.name}</strong></div>
          <div className="detail-row"><span>When</span><strong>{new Date(selected.scheduledAt).toLocaleString()}</strong></div>
          <div className="detail-row"><span>Duration</span><strong>{selected.durationMinutes} min</strong></div>
          <div className="detail-row"><span>Mode</span><strong>{selected.mode}</strong></div>
          {selected.mode === 'ONLINE' ? (
            <div className="detail-row"><span>Link</span><a href={selected.meetingLink} target="_blank" rel="noreferrer">{selected.meetingLink || '—'}</a></div>
          ) : (
            <div className="detail-row"><span>Location</span><strong>{selected.location || '—'}</strong></div>
          )}
          <div className="detail-row"><span>Status</span><StatusBadge status={selected.status} /></div>
          {selected.notes && <div className="detail-row"><span>Notes</span><strong>{selected.notes}</strong></div>}

          {user.role === 'HR' && selected.status !== 'CANCELLED' && selected.status !== 'COMPLETED' && (
            <div className="action-group" style={{ marginTop: 16 }}>
              <button className="btn btn-small" onClick={() => handleComplete(selected.id)}>Mark Completed</button>
              <button className="btn btn-small btn-danger" onClick={() => handleCancel(selected.id)}>Cancel Interview</button>
            </div>
          )}
        </Modal>
      )}

      {showSchedule && user.role === 'HR' && (
        <Modal title="Schedule Interview" onClose={() => setShowSchedule(false)} width={560}>
          {candidates.length === 0 ? (
            <div className="alert alert-error">Add a candidate first from the HR Dashboard.</div>
          ) : (
            <CandidatePicker candidates={candidates}>
              {(candidate) => (
                <ScheduleInterviewForm
                  candidate={candidate}
                  interviewers={interviewers}
                  onScheduled={() => { setShowSchedule(false); load() }}
                />
              )}
            </CandidatePicker>
          )}
        </Modal>
      )}
    </div>
  )
}

function CandidatePicker({ candidates, children }) {
  const [candidateId, setCandidateId] = useState(candidates[0]?.id)
  const candidate = candidates.find((c) => c.id === Number(candidateId))

  return (
    <div>
      <label>Candidate</label>
      <select value={candidateId} onChange={(e) => setCandidateId(e.target.value)} style={{ marginBottom: 16 }}>
        {candidates.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.positionApplied}</option>)}
      </select>
      {candidate && children(candidate)}
    </div>
  )
}
