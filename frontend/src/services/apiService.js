// API service for backend communication
import { authService } from './authService'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

class ApiService {
  // Contracts API
  async uploadContract(file) {
    const formData = new FormData()
    formData.append('file', file)

    const token = authService.getToken()
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {}

    const response = await fetch(`${API_BASE_URL}/contracts/upload`, {
      method: 'POST',
      headers,
      body: formData,
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Upload failed')
    }

    return await response.json()
  }

  async getContracts(skip = 0, limit = 100) {
    const response = await authService.authenticatedFetch(
      `${API_BASE_URL}/contracts/?skip=${skip}&limit=${limit}`
    )

    if (!response.ok) {
      throw new Error('Failed to fetch contracts')
    }

    return await response.json()
  }

  async getContract(contractId) {
    const response = await authService.authenticatedFetch(
      `${API_BASE_URL}/contracts/${contractId}/`
    )

    if (!response.ok) {
      throw new Error('Failed to fetch contract')
    }

    return await response.json()
  }

  async getContractParsedData(contractId) {
    const response = await authService.authenticatedFetch(
      `${API_BASE_URL}/contracts/${contractId}/parsed/`
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Failed to fetch parsed data')
    }

    return await response.json()
  }

  // Invoices API
  async createInvoice(invoiceData) {
    const response = await authService.authenticatedFetch(`${API_BASE_URL}/invoices/`, {
      method: 'POST',
      body: JSON.stringify(invoiceData),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Failed to create invoice')
    }

    return await response.json()
  }

  async uploadInvoicesCSV(file) {
    const formData = new FormData()
    formData.append('file', file)

    const token = authService.getToken()
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {}

    const response = await fetch(`${API_BASE_URL}/invoices/upload-csv`, {
      method: 'POST',
      headers,
      body: formData,
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'CSV upload failed')
    }

    return await response.json()
  }

  async getInvoices(skip = 0, limit = 100, contractId = null) {
  let url = `${API_BASE_URL}/invoices/?skip=${skip}&limit=${limit}`
    if (contractId) {
      url += `&contract_id=${contractId}`
    }

    const response = await authService.authenticatedFetch(url)

    if (!response.ok) {
      throw new Error('Failed to fetch invoices')
    }

    return await response.json()
  }

  async getInvoice(invoiceId) {
    const response = await authService.authenticatedFetch(
      `${API_BASE_URL}/invoices/${invoiceId}/`
    )

    if (!response.ok) {
      throw new Error('Failed to fetch invoice')
    }

    return await response.json()
  }

  // Leakage Analysis API
  async analyzeLeakage(contractId = null, threshold = 0.01) {
  let url = `${API_BASE_URL}/leakage/analyze/?threshold=${threshold}`
    if (contractId) {
      url += `&contract_id=${contractId}`
    }

    const response = await authService.authenticatedFetch(url)

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Failed to analyze leakage')
    }

    return await response.json()
  }

  async getLeakageSummary(threshold = 0.01) {
    const response = await authService.authenticatedFetch(
      `${API_BASE_URL}/leakage/summary/?threshold=${threshold}`
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.detail || 'Failed to get leakage summary')
    }

    return await response.json()
  }
}

export const apiService = new ApiService()
