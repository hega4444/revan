import React, { useState } from 'react'
import NavBar from './NavBar'
import { apiService } from '../services/apiService'
import './Upload.css'

function Upload({ user, onLogout }) {
  const [files, setFiles] = useState([])
  const [dragActive, setDragActive] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('')
  const [uploadType, setUploadType] = useState('contract') // 'contract' or 'invoice'
  const [isUploading, setIsUploading] = useState(false)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleChange = (e) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files)
    }
  }

  const handleFiles = (fileList) => {
    const newFiles = Array.from(fileList).map(file => ({
      name: file.name,
      size: (file.size / 1024).toFixed(2) + ' KB',
      type: file.type,
      file: file,
      id: Date.now() + Math.random()
    }))
    setFiles(prev => [...prev, ...newFiles])
    setUploadStatus('')
  }

  const removeFile = (id) => {
    setFiles(prev => prev.filter(f => f.id !== id))
  }

  const handleUpload = async () => {
    if (files.length === 0) {
      setUploadStatus('Please select files to upload')
      return
    }

    setIsUploading(true)
    setUploadStatus('Uploading...')

    // Real API upload
    try {
      const results = []
      for (const fileItem of files) {
        try {
          let result
          if (uploadType === 'contract') {
            // Upload contract PDF
            if (!fileItem.file.name.endsWith('.pdf')) {
              results.push({ file: fileItem.name, status: 'skipped', message: 'Only PDF files allowed for contracts' })
              continue
            }
            result = await apiService.uploadContract(fileItem.file)
            results.push({ file: fileItem.name, status: 'success', data: result })
          } else {
            // Upload invoice CSV
            if (!fileItem.file.name.endsWith('.csv')) {
              results.push({ file: fileItem.name, status: 'skipped', message: 'Only CSV files allowed for invoices' })
              continue
            }
            result = await apiService.uploadInvoicesCSV(fileItem.file)
            results.push({ file: fileItem.name, status: 'success', data: result })
          }
        } catch (error) {
          results.push({ file: fileItem.name, status: 'error', message: error.message })
        }
      }

      const successCount = results.filter(r => r.status === 'success').length
      const errorCount = results.filter(r => r.status === 'error').length

      if (errorCount === 0) {
        setUploadStatus(`Successfully uploaded ${successCount} file(s)!`)
      } else {
        setUploadStatus(`Uploaded ${successCount} file(s), ${errorCount} failed`)
      }

      setTimeout(() => {
        setFiles([])
        setUploadStatus('')
      }, 3000)
    } catch (error) {
      setUploadStatus(`Upload failed: ${error.message}`)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="page-container">
      <NavBar user={user} onLogout={onLogout} />

      <div className="container">
        <div className="content">
          <h2>Upload Documents</h2>

          <div className="card">
            <h3>Upload Type</h3>
            <div className="upload-type-selector">
              <label className="radio-option">
                <input
                  type="radio"
                  value="contract"
                  checked={uploadType === 'contract'}
                  onChange={(e) => setUploadType(e.target.value)}
                />
                <span>Contract PDF</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  value="invoice"
                  checked={uploadType === 'invoice'}
                  onChange={(e) => setUploadType(e.target.value)}
                />
                <span>Invoice CSV</span>
              </label>
            </div>
          </div>

          <div className="card">
            <div
              className={`upload-area ${dragActive ? 'drag-active' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="upload-icon">{uploadType === 'contract' ? '📄' : '📊'}</div>
              <p className="upload-text">
                Drag and drop {uploadType === 'contract' ? 'PDF' : 'CSV'} files here
              </p>
              <p className="upload-subtext">or</p>
              <label htmlFor="file-upload" className="file-upload-label">
                <span className="primary-btn">Browse Files</span>
              </label>
              <input
                id="file-upload"
                type="file"
                multiple
                accept={uploadType === 'contract' ? '.pdf' : '.csv'}
                onChange={handleChange}
                style={{ display: 'none' }}
              />
            </div>

            {files.length > 0 && (
              <div className="files-list">
                <h3>Selected Files ({files.length})</h3>
                {files.map(file => (
                  <div key={file.id} className="file-item">
                    <div className="file-info">
                      <div className="file-name">{file.name}</div>
                      <div className="file-size">{file.size}</div>
                    </div>
                    <button
                      onClick={() => removeFile(file.id)}
                      className="remove-btn"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {uploadStatus && (
              <div className={`upload-status ${uploadStatus.includes('Success') ? 'success' : ''}`}>
                {uploadStatus}
              </div>
            )}

            <button
              onClick={handleUpload}
              className="primary-btn upload-btn"
              disabled={files.length === 0 || isUploading}
            >
              {isUploading ? 'Uploading...' : `Upload ${files.length > 0 ? `${files.length} File(s)` : 'Files'}`}
            </button>
          </div>

          <div className="card">
            <h3>File Requirements</h3>
            <div className="file-requirements">
              {uploadType === 'contract' ? (
                <>
                  <p><strong>Contract Upload:</strong></p>
                  <ul>
                    <li>PDF files only</li>
                    <li>Will be processed by AI to extract contract details</li>
                    <li>Processing may take a few minutes</li>
                  </ul>
                </>
              ) : (
                <>
                  <p><strong>Invoice CSV Upload:</strong></p>
                  <ul>
                    <li>CSV files only</li>
                    <li>Required columns: invoice_id, contract_id, customer_name, amount_invoiced</li>
                    <li>Optional columns: issue_date, due_date, currency, status</li>
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Upload
