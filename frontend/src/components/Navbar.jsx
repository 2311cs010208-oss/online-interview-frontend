import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const links = []
  if (user.role === 'HR') {
    links.push({ to: '/hr', label: 'HR Dashboard' })
    links.push({ to: '/calendar', label: 'Interview Calendar' })
    links.push({ to: '/feedback', label: 'Feedback' })
    links.push({ to: '/reports', label: 'Reports' })
  }
  if (user.role === 'INTERVIEWER') {
    links.push({ to: '/calendar', label: 'My Interviews' })
    links.push({ to: '/feedback', label: 'Feedback' })
  }
  if (user.role === 'CANDIDATE') {
    links.push({ to: '/portal', label: 'My Portal' })
  }

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="brand-dot" />
        Interview Scheduler
      </div>
      <nav className="navbar-links">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="navbar-user">
        <span className="user-badge">{user.role}</span>
        <span className="user-name">{user.name}</span>
        <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
      </div>
    </header>
  )
}
