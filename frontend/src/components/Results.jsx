import React, { useState, useEffect } from 'react'
import NavBar from './NavBar'
import { parseCSV, exportToCSV } from '../utils/csvParser'
import './Results.css'

function Results({ user, onLogout }) {
  const [results, setResults] = useState(null)
  const [selectedView, setSelectedView] = useState('summary')
  const [filterText, setFilterText] = useState('')

  useEffect(() => {
    // Load results from sessionStorage
    const storedResults = sessionStorage.getItem('comparisonResults')
    if (storedResults) {
      setResults(JSON.parse(storedResults))
    }
  }, [])

  const handleExport = () => {
    if (!results) return

    const csvData = results.comparisons.map(comp => ({
      Document: comp.document,
      'Extracted Field': comp.field,
      Value: comp.value,
      Confidence: comp.confidence,
      Type: comp.type
    }))

    exportToCSV(csvData, 'comparison_results.csv')
  }

  const filteredComparisons = results?.comparisons.filter(comp =>
    comp.document.toLowerCase().includes(filterText.toLowerCase()) ||
    comp.field.toLowerCase().includes(filterText.toLowerCase()) ||
    comp.value.toLowerCase().includes(filterText.toLowerCase())
  ) || []

  if (!results) {
    return (
      <div className="page-container">
        <NavBar user={user} onLogout={onLogout} />
        <div className="container">
          <div className="content">
            <div className="card">
              <h2>No Results Available</h2>
              <p>Run a comparison first to see results here.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <NavBar user={user} onLogout={onLogout} />

      <div className="container">
        <div className="content">
          <div className="results-header">
            <h2>Comparison Results</h2>
            <button onClick={handleExport} className="primary-btn">
              📥 Export to CSV
            </button>
          </div>

          <div className="card">
            <div className="results-meta">
              <div className="meta-item">
                <span className="meta-label">Documents Analyzed:</span>
                <span className="meta-value">{results.documentsAnalyzed}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Comparison Type:</span>
                <span className="meta-value">{results.comparisonType}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Timestamp:</span>
                <span className="meta-value">{new Date(results.timestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="view-controls">
              <div className="view-tabs">
                <button
                  className={`view-tab ${selectedView === 'summary' ? 'active' : ''}`}
                  onClick={() => setSelectedView('summary')}
                >
                  Summary
                </button>
                <button
                  className={`view-tab ${selectedView === 'details' ? 'active' : ''}`}
                  onClick={() => setSelectedView('details')}
                >
                  Detailed View
                </button>
                <button
                  className={`view-tab ${selectedView === 'table' ? 'active' : ''}`}
                  onClick={() => setSelectedView('table')}
                >
                  Table View
                </button>
              </div>

              <input
                type="text"
                placeholder="Filter results..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                className="filter-input"
              />
            </div>

            {selectedView === 'summary' && (
              <div className="summary-view">
                <h3>Key Findings</h3>
                <div className="findings-grid">
                  {results.summary.map((item, index) => (
                    <div key={index} className="finding-card">
                      <div className="finding-label">{item.label}</div>
                      <div className="finding-value">{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedView === 'details' && (
              <div className="details-view">
                {filteredComparisons.map((comp, index) => (
                  <div key={index} className="detail-card">
                    <div className="detail-header">
                      <span className="detail-doc">📄 {comp.document}</span>
                      <span className={`confidence-badge confidence-${comp.confidence.toLowerCase()}`}>
                        {comp.confidence}
                      </span>
                    </div>
                    <div className="detail-content">
                      <div className="detail-row">
                        <span className="detail-label">Field:</span>
                        <span className="detail-value">{comp.field}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Value:</span>
                        <span className="detail-value">{comp.value}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Type:</span>
                        <span className="detail-value">{comp.type}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedView === 'table' && (
              <div className="table-view">
                <table className="results-table">
                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>Field</th>
                      <th>Value</th>
                      <th>Type</th>
                      <th>Confidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredComparisons.map((comp, index) => (
                      <tr key={index}>
                        <td>{comp.document}</td>
                        <td>{comp.field}</td>
                        <td>{comp.value}</td>
                        <td>{comp.type}</td>
                        <td>
                          <span className={`confidence-badge confidence-${comp.confidence.toLowerCase()}`}>
                            {comp.confidence}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Results
