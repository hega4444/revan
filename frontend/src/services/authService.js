// Authentication service with JWT token support

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

class AuthService {
  constructor() {
    this.token = localStorage.getItem('authToken')
    this.user = JSON.parse(localStorage.getItem('user') || 'null')
  }

  async login(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Login failed')
      }

      const data = await response.json()

      // Save raw login response for diagnostics (survives navigation)
      try {
        localStorage.setItem('authDebug_loginResponse', JSON.stringify(data))
      } catch (e) {}

      // Store token (FastAPI returns access_token and token_type)
      // Normalize token: strip any leading "Bearer " in case backend included it
      let token = data.access_token || ''
      const hadBearerPrefix = typeof token === 'string' && token.startsWith('Bearer ')
      if (hadBearerPrefix) {
        token = token.slice('Bearer '.length)
      }

      this.token = token
      // Persist token immediately so other code (or tabs) can read it
      localStorage.setItem('authToken', this.token)

      // Debug info to help trace issues where token value may be malformed
      try {
        console.debug('[authService] login received token', {
          tokenPreview: this.token ? `${this.token.slice(0, 8)}...` : null,
          hadBearerPrefix,
          rawResponseKeys: Object.keys(data || {}),
        })
      } catch (e) {}

      // Fetch user info using the token
      const authHeader = { 'Authorization': `Bearer ${this.token}` }
      // Persist the exact headers we will send for diagnostics
      try {
        localStorage.setItem('authDebug_authMeRequestHeaders', JSON.stringify(authHeader))
      } catch (e) {}

      const userResponse = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: authHeader,
      })

      // Save userResponse diagnostics (status + body) to localStorage
      try {
        const body = await userResponse.clone().text()
        const authMeDiag = {
          status: userResponse.status,
          statusText: userResponse.statusText,
          body,
        }
        localStorage.setItem('authDebug_authMe', JSON.stringify(authMeDiag))
      } catch (e) {}

      if (userResponse.ok) {
        this.user = await userResponse.json()
        localStorage.setItem('user', JSON.stringify(this.user))
      }

      return { token: this.token, user: this.user }
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  async register(email, username, password, full_name = '') {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          username,
          password,
          full_name
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail || 'Registration failed')
      }

      const userData = await response.json()

      // After registration, login to get token
      return await this.login(email, password)
    } catch (error) {
      console.error('Registration error:', error)
      throw error
    }
  }

  async getCurrentUser() {
    try {
      if (!this.token) {
        throw new Error('Not authenticated')
      }

      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${this.token}`,
        },
      })

      if (!response.ok) {
        throw new Error('Failed to get user info')
      }

      this.user = await response.json()
      localStorage.setItem('user', JSON.stringify(this.user))
      return this.user
    } catch (error) {
      console.error('Get user error:', error)
      throw error
    }
  }

  logout() {
    this.token = null
    this.user = null
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
  }

  getToken() {
    // Always prefer the latest token from localStorage (handles reloads / other tabs)
    const stored = localStorage.getItem('authToken')
    if (stored && stored !== this.token) {
      this.token = stored
    }
    return this.token
  }

  getUser() {
    return this.user
  }

  isAuthenticated() {
    return !!this.token
  }

  // Helper method to make authenticated API requests
  async authenticatedFetch(url, options = {}) {
    // Ensure we have the latest token (in case it was set in another tab or after reload)
    const token = this.getToken()
    if (!token) {
      throw new Error('Not authenticated')
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    }

    // Debug logging to help trace missing token issues in browser console
    try {
      console.debug('[authService] authenticatedFetch', { url, method: options.method || 'GET', headers })
    } catch (e) {
      // ignore console issues in non-browser envs
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    // Handle token expiration
    if (response.status === 401) {
      // Allow an env-based override to prevent an immediate redirect so
      // developers can capture console / network diagnostics when debugging
      const redirectOn401 = import.meta.env.VITE_AUTH_REDIRECT_ON_401
      const shouldRedirect = redirectOn401 === undefined ? true : redirectOn401 === 'true'

      // Save diagnostics to localStorage so they survive a full page redirect
      try {
        const diag = {
          url,
          status: response.status,
          method: options.method || 'GET',
          timestamp: new Date().toISOString(),
        }

        // Attempt to capture response body (may contain helpful backend error details)
        try {
          const bodyText = await response.clone().text()
          diag.responseBody = bodyText
        } catch (e) {
          diag.responseBody = '<unable to read response body>'
        }

        localStorage.setItem('authDebug_last401', JSON.stringify(diag))
        console.warn('[authService] 401 received, saved diagnostics to localStorage.authDebug_last401', diag)
      } catch (e) {
        // ignore storage errors
      }

      // If configured to redirect (default), logout and go to login page.
      if (shouldRedirect) {
        this.logout()
        window.location.href = '/login'
        throw new Error('Session expired')
      }

      // If we're not redirecting, throw so calling code can handle it.
      throw new Error('Session expired')
    }

    return response
  }
}

// Export singleton instance
export const authService = new AuthService()
