import React from 'react'

const COLOR_MAP = {
  APPLIED: 'gray',
  INTERVIEW_SCHEDULED: 'blue',
  INTERVIEWED: 'purple',
  SELECTED: 'green',
  REJECTED: 'red',
  ON_HOLD: 'orange',
  SCHEDULED: 'blue',
  RESCHEDULED: 'orange',
  COMPLETED: 'green',
  CANCELLED: 'red',
}

export default function StatusBadge({ status }) {
  const color = COLOR_MAP[status] || 'gray'
  return <span className={`badge badge-${color}`}>{status.replace(/_/g, ' ')}</span>
}
