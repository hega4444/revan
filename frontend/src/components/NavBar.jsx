import React from 'react'
import { Link } from 'react-router-dom'

function NavBar({ user, onLogout }) {
  return (
    <nav className="nav-bar">
      <h1>Revan</h1>
      <div className="nav-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/upload">Upload</Link>
        <Link to="/comparisons">Comparisons</Link>
        <Link to="/results">Results</Link>
        <span style={{ color: '#666', marginLeft: '10px' }}>{user?.email}</span>
        <button onClick={onLogout} className="danger-btn">
          Logout
        </button>
      </div>
    </nav>
  )
}

export default NavBar
