import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import NavBar from './NavBar'
import { apiService } from '../services/apiService'
import { mockAIExtraction } from '../utils/mockAI'
import './Comparisons.css'

function Comparisons({ user, onLogout }) {
  const navigate = useNavigate()
  const [selectedContracts, setSelectedContracts] = useState([])
  const [selectedContractId, setSelectedContractId] = useState(null)
  const [analysisType, setAnalysisType] = useState('all') // 'all' or 'single'
  const [threshold, setThreshold] = useState(0.01)
  const [isRunning, setIsRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [contracts, setContracts] = useState([])
  const [loading, setLoading] = useState(true)

  // Mock documents list (fallback)
  const mockDocuments = [
    { contract_id: 'CNT-001', file_name: 'contract_acme_2024.pdf', processing_status: 'COMPLETED', uploaded_at: '2024-01-15' },
    { contract_id: 'CNT-002', file_name: 'contract_techstart_2024.pdf', processing_status: 'COMPLETED', uploaded_at: '2024-02-10' },
    { contract_id: 'CNT-003', file_name: 'contract_global_2024.pdf', processing_status: 'COMPLETED', uploaded_at: '2024-03-05' }
  ]

  useEffect(() => {
    loadContracts()
  }, [])

  const loadContracts = async () => {
    try {
      const data = await apiService.getContracts()
      setContracts(data.filter(c => c.processing_status === 'COMPLETED'))
      setLoading(false)
    } catch (error) {
      console.error('Failed to load contracts:', error)
      setContracts([])
      setLoading(false)
    }
  }

  const toggleContract = (contractId) => {
    setSelectedContracts(prev =>
      prev.includes(contractId)
        ? prev.filter(id => id !== contractId)
        : [...prev, contractId]
    )
  }

  const runAnalysis = async () => {
    setIsRunning(true)
    setProgress(0)

    // Simulate progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval)
          return prev
        }
        return prev + 10
      })
    }, 300)

    try {
      // Real API leakage analysis
      const contractId = analysisType === 'single' ? selectedContractId : null
      const results = await apiService.analyzeLeakage(contractId, threshold)

      clearInterval(interval)
      setProgress(100)

      // Store results in sessionStorage and navigate
      sessionStorage.setItem('leakageResults', JSON.stringify(results))

      setTimeout(() => {
        navigate('/results')
      }, 500)
    } catch (error) {
      clearInterval(interval)
      alert(`Analysis failed: ${error.message}`)
      setIsRunning(false)
    }
  }

  return (
    <div className="page-container">
      <NavBar user={user} onLogout={onLogout} />

      <div className="container">
        <div className="content">
          <h2>Revenue Leakage Analysis</h2>

          <div className="card">
            <h3>Analysis Settings</h3>

            <div className="comparison-types">
              <label className="radio-option">
                <input
                  type="radio"
                  value="all"
                  checked={analysisType === 'all'}
                  onChange={(e) => setAnalysisType(e.target.value)}
                />
                <span>Analyze All Contracts</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  value="single"
                  checked={analysisType === 'single'}
                  onChange={(e) => setAnalysisType(e.target.value)}
                />
                <span>Analyze Specific Contract</span>
              </label>
            </div>

            {analysisType === 'single' && (
              <div style={{ marginTop: '20px' }}>
                <label htmlFor="contract-select" style={{ display: 'block', marginBottom: '10px', fontWeight: '500' }}>
                  Select Contract:
                </label>
                <select
                  id="contract-select"
                  value={selectedContractId || ''}
                  onChange={(e) => setSelectedContractId(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid #ddd',
                    fontSize: '14px'
                  }}
                >
                  <option value="">-- Select a contract --</option>
                  {contracts.map(contract => (
                    <option key={contract.contract_id} value={contract.contract_id}>
                      {contract.contract_id} - {contract.file_name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ marginTop: '20px' }}>
              <label htmlFor="threshold" style={{ display: 'block', marginBottom: '10px', fontWeight: '500' }}>
                Leakage Threshold: {(threshold * 100).toFixed(1)}%
              </label>
              <input
                id="threshold"
                type="range"
                min="0.001"
                max="0.1"
                step="0.001"
                value={threshold}
                onChange={(e) => setThreshold(parseFloat(e.target.value))}
                style={{ width: '100%' }}
              />
              <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                Contracts with leakage above this threshold will be flagged
              </p>
            </div>
          </div>

          {loading ? (
            <div className="card">
              <p>Loading contracts...</p>
            </div>
          ) : (
            <div className="card">
              <h3>Available Contracts</h3>
              <p className="helper-text">
                {contracts.length} processed contract(s) available for analysis
              </p>
              <div className="documents-grid">
                {contracts.slice(0, 5).map(contract => (
                  <div key={contract.contract_id} className="document-card">
                    <div className="doc-icon">📄</div>
                    <div className="doc-info">
                      <div className="doc-name">{contract.file_name}</div>
                      <div className="doc-meta">
                        <span className="doc-type">{contract.contract_id}</span>
                        <span className="doc-date">
                          {new Date(contract.uploaded_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card action-card">
            <div className="selection-summary">
              Analyzing {analysisType === 'all' ? `all ${contracts.length} contracts` : 'selected contract'}
            </div>

            {isRunning && (
              <div className="progress-container">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="progress-text">{progress}% Complete</div>
              </div>
            )}

            <button
              onClick={runAnalysis}
              className="primary-btn run-btn"
              disabled={isRunning || (analysisType === 'single' && !selectedContractId)}
            >
              {isRunning ? 'Analyzing...' : '🔍 Run Leakage Analysis'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Comparisons
