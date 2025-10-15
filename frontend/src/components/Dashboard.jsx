import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import NavBar from './NavBar'
import { apiService } from '../services/apiService'
import './Dashboard.css'

function Dashboard({ user, onLogout }) {
  const [stats, setStats] = useState([
    { label: 'Contracts Uploaded', value: '0', color: '#4CAF50', loading: true },
    { label: 'Invoices Uploaded', value: '0', color: '#2196F3', loading: true },
    { label: 'Leakage Analysis', value: 'Run Now', color: '#FF9800', loading: true }
  ])
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      // Fetch real data from API
      const [contracts, invoices] = await Promise.all([
        apiService.getContracts(0, 100).catch(() => []),
        apiService.getInvoices(0, 100).catch(() => [])
      ])

      setStats([
        { label: 'Contracts Uploaded', value: contracts.length.toString(), color: '#4CAF50' },
        { label: 'Invoices Uploaded', value: invoices.length.toString(), color: '#2196F3' },
        { label: 'Leakage Analysis', value: 'Run Now', color: '#FF9800' }
      ])

      // Build recent activity from contracts and invoices
      const activity = []

      // Add recent contracts
      contracts.slice(0, 3).forEach((contract, idx) => {
        const uploadDate = new Date(contract.uploaded_at)
        const timeAgo = getTimeAgo(uploadDate)
        activity.push({
          id: `contract_${idx}`,
          action: `Uploaded contract: ${contract.file_name}`,
          time: timeAgo
        })
      })

      // Add recent invoices (just show count)
      if (invoices.length > 0) {
        const latestInvoice = invoices[0]
        const uploadDate = new Date(latestInvoice.created_at)
        const timeAgo = getTimeAgo(uploadDate)
        activity.push({
          id: 'invoices',
          action: `Uploaded ${invoices.length} invoice(s)`,
          time: timeAgo
        })
      }

      setRecentActivity(activity.slice(0, 5))
      setLoading(false)
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
      // Show empty state on error
      setStats([
        { label: 'Contracts Uploaded', value: '0', color: '#4CAF50' },
        { label: 'Invoices Uploaded', value: '0', color: '#2196F3' },
        { label: 'Leakage Analysis', value: 'Run Now', color: '#FF9800' }
      ])
      setRecentActivity([
        { id: 1, action: 'No recent activity', time: '' }
      ])
      setLoading(false)
    }
  }

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000)

    if (seconds < 60) return 'Just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="page-container">
      <NavBar user={user} onLogout={onLogout} />

      <div className="container">
        <div className="content">
          <h2>Welcome back, {user?.full_name || user?.username || user?.email}!</h2>

          {loading ? (
            <div className="card">
              <p>Loading dashboard data...</p>
            </div>
          ) : (
            <>
              <div className="stats-grid">
                {stats.map((stat, index) => (
                  <div key={index} className="stat-card" style={{ borderTopColor: stat.color }}>
                    <div className="stat-value">{stat.value}</div>
                    <div className="stat-label">{stat.label}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="actions-section">
            <h3>Quick Actions</h3>
            <div className="action-buttons">
              <Link to="/upload">
                <button className="primary-btn action-btn">
                  📤 Upload Documents
                </button>
              </Link>
              <Link to="/comparisons">
                <button className="secondary-btn action-btn">
                  🔍 Run Comparisons
                </button>
              </Link>
              <Link to="/results">
                <button className="secondary-btn action-btn">
                  📊 View Results
                </button>
              </Link>
            </div>
          </div>

          {!loading && (
            <div className="card">
              <h3>Recent Activity</h3>
              <div className="activity-list">
                {recentActivity.length > 0 ? (
                  recentActivity.map(item => (
                    <div key={item.id} className="activity-item">
                      <div className="activity-action">{item.action}</div>
                      <div className="activity-time">{item.time}</div>
                    </div>
                  ))
                ) : (
                  <div className="activity-item">
                    <div className="activity-action">No recent activity</div>
                    <div className="activity-time">Upload contracts or invoices to get started</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
